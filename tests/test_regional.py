"""Regional music observations and official programme formats."""
import asyncio
from dataclasses import replace
from datetime import datetime, timedelta, timezone
import unittest
from aiohttp import web, ClientSession
from test_api import STATIONS
from test_programmes import html
from nl_radio_client_test.regional import parse_icy, RegionalProvider
from nl_radio_client_test.history import PlaylistHistory
from nl_radio_client_test.programmes import parse_schedule, current_and_next

NOW=datetime(2026,12,16,8,30,tzinfo=timezone.utc)


class RegionalTests(unittest.IsolatedAsyncioTestCase):
    def test_icy_observation_not_timestamp(self):
        t=parse_icy(b"StreamTitle='Art Garfunkel - Bright eyes';\x00", NOW)
        self.assertEqual((t.artist,t.title),("Art Garfunkel","Bright eyes"))
        self.assertIsNone(t.started_at)
        self.assertIsNone(t.duration)
        self.assertTrue(t.is_current(NOW+timedelta(seconds=94)))
        self.assertFalse(t.is_current(NOW+timedelta(seconds=96)))
        for b in (b"StreamTitle='';", b"StreamTitle='Radio Noord - Waar je Groningen hoort';", b"StreamTitle='Nu: De Muziekmix';", b"StreamTitle='A - B - C';", b"not metadata"):
            self.assertFalse(parse_icy(b,NOW).is_current(NOW))
        self.assertEqual(parse_icy(b"StreamTitle='Albert Hammond - I'm a train';",NOW).title,"I'm a train")

    def test_history_observation_dedup_and_restore(self):
        t=parse_icy(b"StreamTitle='Artist - Song';",NOW)
        h=PlaylistHistory(['x']);self.assertTrue(h.update({'x':t},NOW))
        self.assertFalse(h.update({'x':replace(t,observed_at=NOW+timedelta(seconds=60))},NOW+timedelta(seconds=60)))
        self.assertTrue(h.update({'x':replace(t,artwork='https://example.com/cover.jpg')},NOW))
        h=PlaylistHistory(['x'],h.snapshot())
        self.assertEqual(h.rows('x')[0]['observed_at'],NOW.isoformat())
        self.assertIsNone(h.rows('x')[0]['started_at'])
        self.assertIsNone(h.rows('x')[0]['duration'])
        self.assertTrue(h.update({'x':replace(t,title='Other',observed_at=NOW+timedelta(minutes=1))},NOW+timedelta(minutes=1)))
        self.assertEqual(len(h.rows('x')),2)

    async def test_stream_sample_cache_and_failure_isolation(self):
        calls=[]
        async def handler(request):
            calls.append(request.path)
            if request.path=='/bad': return web.Response(status=503)
            title=b"StreamTitle='Artist - Song';"; title=title.ljust((len(title)+15)//16*16,b'\0')
            return web.Response(body=b'a'*16+bytes([len(title)//16])+title,headers={'icy-metaint':'16','Content-Type':'audio/mpeg'})
        app=web.Application();app.router.add_get('/{path}',handler);runner=web.AppRunner(app);await runner.setup()
        try:
            await web.TCPSite(runner,'127.0.0.1',0).start();base=f'http://127.0.0.1:{runner.addresses[0][1]}'
            stations=[s for s in STATIONS if s.provider=='regional_icy']
            ok,bad=replace(stations[0],stream_url=base+'/ok'),replace(stations[1],stream_url=base+'/bad')
            async with ClientSession() as session:
                p=RegionalProvider(session); result=await p.fetch('regional',[ok,bad]); self.assertEqual(list(result),[ok.id]);self.assertEqual(result[ok.id].title,'Song')
                self.assertEqual(result,await p.fetch('regional',[ok,bad]));self.assertCountEqual(calls,['/ok','/bad'])
        finally: await runner.cleanup()

    async def test_joy_radio_icy_caps_and_logo(self):
        from nl_radio_client_test.station_logos import station_logo, safe_logo_url
        station=next(s for s in STATIONS if s.id=='regional_joy')
        self.assertEqual(station.stream_url, 'https://stream.joyradio.nl/joyradio')
        self.assertEqual(station.provider, 'regional_icy')
        self.assertEqual(safe_logo_url(station_logo(station)), 'https://joyradio.nl/wp-content/uploads/2025/08/JoyRadio-logo.jpg')
        async def handler(request):
            title=b"StreamTitle='WILL SMITH - MIAMI';StreamUrl='';"
            title=title.ljust((len(title)+15)//16*16,b'\0')
            return web.Response(body=b'a'*16000+bytes([len(title)//16])+title,headers={'icy-metaint':'16000','Content-Type':'audio/mpeg'})
        app=web.Application();app.router.add_get('/',handler)
        runner=web.AppRunner(app);await runner.setup()
        try:
            await web.TCPSite(runner,'127.0.0.1',0).start()
            async with ClientSession() as session:
                result=await RegionalProvider(session).fetch('regional',[replace(station,stream_url=f'http://127.0.0.1:{runner.addresses[0][1]}/')])
                self.assertEqual((result[station.id].artist,result[station.id].title),('WILL SMITH','Miami'))
        finally: await runner.cleanup()

    def test_regiogroei_channel_date_and_literal_only(self):
        script='''<script>window.__NUXT__=(function(a,b,c){return {state:{epg:{channels:[{id:a,startDate:"2026-12-16",data:[{programTitle:b,synopsis:"Morning music",scheduleStart:"2026-12-16T08:00:00Z",scheduleEnd:c,channel:{id:a,type:"radio"}},{programTitle:"Next",scheduleStart:c,scheduleEnd:"2026-12-16T11:00:00Z",channel:{id:a,type:"radio"}}]}]}}}}("radio-west","Morning","2026-12-16T09:00:00Z"));</script>'''
        rows=parse_schedule('regiogroei',script,NOW,'radio-west');cur,nxt=current_and_next(rows,NOW);self.assertEqual((cur.title,nxt.title),('Morning','Next'));self.assertIsNone(cur.dj);self.assertEqual(cur.description,"Morning music")
        for bad, channel, now in [(script,'radio-noord',NOW),(script,'radio-west',NOW+timedelta(days=1)),(script.replace('programTitle:b','programTitle:alert(1)'),'radio-west',NOW)]:
            with self.assertRaises(ValueError):parse_schedule('regiogroei',bad,now,channel)

    def test_brabant_next_start_and_no_unconfirmed_last_end(self):
        starts=[NOW-timedelta(minutes=30),NOW+timedelta(minutes=30),NOW+timedelta(minutes=90)]
        body=html({'props':{'mediaType':'radio','items':[{'title':title,'time':int(t.timestamp()),'endTime':0} for t,title in zip(starts,['Morning','Morning','Next'])]}})
        (row,)=parse_schedule('brabant',body,NOW,'radio');self.assertEqual(row.title,'Morning');self.assertEqual(row.end,starts[-1]);self.assertIsNone(row.dj)

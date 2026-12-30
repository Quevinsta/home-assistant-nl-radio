"""NPO metadata, local times, Blend playlist, HTTP isolation."""
from dataclasses import replace
from datetime import datetime, timedelta, timezone
import unittest
from aiohttp import web, ClientSession
from test_api import api, STATIONS
from nl_radio_client_test.npo import npo_time, parse_npo, parse_blend, npo_art

NOW = datetime(2026, 12, 15, 0, 22, tzinfo=timezone.utc)
NPO = tuple(s for s in STATIONS if s.provider == "npo")
ITEM = {"artist":"Example Artist", "title":"Example Song", "startdatetime":"2026-12-15T01:21:00",
        "enddatetime":"2026-12-15T01:24:00", "image_url_400x400":"https://npo-artistdb.b-cdn.net/images/cover.jpg"}
BLEND = {"success":True,"tracks":[{"artist":"Example Artist","song":"Example & Song",
          "from":"2026-12-15 01:21:12","until":"2026-12-15 01:24:19"}]}

class TestNPO(unittest.TestCase):
    def test_timezone(self):
        self.assertEqual(npo_time("2026-12-15T01:21:00"), NOW-timedelta(minutes=1))
        self.assertEqual(npo_time("2026-07-15T12:00:00").hour, 10)
        self.assertIsNone(npo_time("2026-10-25T02:30:00"))
        self.assertIsNone(npo_time("2026-03-29T02:30:00"))
        self.assertEqual(npo_time("2026-10-25T02:30:00+01:00").hour,1)
    def test_current(self):
        t=parse_npo({"data":[ITEM]},NOW)
        self.assertTrue(t.is_current(NOW)); self.assertEqual(t.duration,180)
        self.assertEqual(t.title,"Example Song")
        self.assertTrue(t.artwork.startswith("https://"))
    def test_stale(self):
        t=parse_npo({"data":[ITEM]},NOW+timedelta(hours=1))
        self.assertFalse(t.is_current(NOW+timedelta(hours=1)))
        self.assertIsNotNone(t.label)
    def test_empty_and_malformed(self):
        self.assertFalse(parse_npo({"data":[]},NOW).is_current(NOW))
        for p in ([], {}, {"data":{}}, {"success":False,"data":[]}):
            with self.assertRaises(api.MetadataError): parse_npo(p,NOW)
    def test_future_and_order(self):
        future={**ITEM,"startdatetime":"2026-12-15T01:40:00","enddatetime":"2026-12-15T01:44:00"}
        old={**ITEM,"startdatetime":"2026-12-15T01:10:00","enddatetime":"2026-12-15T01:13:00"}
        self.assertEqual(parse_npo({"data":[old,future,ITEM]},NOW).started_at,NOW-timedelta(minutes=1))
    def test_art(self):
        self.assertIsNone(npo_art("https://npo-artistdb.b-cdn.net@evil.example/a"))
        self.assertIsNone(npo_art("http://i.scdn.co/a"))
        self.assertIsNone(npo_art("https://i.scdn.co:123/a"))
    def test_blend(self):
        t=parse_blend(BLEND,NOW)
        self.assertEqual(t.label,"Example Artist – Example & Song")
        self.assertEqual(t.duration,187)
        self.assertTrue(t.is_current(NOW))
        self.assertIsNone(t.artwork)
        self.assertFalse(parse_blend(BLEND,NOW+timedelta(hours=1)).is_current(NOW+timedelta(hours=1)))
    def test_blend_midnight(self):
        data={"success":True,"tracks":[{"artist":"Example","song":"Song",
            "from":"2026-12-14 23:59:00","until":"2026-12-15 00:02:19"}]}
        t=parse_blend(data,datetime(2026,12,14,23,1,tzinfo=timezone.utc))
        self.assertEqual(t.duration,199)
        self.assertEqual(t.started_at.day,14)
    def test_blend_bad_payload(self):
        with self.assertRaises(api.MetadataError): parse_blend({"success":False,"tracks":[]},NOW)

class TestNPOHttp(unittest.IsolatedAsyncioTestCase):
    async def asyncSetUp(self):
        self.calls=[]; self.bad=set()
        async def handler(request):
            key=request.match_info["key"]; self.calls.append(key)
            if key in self.bad: return web.Response(status=503)
            if key=="blend": return web.json_response(BLEND)
            return web.json_response({"data":[ITEM]})
        app=web.Application()
        app.router.add_get("/{key}/api/tracks",handler)
        app.router.add_get("/{key}/api/blendPlaylist/retrieve/3/withoutTimeslots/{slot}",handler)
        self.runner=web.AppRunner(app);await self.runner.setup()
        site=web.TCPSite(self.runner,"127.0.0.1",0);await site.start()
        self.stations=tuple(replace(s, website=f"http://127.0.0.1:{self.runner.addresses[0][1]}/{s.key}/") for s in NPO)
        self.session=ClientSession()
    async def asyncTearDown(self):
        await self.session.close(); await self.runner.cleanup()
    async def test_http_and_isolation(self):
        self.bad={"radio1"}
        data=await api.RadioClient(self.session,self.stations).fetch()
        self.assertEqual(len(data),len(NPO)-1); self.assertNotIn("npo_radio1",data)
        self.assertEqual(set(self.calls),{s.key for s in NPO})
        self.bad.clear(); self.calls.clear()
        selected=self.stations[:2]
        self.assertEqual(len(await api.RadioClient(self.session,selected).fetch()),2)
        self.assertEqual(set(self.calls),{s.key for s in selected})
    async def test_all_fail(self):
        self.bad={s.key for s in NPO}
        with self.assertRaises(api.MetadataError):
            await api.RadioClient(self.session,self.stations).fetch()

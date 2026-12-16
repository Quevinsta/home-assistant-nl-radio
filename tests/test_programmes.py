"""Offline verified programme-format parsers and cache/failure isolation."""
import json
from datetime import datetime, timezone, timedelta
import unittest
from unittest.mock import patch
from test_api import STATIONS
from nl_radio_client_test.programmes import (SOURCES, Programme, ProgrammeClient, parse_schedule, current_and_next, _interval)
from nl_radio_client_test.api import MetadataError

NOW = datetime(2026, 12, 16, 8, 30, tzinfo=timezone.utc)

def html(props):
    return '<script id="__NEXT_DATA__" type="application/json">'+json.dumps({"props":{"pageProps":props}})+'</script>'

class ProgrammeTests(unittest.TestCase):
    def test_catalogue(self):
        self.assertEqual(len(SOURCES),16)
        self.assertTrue(set(SOURCES) <= {s.id for s in STATIONS})
        self.assertNotIn("veronica_dab01", SOURCES)

    def test_mediahuis(self):
        body=json.dumps([{"from":"06:00:00","until":"10:00:00","show":{"name":"Breakfast"},"users":[{"full_name":"Presenter"},{"full_name":"Radio Veronica"}]},
                         {"from":"10:00","until":"13:00","show":{"name":"Midday"},"users":[]}])
        current, following=current_and_next(parse_schedule("mediahuis",body,NOW,response_date=NOW,station_name="Radio Veronica"),NOW)
        self.assertEqual((current.title,current.dj,following.title),("Breakfast","Presenter","Midday"))
        with self.assertRaises(MetadataError):parse_schedule("mediahuis",body,NOW,response_date=NOW-timedelta(days=1))

    def test_npo(self):
        p={"todayString":"16-12-2026","selectedChannel":"npo-radio-2","programmes":[{"fromToTime":"09:00 - 12:00","name":"Morning","presenters":"Two presenters"}]}
        current,_=current_and_next(parse_schedule("npo",html(p),NOW,"npo-radio-2"),NOW)
        self.assertEqual(current.dj,"Two presenters")
        with self.assertRaises(MetadataError):parse_schedule("npo",html(p),NOW,"wrong")

    def test_talpa(self):
        p={"initialSchedule":[{"items":[{"title":"Show","broadcastDate":"2026-12-16T08:00:00Z","startTime":"09:00","endTime":"10:00"}]}]}
        current,_=current_and_next(parse_schedule("talpa",html(p),NOW),NOW)
        self.assertEqual(current.title,"Show")
        self.assertIsNone(current.dj)

    def test_dpg(self):
        body=json.dumps({"broadcasts":[{"title":"Show","start":"2026-12-16T09:00:00+01:00","stop":"2026-12-16T10:00:00+01:00","presenters":[{"name":"A"},{"name":"B"}]}]})
        current,_=current_and_next(parse_schedule("dpg",body,NOW),NOW)
        self.assertEqual(current.dj,"A, B")

    def test_kink(self):
        row={"start":"2026-12-16T09:00:00+01:00","end":"2026-12-16T10:00:00+01:00","program":{"data":{"title":"Show","djs":{"data":[{"name":"Default"}]}}},"alt_dj":"Substitute"}
        data=json.dumps({"timeslots":{"data":[row]}})
        markup="<script>self.__next_f.push("+json.dumps([1,data])+")</script>"
        current,_=current_and_next(parse_schedule("kink",markup,NOW),NOW)
        self.assertEqual(current.dj,"Substitute")

    def test_boundary_and_overlap(self):
        a=Programme("A",(),NOW-timedelta(hours=1),NOW)
        b=Programme("B",(),NOW,NOW+timedelta(hours=1))
        self.assertEqual(current_and_next((a,b),NOW)[0],b)
        c=Programme("C",(),NOW-timedelta(minutes=10),NOW+timedelta(minutes=10))
        self.assertIsNone(current_and_next((a,b,c),NOW)[0])
        self.assertIsNone(current_and_next((a,),NOW)[0])

    def test_midnight_and_dst(self):
        start,end=_interval(NOW.date(),"22:00","23:59")
        self.assertEqual(end-start,timedelta(hours=2))
        self.assertEqual(_interval(datetime(2026,10,25).date(),"02:00","03:00"),(None,None))

class CacheTests(unittest.IsolatedAsyncioTestCase):
    async def test_only_selected_and_cached_failure(self):
        selected=[s for s in STATIONS if s.id in ("joe","veronica_dab01","radio_538")]
        class FailedSession:
            calls=0
            def get(self,*a,**kw):
                self.calls+=1
                raise MetadataError("test outage")
        session=FailedSession();client=ProgrammeClient(session,selected)
        self.assertEqual(await client.fetch(NOW),{"joe":(),"radio_538":()})
        self.assertEqual(session.calls,2)
        await client.fetch(NOW+timedelta(minutes=1))
        self.assertEqual(session.calls,2)
        await client.fetch(NOW+timedelta(minutes=5))
        self.assertEqual(session.calls,4)

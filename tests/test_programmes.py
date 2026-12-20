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
        self.assertEqual(len(SOURCES),27)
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

    def test_talpa_actual_schedule_shapes(self):
        def row(slug, title, start, end):
            return {"slug": slug, "title": title,
                    "broadcastDate": "2026-12-16T"+start+":00+01:00",
                    "startTime": start, "endTime": end}
        cases = [
            ("538", row("de-538-ochtendshow", "DE 538 OCHTENDSHOW", "09:00", "10:00"),
             ("Tim Klijn", "Rick Romijn", "Niels van Baarlen")),
            ("radio10", row("top-4000-martijn-kolkman", "Top 4000 Martijn Kolkman", "09:00", "10:00"),
             ("Martijn Kolkman",)),
            ("radio10", row("top-4000-radio-10-staat-op", "Top 4000 Jan-Willem Roodbeen en Jeroen Kijk in de Vegte", "09:00", "10:00"),
             ("Jan-Willem Roodbeen", "Jeroen Kijk in de Vegte")),
            ("538", row("538-lindo-duvall", "LINDO", "09:00", "10:00"), ("Lindo Duvall",)),
            ("538", row("538-weekendmix", "538 WEEKENDMIX", "09:00", "10:00"), ("Jordi Warners",)),
            ("radio10", row("wouter-kooiman", "Wouter Kooiman", "09:00", "10:00"), ("Wouter Kooiman",)),
            ("noordzee", row("de-noordzee-top-30", "De Noordzee Top 30", "09:00", "10:00"), ("Luuk van den Braak",)),
            ("noordzee", row("radio-noordzee-ochtendshow", "De Noordzee Ochtendshow", "09:00", "10:00"),
             ("Silvan Stoet",)),
        ]
        for brand, programme, expected in cases:
            with self.subTest(brand=brand, title=programme["title"]):
                following = row("unknown-special", "Special", "10:00", "11:00")
                current, next_show = current_and_next(parse_schedule("talpa",html({"initialSchedule":[{"items":[programme, following]}]}),NOW,brand),NOW)
                self.assertEqual(current.presenters,expected)
                self.assertIsNone(next_show.dj)
        for brand, programme in [
            ("538", row("53n8-non-stop","53N8 NON STOP","09:00","10:00")),
            ("538", row("de-538-ochtendshow","Special met invaller","09:00","10:00")),
            ("radio10", row("de-538-ochtendshow","DE 538 OCHTENDSHOW","09:00","10:00")),
            ("radio10", row("de-top-4000","Top 4000","09:00","10:00")),
            ("noordzee", row("radio-noordzee-lunch-met","Lunchen met...","09:00","10:00")),
        ]:
            current,_=current_and_next(parse_schedule("talpa",html({"initialSchedule":[{"items":[programme]}]}),NOW,brand),NOW)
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
    async def test_mediahuis_explicit_amsterdam_date_after_midnight(self):
        # Sunday 23:05 UTC is Monday 00:05 in the Netherlands.
        from email.utils import format_datetime
        midnight = datetime(2026, 12, 20, 23, 5, tzinfo=timezone.utc)
        selected = [s for s in STATIONS if s.id in SOURCES and SOURCES[s.id][0] == "mediahuis"]
        class Response:
            status = 200
            headers = {"Date": format_datetime(midnight, usegmt=True)}
            def __init__(self, dated):
                self.rows = [{"from":"00:00", "until":"06:00" if dated else "07:00",
                              "show":{"name":"Music"}, "users":[]},
                             {"from":"06:00" if dated else "07:00", "until":"10:00",
                              "show":{"name":"Weekday" if dated else "Weekend"}, "users":[]}]
                self.content = self
            async def __aenter__(self): return self
            async def __aexit__(self, *args): pass
            async def iter_chunked(self, size): yield json.dumps(self.rows).encode()
        class Session:
            def __init__(self): self.requests=[]
            def get(self, url, **kwargs):
                self.requests.append((url, kwargs))
                return Response(kwargs.get("params")=={"date":"2026-12-21"})
        session=Session()
        data=await ProgrammeClient(session,selected).fetch(midnight)
        self.assertEqual(len(data),4)
        for rows in data.values():
            current, following=current_and_next(rows,midnight)
            self.assertEqual(following.title,"Weekday")
            self.assertEqual(current.end,datetime(2026,12,21,5,0,tzinfo=timezone.utc))
        for _, kwargs in session.requests:
            self.assertEqual(kwargs["params"],{"date":"2026-12-21"})
            self.assertEqual(kwargs["headers"]["Cache-Control"],"no-cache")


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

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
        self.assertEqual(len(SOURCES),29)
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

    def test_npo_duplicate_programme(self):
        row={"fromToTime":"09:00 - 12:00","name":"Morning","presenters":"A"}
        p={"todayString":"16-12-2026","selectedChannel":"npo-radio-2","programmes":[row,{**row,"presenters":"B"}]}
        current,_=current_and_next(parse_schedule("npo",html(p),NOW,"npo-radio-2"),NOW)
        self.assertEqual(current.title,"Morning")
        self.assertIsNone(current.dj)

    def test_blend(self):
        markup='<h2 id="woensdag">Woensdag</h2><div class="cluster:program"><div>09:00 - 12:00</div><div class="stack"><h2>Show</h2><p>DJ &amp; DJ2</p></div></div>'
        current,_=current_and_next(parse_schedule("blend",markup,NOW),NOW)
        self.assertEqual((current.title,current.dj),("Show","DJ & DJ2"))
        with self.assertRaises(MetadataError):parse_schedule("blend",markup.replace("woensdag","maandag"),NOW)

    def test_bnr(self):
        markup='<a href="/radiogids/16-12-2026/spraak" class="dropdownItemDatum dropdownItemGeselecteerd">date</a>'
        markup+='<div class="pgProgramma" id="BNR-Nieuwsradio-wo-06:00"><h4 class="pgProgTijdEnTitel">06:00 Breakfast</h4><p class="pgProgPresentatie">Presentatie: DJ.</p></div>'
        markup+='<div class="pgProgramma" id="BNR-Nieuwsradio-wo-10:00"><h4 class="pgProgTijdEnTitel">10:00 - 00:00 News</h4></div>'
        markup+='<div class="pgProgramma" id="BNR-Nieuwsradio-do-00:00"><h4 class="pgProgTijdEnTitel">00:00 - 06:00 Night</h4></div>'
        markup+='<div class="pgProgramma" id="other-wo-06:00"><h4 class="pgProgTijdEnTitel">06:00 Other</h4></div>'
        rows=parse_schedule("bnr",markup,NOW,"BNR-Nieuwsradio")
        current,following=current_and_next(rows,NOW)
        self.assertEqual((current.title,current.dj,following.title),("Breakfast","DJ","News"))
        self.assertEqual(rows[-1].end,datetime(2026,12,17,5,tzinfo=timezone.utc))
        with self.assertRaises(MetadataError):parse_schedule("bnr",markup,NOW+timedelta(days=1),"BNR-Nieuwsradio")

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


    async def test_npo_date_and_overnight_carry(self):
        midnight=datetime(2026,12,20,23,5,tzinfo=timezone.utc)
        selected=[s for s in STATIONS if s.id=="npo_radio5"]
        class Response:
            status=200
            def __init__(self,url):
                self.content=self
                self.props={"todayString":"21-12-2026" if url.endswith("/21") else "20-12-2026",
                    "selectedChannel":"npo-radio-5",
                    "programmes":[{"fromToTime":"06:00 - 10:00","name":"Morning"}] if url.endswith("/21") else
                    [{"fromToTime":"23:00 - 06:00","name":"Night"}]}
            async def __aenter__(self):return self
            async def __aexit__(self,*args):pass
            async def iter_chunked(self,n):yield html(self.props).encode()
        class Session:
            def __init__(self):self.urls=[]
            def get(self,url,**kwargs):
                self.urls.append(url)
                return Response(url)
        session=Session()
        client=ProgrammeClient(session,selected)
        rows=(await client.fetch(midnight))["npo_radio5"]
        current,following=current_and_next(rows,midnight)
        self.assertEqual((current.title,following.title),("Night","Morning"))
        self.assertTrue(session.urls[0].endswith("/2026/12/21"))
        self.assertTrue(session.urls[1].endswith("/2026/12/20"))
        await client.fetch(midnight+timedelta(minutes=5))
        self.assertEqual(len(session.urls),3)  # previous-day result stays cached

    async def test_bnr_two_broadcast_days_and_cache(self):
        midnight=datetime(2026,12,20,23,5,tzinfo=timezone.utc)
        selected=[s for s in STATIONS if s.id in ("bnr_nieuwsradio","bnr_business_beats")]
        class Response:
            status=200
            def __init__(self,url):
                self.content=self
                day="21-12-2026" if "/21-" in url else "20-12-2026"
                weekday,following=("ma","di") if day.startswith("21") else ("zo","ma")
                self.markup=f'<a href="/radiogids/{day}/spraak" class="dropdownItemDatum dropdownItemGeselecteerd">date</a>'
                for wd,clock,title in ((weekday,"06:00","Morning"),(following,"00:00","Night")):
                    end="00:00" if clock=="06:00" else "06:00"
                    self.markup+=f'<div class="pgProgramma" id="BNR-Nieuwsradio-{wd}-{clock}"><h4 class="pgProgTijdEnTitel">{clock} - {end} {title}</h4></div>'
            async def __aenter__(self):return self
            async def __aexit__(self,*args):pass
            async def iter_chunked(self,n):yield self.markup.encode()
        class Session:
            def __init__(self):self.urls=[]
            def get(self,url,**kwargs):
                self.urls.append(url)
                return Response(url)
        session=Session()
        client=ProgrammeClient(session,selected)
        data=await client.fetch(midnight)
        self.assertEqual(list(data),["bnr_nieuwsradio"])
        current,following=current_and_next(data["bnr_nieuwsradio"],midnight)
        self.assertEqual((current.title,following.title),("Night","Morning"))
        self.assertEqual(len(session.urls),2)
        await client.fetch(midnight+timedelta(hours=1))
        self.assertEqual(len(session.urls),2)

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

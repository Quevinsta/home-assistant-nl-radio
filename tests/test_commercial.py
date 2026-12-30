"""Public commercial adapters: offline fixtures and HTTP isolation."""
import unittest
from datetime import timedelta
from unittest.mock import patch

from aiohttp import web, ClientSession

from test_api import NOW, api, STATIONS
from nl_radio_client_test import commercial as c

TALPA = tuple(s for s in STATIONS if s.provider == "talpa")
Q = tuple(s for s in STATIONS if s.provider == "qmusic")


def xml(mount, time=NOW, duration=213000):
    epoch = int(time.timestamp())
    return f"""<nowplaying-info-list><nowplaying-info mountName="{mount}" timestamp="{epoch}" type="track">
    <property name="cue_time_start">{epoch*1000}</property>
    <property name="cue_time_duration">{duration}</property>
    <property name="cue_title"><![CDATA[Title & More]]></property>
    <property name="track_artist_name">Artist</property></nowplaying-info></nowplaying-info-list>""".encode()


def qpayload(time=NOW):
    return {"played_tracks": [{"artist":{"name":"Artist"}, "title":"Title",
                                "played_at":time.isoformat(), "duration":213,
                                "thumbnail":"/example/cover.jpg"}]}


class Parse(unittest.TestCase):
    def test_catalogue(self):
        self.assertEqual(len(TALPA), 30)
        self.assertEqual(len(Q), 10)
        self.assertEqual(len({s.key for s in TALPA}), 30)
    def test_triton(self):
        t = c.parse_triton(xml("RADIO538", duration=213001), "RADIO538", NOW)
        self.assertEqual(t.label, "Artist – Title & More")
        self.assertEqual(t.duration, 214)
        self.assertEqual(t.started_at, NOW)
        self.assertIsNone(t.artwork)
        self.assertTrue(t.is_current(NOW))
    def test_538_title_formatting(self):
        for original, expected in (
            ("FEVER DREAM", "Fever Dream"),
            ("NEVER FORGET YOU", "Never Forget You"),
            ("DON'T STOP THE MUSIC", "Don't Stop the Music"),
            ("DJ IN THE MIX (PART II)", "DJ in the Mix (Part II)"),
            ("R&B IN THE USA", "R&B in the USA"),
            ("ÉÉN NACHT IN PARIJS", "Één Nacht in Parijs"),
            ("Don't Stop the Music", "Don't Stop the Music"),
        ):
            with self.subTest(original=original):
                raw = xml("RADIO538").replace(b"Title & More", original.encode())
                self.assertEqual(c.parse_triton(raw, "RADIO538", NOW).title, expected)
        for station in (s for s in STATIONS if s.brand == "538"):
            raw = xml(station.key).replace(b"Title & More", b"FEVER DREAM").replace(b">Artist<", b">ALEX WARREN<")
            track = c.parse_triton(raw, station.key, NOW)
            self.assertEqual(track.title, "Fever Dream")
            self.assertEqual(track.artist, "Alex Warren")
        for station in (s for s in STATIONS if s.provider == "talpa" and s.brand != "538"):
            raw = xml(station.key).replace(b"Title & More", b"FEVER DREAM").replace(b">Artist<", b">ALEX WARREN<")
            track = c.parse_triton(raw, station.key, NOW)
            self.assertEqual(track.title, "FEVER DREAM")
            self.assertEqual(track.artist, "ALEX WARREN")

    def test_artist_casing_preserves_recognizable_styles(self):
        for artist, expected in (
            ("ARMIN VAN BUUREN", "Armin van Buuren"),
            ("DJ TIËSTO", "DJ Tiësto"), ("ABBA", "ABBA"), ("AC/DC", "AC/DC"),
            ("A-HA", "a-ha"), ("P!NK", "P!nk"), ("SZA", "SZA"),
            ("DAVID GUETTA FEAT. SIA", "David Guetta feat. Sia"),
            ("D'ANGELO", "D'Angelo"), ("WILL.I.AM", "will.i.am"),
            ("deadmau5", "deadmau5"), ("McFly", "McFly"), ("Seal", "Seal"),
            ("SEAL", "Seal"), ("ALEX WARREN & BTS", "Alex Warren & BTS"),
        ):
            with self.subTest(artist=artist):
                raw = xml("RADIO538").replace(b">Artist<", b">" + artist.replace("&", "&amp;").encode() + b"<")
                self.assertEqual(c.parse_triton(raw, "RADIO538", NOW).artist, expected)

    def test_stale_and_future(self):
        self.assertFalse(c.parse_triton(xml("R", NOW-timedelta(minutes=20)), "R", NOW).is_current(NOW))
        self.assertEqual(c.parse_triton(xml("R", NOW+timedelta(minutes=20)), "R", NOW), c.EMPTY)
        self.assertFalse(c.parse_qmusic(qpayload(NOW-timedelta(minutes=20)), NOW).is_current(NOW))
    def test_wrong_and_malformed_xml(self):
        for raw in (xml("WRONG"), b"<x/>", b"<", b'<!DOCTYPE x [<!ENTITY a "bad">]><nowplaying-info-list/>'):
            with self.assertRaises(api.MetadataError):
                c.parse_triton(raw, "R", NOW)
    def test_no_duration_is_last_reported_only(self):
        raw = xml("BNR_BUSINESS_BEATS").replace(b'<property name="cue_time_duration">213000</property>', b'')
        track = c.parse_triton(raw, "BNR_BUSINESS_BEATS", NOW)
        self.assertEqual(track.label, "Artist – Title & More")
        self.assertIsNone(track.duration)
        self.assertFalse(track.is_current(NOW))

    def test_empty(self):
        self.assertEqual(c.parse_triton(b"<nowplaying-info-list/>", "R", NOW), c.EMPTY)
        self.assertEqual(c.parse_qmusic({"played_tracks":[]}, NOW), c.EMPTY)
    def test_qmusic(self):
        t = c.parse_qmusic(qpayload(), NOW)
        self.assertEqual(t.label, "Artist – Title")
        self.assertEqual(t.duration, 213)
        self.assertTrue(t.is_current(NOW))
        self.assertEqual(t.artwork, "https://cdn-radio.dpgmedia.net/example/cover.jpg")
    def test_joe_and_qmusic_artist_casing_only(self):
        for station in (s for s in STATIONS if s.brand in {"joe", "qmusic"}):
            for artist, expected in (("TAYLOR SWIFT", "Taylor Swift"), ("ABBA", "ABBA"), ("AC/DC", "AC/DC"), ("McFly", "McFly")):
                with self.subTest(station=station.id, artist=artist):
                    payload = qpayload()
                    payload["played_tracks"][0].update(artist={"name": artist}, title="ALL CAPS TITLE")
                    track = c.parse_qmusic(payload, NOW, station.id)
                    self.assertEqual(track.artist, expected)
                    self.assertEqual(track.title, "ALL CAPS TITLE")
                    self.assertEqual(track.duration, 213)
        payload = qpayload()
        payload["played_tracks"][0]["artist"]["name"] = "TAYLOR SWIFT"
        self.assertEqual(c.parse_qmusic(payload, NOW).artist, "TAYLOR SWIFT")

    def test_unsafe_art(self):
        for v in ("//evil.example/x", "https://evil.example/x", "https://cdn-radio.dpgmedia.net@evil.example/x",
                  "/\\evil.example/x", "https://cdn-radio.dpgmedia.net:81/x"):
            self.assertIsNone(c.qmusic_art(v))
    def test_invalid_duration(self):
        q = qpayload(); q["played_tracks"][0]["duration"] = True
        self.assertFalse(c.parse_qmusic(q, NOW).is_current(NOW))
        self.assertFalse(c.parse_triton(xml("R", duration=-1), "R", NOW).is_current(NOW))
    def test_wrong_qmusic_schema(self):
        for payload in (None, {}, {"played_tracks":{}}):
            with self.assertRaises(api.MetadataError):
                c.parse_qmusic(payload, NOW)


class HTTP(unittest.IsolatedAsyncioTestCase):
    async def test_joe_routes(self):
        chosen = tuple(s for s in STATIONS if s.brand == "joe")
        requests = []
        async def handler(request):
            requests.append((request.path, request.query["_station_id"]))
            payload = qpayload()
            payload["played_tracks"][0]["artist"]["name"] = "TAYLOR SWIFT"
            return web.json_response(payload)
        app = web.Application()
        app.router.add_get("/main", handler)
        app.router.add_get("/nonstop", handler)
        runner = web.AppRunner(app)
        await runner.setup()
        try:
            site = web.TCPSite(runner, "127.0.0.1", 0)
            await site.start()
            base = f"http://127.0.0.1:{runner.addresses[0][1]}"
            with patch.object(c, "JOE_URLS", {"joe_nl":base+"/main","joe_nl_nonstop":base+"/nonstop"}):
                async with ClientSession() as session:
                    tracks = await api.RadioClient(session, chosen).fetch()
                    self.assertEqual(set(tracks), {s.id for s in chosen})
                    self.assertTrue(all(t.artist == "Taylor Swift" for t in tracks.values()))
                    self.assertCountEqual(requests, [("/main","joe_nl"),("/nonstop","joe_nl_nonstop")])
        finally:
            await runner.cleanup()

    async def test_selected_only_and_partial_outage(self):
        requests = []
        failing = {TALPA[1].key}
        async def handler(request):
            key = request.query.get("mountName") or request.query["_station_id"]
            requests.append(key)
            if key in failing:
                return web.Response(status=503)
            if request.path == "/triton":
                return web.Response(body=xml(key), content_type="text/xml")
            return web.json_response(qpayload())
        app = web.Application()
        app.router.add_get("/triton", handler)
        app.router.add_get("/q", handler)
        runner = web.AppRunner(app)
        await runner.setup()
        try:
            site = web.TCPSite(runner, "127.0.0.1", 0)
            await site.start()
            base = f"http://127.0.0.1:{runner.addresses[0][1]}"
            with patch.object(c, "TRITON_URL", base+"/triton"), patch.object(c, "QMUSIC_URL", base+"/q"):
                async with ClientSession() as session:
                    chosen = (TALPA[0], TALPA[1], Q[0])
                    results = await api.RadioClient(session, chosen).fetch()
                    self.assertEqual(set(results), {TALPA[0].id, Q[0].id})
                    self.assertCountEqual(requests, [s.key for s in chosen])
                    failing.update(s.key for s in chosen)
                    with self.assertRaises(api.MetadataError):
                        await api.RadioClient(session, chosen).fetch()
        finally:
            await runner.cleanup()


"""Offline API and multi-brand regression tests."""
import sys
import asyncio
from unittest.mock import patch
from datetime import datetime, timezone, timedelta
from pathlib import Path
import types
import unittest
from aiohttp import web, ClientSession

ROOT = Path(__file__).resolve().parents[1]
PKG = "nl_radio_client_test"
module = types.ModuleType(PKG)
module.__path__ = [str(ROOT / "custom_components/nl_radio")]
sys.modules[PKG] = module
from nl_radio_client_test import api
from nl_radio_client_test.const import STATIONS, DEFAULT_STATIONS, selected_stations, poll_interval

NOW = datetime(2026, 12, 15, 19, 30, tzinfo=timezone.utc)
VERONICA = selected_stations(DEFAULT_STATIONS)
MEDIAHUIS = tuple(s for s in STATIONS if s.provider == "mediahuis")

def payload(stations=VERONICA):
    return {s.key: {"stationKey": s.key, "artist": "Example Artist",
                    "title": f"Example {s.brand}", "createdAt": "2026-12-15T19:29:30.1234567Z",
                    "duration": 240, "albumArt": "https://cdn-metadata.mediahuisradio.nl/metadata/covers/example.jpg"}
            for s in stations}

class TestMetadata(unittest.TestCase):
    def test_poll_interval_compatibility_and_validation(self):
        self.assertEqual(poll_interval({}), 30)
        for seconds in (30, 45, 60):
            self.assertEqual(poll_interval({"poll_interval": str(seconds)}), seconds)
        for bad in (0, 10, 90, "invalid", None, True):
            self.assertEqual(poll_interval({"poll_interval": bad}), 30)

    def test_all_five(self):
        self.assertEqual(set(api.parse_payload(payload(), VERONICA)), {s.id for s in VERONICA})
    def test_fields(self):
        t = api.parse_payload(payload(), VERONICA)["veronica_dab01"]
        self.assertEqual(t.label, "Example Artist – Example veronica")
        self.assertEqual(t.duration, 240)
        self.assertTrue(t.artwork.startswith("https://"))
        self.assertTrue(t.is_current(NOW))
    def test_expired(self):
        self.assertFalse(api.parse_payload(payload(), VERONICA)["veronica_dab01"].is_current(NOW + timedelta(minutes=10)))
    def test_future(self):
        self.assertFalse(api.parse_payload(payload(), VERONICA)["veronica_dab01"].is_current(NOW - timedelta(minutes=5)))
    def test_partial(self):
        p = payload(); del p["web07"]
        self.assertNotIn("veronica_web07", api.parse_payload(p, VERONICA))
        self.assertIn("veronica_dab01", api.parse_payload(p, VERONICA))
    def test_station_mismatch(self):
        p = payload(); p["dab01"]["stationKey"] = "web06"
        self.assertNotIn("veronica_dab01", api.parse_payload(p, VERONICA))
    def test_wrong_schema(self):
        for value in ([], {}, {"veronica": "bad"}, {"veronica": {"stationKey": "veronica"}}):
            with self.assertRaises(api.MetadataError):
                api.parse_payload(value, VERONICA)
    def test_blank_and_invalid(self):
        p = payload(); p["dab01"].update(artist="  ", createdAt="bad", duration=True, albumArt="http://evil.example")
        t = api.parse_payload(p, VERONICA)["veronica_dab01"]
        self.assertIsNone(t.artist)
        self.assertIsNone(t.started_at)
        self.assertIsNone(t.duration)
        self.assertIsNone(t.artwork)
        self.assertFalse(t.is_current(NOW))
    def test_unknown_not_current(self):
        p = payload(); p["dab01"]["createdAt"]="2026-12-15T19:29:30"
        self.assertFalse(api.parse_payload(p, VERONICA)["veronica_dab01"].is_current(NOW))
    def test_artwork_untrusted(self):
        for url in ("https://evil.example/a", "https://cdn-metadata.mediahuisradio.nl@evil.example/x", "https://cdn-metadata.mediahuisradio.nl:123/x"):
            self.assertIsNone(api.cover_url(url))
    def test_streams_and_ids(self):
        self.assertEqual(len(STATIONS), 100)
        self.assertEqual(len({s.stream_url for s in STATIONS}), 100)
        self.assertEqual(len({s.id for s in STATIONS}), 100)
        self.assertEqual({s.brand for s in STATIONS}, {"veronica", "100nl", "slam", "npo", "538", "radio10", "sky", "qmusic", "sublime", "joe", "kink", "bnr", "noordzee", "regional"})
    def test_new_station_metadata_support(self):
        ids = ["regional_drechtstad", "regional_1achterhoek", "regional_tukker",
               "regional_radionl", "npo_sterrennl"]
        for station in selected_stations(ids):
            self.assertEqual(station.provider, {"regional_drechtstad":"stream_only","regional_1achterhoek":"stream_only",
                "regional_tukker":"local_html","regional_radionl":"local_html","npo_sterrennl":"npo"}[station.id])
            self.assertTrue(station.stream_url.startswith("https://"))
        self.assertEqual(selected_stations(["npo_sterrennl"])[0].brand, "npo")
    def test_select_subset(self):
        chosen = selected_stations(["slam_slam", "100nl_web03"])
        self.assertEqual({s.id for s in chosen}, {"slam_slam", "100nl_web03"})
    def test_invalid_selection(self):
        for ids in ([], ["fake"], "slam_slam", ["slam_slam", "slam_slam"], [None]):
            with self.assertRaises(ValueError):
                selected_stations(ids)
    def test_ignores_unselected_payload(self):
        stations = selected_stations(["veronica_dab01"])
        self.assertEqual(set(api.parse_payload(payload(), stations)), {"veronica_dab01"})

class TestHttp(unittest.IsolatedAsyncioTestCase):
    async def asyncSetUp(self):
        self.requests = []
        self.failure = set()
        self.response = None
        async def handle(request):
            brand = request.query["brand"]
            self.requests.append((brand, request.query["stations"]))
            if self.response is not None:
                return self.response
            if brand in self.failure:
                return web.Response(status=503)
            keys = request.query["stations"].split(",")
            return web.json_response(payload(tuple(s for s in STATIONS if s.brand == brand and s.key in keys)))
        app = web.Application()
        app.router.add_get("/api", handle)
        self.runner = web.AppRunner(app)
        await self.runner.setup()
        self.site = web.TCPSite(self.runner, "127.0.0.1", 0)
        await self.site.start()
        self.previous = api.API_URL
        api.API_URL = f"http://127.0.0.1:{self.runner.addresses[0][1]}/api"
        self.session = ClientSession()
    async def asyncTearDown(self):
        await self.session.close()
        await self.runner.cleanup()
        api.API_URL = self.previous
    def client(self, stations=MEDIAHUIS):
        return api.RadioClient(self.session, stations)
    async def test_http(self):
        self.assertEqual(len(await self.client().fetch()), 25)
        self.assertEqual(len(self.requests), 4)
        self.assertEqual(set(x[0] for x in self.requests), {"veronica","slam","100nl","sublime"})
    async def test_selected_only(self):
        chosen=selected_stations(["slam_slam","veronica_dab01","veronica_web07"])
        self.assertEqual(len(await self.client(chosen).fetch()), 3)
        self.assertEqual(dict(self.requests), {"slam":"slam","veronica":"dab01,web07"})
    async def test_partial_outage_and_recovery(self):
        self.failure={"slam"}
        client=self.client()
        data=await client.fetch()
        self.assertEqual(len(data),15)
        self.assertFalse(any(k.startswith("slam_") for k in data))
        self.failure.clear()
        self.assertEqual(len(await client.fetch()),25)
    async def test_repeated_brand_outage_backs_off_and_recovers(self):
        client = self.client()
        self.failure = {"slam"}
        with patch.object(api, "time", types.SimpleNamespace(monotonic=lambda: 100)):
            await client.fetch()
            await client.fetch()
            before = len([r for r in self.requests if r[0] == "slam"])
            result = await client.fetch()
            self.assertEqual(len(result), 15)
            self.assertEqual(len([r for r in self.requests if r[0] == "slam"]), before)
        self.failure.clear()
        with patch.object(api, "time", types.SimpleNamespace(monotonic=lambda: 161)):
            self.assertEqual(len(await client.fetch()), 25)
            self.assertEqual(client.retry_after, {})

    async def test_all_100_stations_share_bounded_request_limiter(self):
        client = self.client(STATIONS)
        self.assertEqual(len(client.stations), 100)
        for provider in client.providers.values():
            if hasattr(provider, "shared"):
                self.assertIs(provider.shared, client.shared)
        active = peak = 0
        async def pretend_request():
            nonlocal active, peak
            async with client.shared:
                active += 1
                peak = max(peak, active)
                await asyncio.sleep(.001)
                active -= 1
        await asyncio.gather(*(pretend_request() for _ in STATIONS))
        self.assertEqual(peak, 12)

    async def test_http_error(self):
        self.failure={"slam","veronica","100nl","sublime"}
        with self.assertRaises(api.MetadataError): await self.client().fetch()
    async def test_html(self):
        self.response = web.Response(text="<html>bad</html>", content_type="text/html")
        with self.assertRaises(api.MetadataError): await self.client(VERONICA).fetch()
    async def test_bad_json(self):
        self.response = web.Response(text="{bad", content_type="application/json")
        with self.assertRaises(api.MetadataError): await self.client(VERONICA).fetch()
    async def test_large_response(self):
        self.response = web.Response(body=b"x" * (api.MAX_BYTES+1), content_type="application/json")
        with self.assertRaises(api.MetadataError): await self.client(VERONICA).fetch()
    async def test_redirect(self):
        self.response = web.Response(status=302, headers={"Location": "/api"})
        with self.assertRaises(api.MetadataError): await self.client(VERONICA).fetch()


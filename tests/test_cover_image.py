"""Artwork downloads do not trust arbitrary URLs or stale track responses."""
import asyncio
import struct
import unittest
from pathlib import Path
from unittest.mock import patch
from aiohttp import web, ClientSession
from test_api import STATIONS, NOW, api
from nl_radio_client_test.cover_image import CoverImage, ImageMemoryCache, safe_image_url, MAX_IMAGE_BYTES, TYPES, ICO_TYPES, valid_ico
from nl_radio_client_test.station_logos import station_logo, safe_logo_url

ART = "https://img.talparad.io/tracks/USAT22600009.jpg"


class TestImage(unittest.IsolatedAsyncioTestCase):
    def test_shared_image_memory_lru_bound(self):
        memory = ImageMemoryCache(9)
        memory.put("a", (b"1234", "image/jpeg"))
        memory.put("b", (b"5678", "image/jpeg"))
        memory.get("a")
        memory.put("c", (b"9012", "image/jpeg"))
        self.assertEqual(memory.bytes, 8)
        self.assertIsNone(memory.get("b"))
        self.assertEqual(memory.get("a")[0], b"1234")
        memory.put("huge", (b"x"*10, "image/jpeg"))
        self.assertIsNone(memory.get("huge"))
        self.assertEqual(memory.bytes, 8)

    async def test_shared_cover_cache_keeps_track_identity(self):
        memory = ImageMemoryCache()
        first = CoverImage(None, memory=memory)
        second = CoverImage(None, memory=memory)
        first.update(ART, "track-one")
        second.update(ART, "track-two")
        memory.put(first.cache_key, (b"image", "image/jpeg"))
        self.assertIsNone(second.cached)
        second.update(ART, "track-one")
        self.assertEqual(await second.fetch(), (b"image", "image/jpeg"))
        second.update(ART, "track-three")
        self.assertIsNone(second.cached)

    async def test_logo_ico_missing_mime(self):
        png = (Path(__file__).resolve().parents[1] / "custom_components/nl_radio/brand/icon.png").read_bytes()
        ico = struct.pack("<HHHBBBBHHII", 0, 1, 1, 0, 0, 0, 0, 1, 32, len(png), 22) + png
        self.assertTrue(valid_ico(ico))
        self.assertFalse(valid_ico(ico[:-1]))
        self.assertFalse(valid_ico(b"<html>not an icon</html>"))

        async def handler(request):
            name = request.match_info["name"]
            if name == "error.ico":
                return web.Response(body=b"<html>not an icon</html>")
            if name == "declared.ico":
                return web.Response(body=ico, content_type="image/vnd.microsoft.icon")
            if name == "html.ico":
                return web.Response(body=ico, content_type="text/html")
            return web.Response(body=ico)

        app = web.Application()
        app.router.add_get("/{name}", handler)
        runner = web.AppRunner(app)
        await runner.setup()
        try:
            await web.TCPSite(runner, "127.0.0.1", 0).start()
            base = f"http://127.0.0.1:{runner.addresses[0][1]}"
            validator = lambda u: u if u and u.startswith(base + "/") else None
            async with ClientSession() as session:
                logo = CoverImage(session, validator=validator, types=TYPES | ICO_TYPES)
                for name in ("missing.ico", "declared.ico"):
                    logo.update(f"{base}/{name}")
                    self.assertEqual(await logo.fetch(), (ico, "image/x-icon"))
                for name in ("error.ico", "html.ico", "missing.png"):
                    logo.update(f"{base}/{name}")
                    self.assertIsNone(await logo.fetch())
                album = CoverImage(session, validator=validator)
                album.update(f"{base}/missing.ico")
                self.assertIsNone(await album.fetch())
        finally:
            await runner.cleanup()

    def test_allowed_urls(self):
        self.assertEqual(safe_image_url(ART), ART)
        for url in ("http://img.talparad.io/x", "https://img.talparad.io.evil.org/x",
                    "https://img.talparad.io@localhost/x", "https://img.talparad.io:123/x",
                    "https://localhost/a", "file:///etc/passwd"):
            self.assertIsNone(safe_image_url(url))

    async def test_download_cache_stale_and_bounds(self):
        calls = []
        entered = asyncio.Event()
        release = asyncio.Event()
        async def handler(request):
            calls.append(request.path)
            if request.path == "/wait":
                entered.set()
                await release.wait()
            if request.path == "/big":
                return web.Response(body=b"x"*(MAX_IMAGE_BYTES+1),content_type="image/jpeg")
            if request.path == "/bad":
                return web.Response(text="not image")
            if request.path == "/redirect":
                return web.Response(status=302,headers={"Location":"https://evil.example/x"})
            return web.Response(body=b"fake image data",content_type="image/png")
        app=web.Application()
        app.router.add_get("/{name}",handler)
        runner=web.AppRunner(app)
        await runner.setup()
        try:
            site=web.TCPSite(runner,"127.0.0.1",0)
            await site.start()
            base=f"http://127.0.0.1:{runner.addresses[0][1]}"
            with patch("nl_radio_client_test.cover_image.safe_image_url",side_effect=lambda u:u if u and u.startswith(base+"/") else None):
                async with ClientSession() as session:
                    cover=CoverImage(session)
                    self.assertTrue(cover.update(base+"/ok"))
                    self.assertEqual(await cover.fetch(),(b"fake image data","image/png"))
                    self.assertFalse(cover.update(base+"/ok"))
                    self.assertEqual(await cover.fetch(),(b"fake image data","image/png"))
                    self.assertEqual(calls,["/ok"])
                    self.assertTrue(cover.update(base+"/ok", "track-two"))
                    self.assertIsNone(cover.cached)
                    self.assertEqual(await cover.fetch(),(b"fake image data","image/png"))
                    self.assertEqual(calls,["/ok","/ok"])
                    cover.update(base+"/wait")
                    task=asyncio.create_task(cover.fetch())
                    await entered.wait()
                    cover.update(base+"/next")
                    cover.update(base+"/wait", "different-track")
                    release.set()
                    self.assertIsNone(await task)
                    self.assertEqual(await cover.fetch(),(b"fake image data","image/png"))
                    for path in ("/bad","/big","/redirect"):
                        cover.update(base+path)
                        self.assertIsNone(await cover.fetch())
                    cover.update(None)
                    self.assertIsNone(await cover.fetch())
        finally:
            await runner.cleanup()

    async def test_regional_streams_have_no_fake_metadata(self):
        regional=tuple(s for s in STATIONS if s.provider=="stream_only")
        self.assertEqual(len(regional),13)
        rows=await api.RadioClient(None,regional).fetch()
        self.assertEqual(set(rows),{s.id for s in regional})
        self.assertTrue(all(not r.is_current(NOW) for r in rows.values()))

    def test_100nl_channel_artwork(self):
        stations = [s for s in STATIONS if s.brand == "100nl"]
        logos = [station_logo(s) for s in stations]
        self.assertEqual(len(stations), 5)
        self.assertEqual(len(set(logos)), 5)
        for logo in logos:
            self.assertTrue(logo.startswith("https://api.mediahuisradio.nl/media/"))
            self.assertIn("1200x1200", logo)
            self.assertEqual(safe_logo_url(logo), logo)
            self.assertIsNone(safe_image_url(logo))  # station art is not album art

    def test_mediahuis_channel_artwork(self):
        stations = [s for s in STATIONS if s.brand in ("veronica", "100nl", "slam", "sublime")]
        logos = [station_logo(s) for s in stations]
        self.assertEqual(len(stations), 25)
        self.assertEqual(len(set(logos)), 25)
        for logo in logos:
            self.assertTrue(logo.startswith("https://api.mediahuisradio.nl/media/"))
            self.assertEqual(safe_logo_url(logo), logo)
            self.assertIsNone(safe_image_url(logo))

    def test_logo_coverage(self):
        self.assertTrue(all(station_logo(s) for s in STATIONS))
        for station in STATIONS:
            logo=station_logo(station)
            if logo.startswith("https:"):
                self.assertEqual(safe_logo_url(logo),logo)
        self.assertIsNone(safe_logo_url("https://s.regiogroei.cloud.evil.example/logo.png"))
        self.assertIsNone(safe_logo_url("https://s.regiogroei.cloud@evil.example/logo.png"))
        self.assertIsNone(safe_logo_url("https://s.regiogroei.cloud:8080/a"))

"""Artwork downloads do not trust arbitrary URLs or stale track responses."""
import asyncio
import unittest
from unittest.mock import patch
from aiohttp import web, ClientSession
from test_api import STATIONS, NOW, api
from nl_radio_client_test.cover_image import CoverImage, safe_image_url, MAX_IMAGE_BYTES
from nl_radio_client_test.station_logos import station_logo, safe_logo_url

ART = "https://img.talparad.io/tracks/USAT22600009.jpg"


class TestImage(unittest.IsolatedAsyncioTestCase):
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
                    cover.update(base+"/wait")
                    task=asyncio.create_task(cover.fetch())
                    await entered.wait()
                    cover.update(base+"/next")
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

    def test_logo_coverage(self):
        self.assertTrue(all(station_logo(s) for s in STATIONS))
        for station in STATIONS:
            logo=station_logo(station)
            if logo.startswith("https:"):
                self.assertEqual(safe_logo_url(logo),logo)
        self.assertIsNone(safe_logo_url("https://s.regiogroei.cloud.evil.example/logo.png"))
        self.assertIsNone(safe_logo_url("https://s.regiogroei.cloud@evil.example/logo.png"))
        self.assertIsNone(safe_logo_url("https://s.regiogroei.cloud:8080/a"))

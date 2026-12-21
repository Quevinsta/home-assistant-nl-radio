import asyncio
from dataclasses import replace
from datetime import timedelta
import unittest
from unittest.mock import patch
from aiohttp import web, ClientSession
from unittest.mock import AsyncMock

from test_api import NOW, api, STATIONS
from test_commercial import xml
from nl_radio_client_test import artwork as a, commercial
from nl_radio_client_test.history import PlaylistHistory

STATION = next(s for s in STATIONS if s.key == "RADIO538")
CODE = "USAT22600009"
TRACK = api.Track("Bruno Mars", "Dance With Me", NOW, 240, None, CODE)
GROUP = "12345678-1234-1234-1234-123456789abc"
URL = a.TALPA_ART + CODE + ".jpg"


def payload():
    return {"recordings": [{"title": TRACK.title, "score": 100,
            "artist-credit": [{"name": TRACK.artist}], "isrcs": [CODE],
            "releases": [{"release-group": {"id": GROUP, "primary-type": "Album"}}]}]}


class Parse(unittest.TestCase):
    def test_isrc(self):
        for value in (None, "ABC", "../path", "USAT2260000?", "USAT226000099"):
            self.assertIsNone(a.isrc(value))
        self.assertEqual(a.isrc(CODE.lower()), CODE)
        data = xml("RADIO538").replace(b"</nowplaying-info>", f'<property name="track_id">{CODE} </property></nowplaying-info>'.encode())
        self.assertEqual(commercial.parse_triton(data, "RADIO538", NOW).recording_id, CODE)

    def test_exact_matching(self):
        self.assertEqual(a.release_groups(payload(), TRACK), [GROUP])
        self.assertEqual(a.release_groups(payload(), replace(TRACK, recording_id=None)), [GROUP])
        for track in (replace(TRACK, artist="Other Artist"), replace(TRACK, title="Other Title"),
                      replace(TRACK, recording_id="GBCCS1000219")):
            self.assertEqual(a.release_groups(payload(), track), [])
        p = payload()
        p["recordings"][0]["score"] = 95
        self.assertEqual(a.release_groups(p, replace(TRACK, recording_id=None)), [])

    def test_compilation_and_unrelated_release_artist(self):
        for release in (
            {"release-group": {"id": GROUP, "primary-type": "Album", "secondary-types": ["Compilation"]}},
            {"release-group": {"id": GROUP, "primary-type": "Album"}, "artist-credit": [{"name": "Other Artist"}]},
        ):
            p = payload()
            p["recordings"][0]["releases"] = [release]
            self.assertEqual(a.release_groups(p, TRACK), [])

    def test_artwork_identity(self):
        t = replace(TRACK, artwork=URL)
        self.assertEqual(t.artwork_key, replace(t, observed_at=NOW).artwork_key)
        self.assertNotEqual(t.artwork_key, replace(t, artist="Other artist").artwork_key)
        self.assertNotEqual(t.artwork_key, replace(t, title="Other song").artwork_key)
        self.assertNotEqual(t.artwork_key, replace(t, artwork=URL+"?new=1").artwork_key)
        self.assertIsNone(replace(t, artwork=None).artwork_key)

    def test_history_upgrade(self):
        h = PlaylistHistory([STATION.id])
        self.assertTrue(h.update({STATION.id: TRACK}, NOW))
        self.assertTrue(h.update({STATION.id: replace(TRACK, artwork=URL)}, NOW))
        self.assertEqual(len(h.rows(STATION.id)), 1)
        self.assertEqual(h.rows(STATION.id)[0]["album_art"], URL)
        self.assertFalse(h.update({STATION.id: replace(TRACK, artwork=URL)}, NOW))

    def test_logo_coverage(self):
        self.assertIn(STATION.key, a.STATION_LOGOS)
        self.assertTrue(all(v.startswith(("https://ctfimages.talparad.io/", "https://images.ctfassets.net/")) for v in a.STATION_LOGOS.values()))


class Background(unittest.IsolatedAsyncioTestCase):
    async def test_native_first_cache_and_no_old_art(self):
        resolver = a.ArtworkResolver(object())
        resolver.lookup = AsyncMock(return_value=URL)
        tracks = {STATION.id: TRACK}
        self.assertIsNone(resolver.enrich(tracks, [STATION], asyncio.create_task, NOW)[STATION.id].artwork)
        await resolver.worker
        self.assertEqual(resolver.enrich(tracks, [STATION], asyncio.create_task, NOW)[STATION.id].artwork, URL)
        self.assertEqual(resolver.lookup.await_count, 1)
        native = replace(TRACK, artwork="https://example.org/native.jpg")
        self.assertEqual(resolver.enrich({STATION.id: native}, [STATION], asyncio.create_task, NOW)[STATION.id], native)
        new = replace(TRACK, title="Another song", recording_id=None)
        self.assertIsNone(resolver.enrich({STATION.id: new}, [STATION], asyncio.create_task, NOW)[STATION.id].artwork)
        await resolver.close()

    async def test_mediahuis_incorrect_cover_is_never_used(self):
        station = next(s for s in STATIONS if s.key == "veronica")
        wrong = "https://cdn-metadata.mediahuisradio.nl/metadata/covers/bd3e5c70-925e-467d-8556-d1eb15e7431f.jpg"
        track = api.Track("America", "A Horse With No Name", NOW, 250, wrong)
        correct = "https://archive.org/download/example/america.jpg"
        resolver = a.ArtworkResolver(object())
        resolver.lookup = AsyncMock(return_value=correct)
        self.assertIsNone(resolver.enrich({station.id: track}, [station], asyncio.create_task, NOW)[station.id].artwork)
        await resolver.worker
        self.assertEqual(resolver.enrich({station.id: track}, [station], asyncio.create_task, NOW)[station.id].artwork, correct)
        resolver.lookup.assert_awaited_once()
        other = replace(track, artist="CYRIL", title="Another song")
        # A known incorrect association does not blacklist the correct artist.
        self.assertEqual(resolver.enrich({station.id: other}, [station], asyncio.create_task, NOW)[station.id].artwork, wrong)
        self.assertTrue(a.known_bad_mediahuis_cover("AMERICA", track.title, wrong+"?v=1"))
        # Old saved metadata is preserved, but its confirmed incorrect image is not.
        h = PlaylistHistory([station.id], {station.id: [{"artist": track.artist, "title": track.title,
            "started_at": NOW.isoformat(), "duration": 250, "album_art": wrong}]})
        self.assertEqual(h.rows(station.id)[0]["title"], track.title)
        self.assertIsNone(h.rows(station.id)[0]["album_art"])
        h = PlaylistHistory([station.id], {station.id: [{"artist": other.artist, "title": other.title,
            "started_at": NOW.isoformat(), "duration": 250, "album_art": wrong}]})
        self.assertEqual(h.rows(station.id)[0]["album_art"], wrong)
        await resolver.close()

    async def test_mediahuis_native_art_immediate_for_all_brands(self):
        stations = [s for s in STATIONS if s.provider == "mediahuis"]
        resolver = a.ArtworkResolver(object())
        resolver.lookup = AsyncMock(return_value=None)
        tracks = {s.id: api.Track("Artist", "Song", NOW, 240,
            f"https://cdn-metadata.mediahuisradio.nl/metadata/covers/{i}.jpg")
            for i, s in enumerate(stations)}
        self.assertEqual(len(stations), 25)
        self.assertEqual(resolver.enrich(tracks, stations, asyncio.create_task, NOW), tracks)
        self.assertIsNone(resolver.worker)
        resolver.lookup.assert_not_awaited()

    async def test_mediahuis_same_artist_album_reuse_and_conflict(self):
        s1, s2 = [s for s in STATIONS if s.provider == "mediahuis"][:2]
        native = "https://cdn-metadata.mediahuisradio.nl/metadata/covers/shared.jpg"
        first = api.Track("Artist One", "Song One", NOW, 240, native)
        second = replace(first, artist="ARTIST ONE", title="Song Two")
        resolver = a.ArtworkResolver(object())
        resolver.lookup = AsyncMock(return_value=None)
        tracks = {s1.id: first, s2.id: second}
        self.assertEqual(resolver.enrich(tracks, [s1, s2], asyncio.create_task, NOW), tracks)
        self.assertIsNone(resolver.worker)
        # A different artist on the exact same opaque image is suspicious,
        # even if the broadcaster uses a different query string.
        second = replace(second, artist="Artist Two", artwork=native+"?v=2")
        tracks[s2.id] = second
        result = resolver.enrich(tracks, [s2, s1], asyncio.create_task, NOW)
        self.assertTrue(all(t.artwork is None for t in result.values()))
        await resolver.worker
        self.assertIsNone(resolver.enrich(tracks, [s1, s2], asyncio.create_task, NOW)[s2.id].artwork)
        self.assertEqual(resolver.lookup.await_count, 2)
        # A replacement native cover is available immediately, even after a
        # cached negative result for the same recording.
        fixed = replace(second, artwork=native.replace("shared", "fixed"))
        self.assertEqual(resolver.enrich({s2.id: fixed}, [s2], asyncio.create_task, NOW)[s2.id], fixed)
        await resolver.close()

    async def test_mediahuis_missing_rejected_cover_and_external_failure(self):
        station = next(s for s in STATIONS if s.key == "veronica")
        native = "https://cdn-metadata.mediahuisradio.nl/metadata/covers/available.jpg"
        track = api.Track("Artist", "Song", NOW, 240, native)
        resolver = a.ArtworkResolver(object())
        resolver.lookup = AsyncMock(side_effect=ValueError("MusicBrainz unavailable"))
        resolver.reject_image(native)
        self.assertIsNone(resolver.enrich({station.id: track}, [station], asyncio.create_task, NOW)[station.id].artwork)
        await resolver.worker
        replacement = replace(track, artwork=native.replace("available", "replacement"))
        self.assertEqual(resolver.enrich({station.id: replacement}, [station], asyncio.create_task, NOW)[station.id], replacement)
        missing = replace(track, title="Another song", artwork=None)
        self.assertIsNone(resolver.enrich({station.id: missing}, [station], asyncio.create_task, NOW)[station.id].artwork)
        await resolver.worker
        await resolver.close()

    async def test_rejected_native_gets_fallback(self):
        resolver = a.ArtworkResolver(object())
        native = replace(TRACK, artwork="https://img.talparad.io/native.jpg")
        resolver.reject_image(native.artwork)
        resolver.lookup = AsyncMock(return_value=URL)
        tracks = {STATION.id: native}
        self.assertIsNone(resolver.enrich(tracks, [STATION], asyncio.create_task, NOW)[STATION.id].artwork)
        await resolver.worker
        self.assertEqual(resolver.enrich(tracks, [STATION], asyncio.create_task, NOW)[STATION.id].artwork, URL)
        await resolver.close()

    async def test_talpa_first(self):
        resolver = a.ArtworkResolver(object())
        resolver.image_exists = AsyncMock(return_value=True)
        self.assertEqual(await resolver.lookup(a.key_for(STATION, TRACK), TRACK), URL)
        resolver.image_exists.assert_awaited_once_with(URL)

    async def test_negative_cache_and_stale(self):
        resolver = a.ArtworkResolver(object())
        resolver.lookup = AsyncMock(return_value=None)
        tracks = {STATION.id: TRACK}
        resolver.enrich(tracks, [STATION], asyncio.create_task, NOW + timedelta(hours=1))
        self.assertIsNone(resolver.worker)
        resolver.enrich(tracks, [STATION], asyncio.create_task, NOW)
        await resolver.worker
        resolver.enrich(tracks, [STATION], asyncio.create_task, NOW)
        self.assertEqual(resolver.lookup.await_count, 1)
        await resolver.close()

    async def test_external_fallback_http(self):
        requests = []
        async def handler(request):
            requests.append(request.path)
            if request.path.startswith("/talpa/"):
                return web.Response(status=404)
            if request.path == "/mb":
                self.assertEqual(request.query["query"], "isrc:" + CODE)
                self.assertIn("NLRadio", request.headers["User-Agent"])
                return web.json_response(payload())
            return web.Response(status=307, headers={"Location": "https://archive.org/download/example/cover.jpg"})
        app = web.Application()
        app.router.add_route("*", "/{tail:.*}", handler)
        runner = web.AppRunner(app)
        await runner.setup()
        try:
            site = web.TCPSite(runner, "127.0.0.1", 0)
            await site.start()
            base = f"http://127.0.0.1:{runner.addresses[0][1]}"
            with patch.object(a, "TALPA_ART", base+"/talpa/"), patch.object(a, "MB", base+"/mb"), patch.object(a, "CAA", base+"/caa/"), patch.object(a, "_mb_next", 0):
                async with ClientSession() as session:
                    resolver = a.ArtworkResolver(session)
                    value = await resolver.lookup(a.key_for(STATION, TRACK), TRACK)
                    self.assertEqual(value, "https://archive.org/download/example/cover.jpg")
                    self.assertEqual(requests, ["/talpa/"+CODE+".jpg", "/mb", "/caa/"+GROUP+"/front-250"])
        finally:
            await runner.cleanup()

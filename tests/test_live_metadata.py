"""Offline regression tests for the fast MA bridge and cover delivery."""
import asyncio
from dataclasses import replace
from datetime import timedelta
import unittest

from test_api import STATIONS, NOW, api
from nl_radio_client_test.listening import ListeningMeter, PlayerObservation
from nl_radio_client_test.live_metadata import merge_live_tracks, player_image, player_image_identity
from nl_radio_client_test.cover_image import player_cover, MAX_IMAGE_BYTES
from nl_radio_client_test.artwork import ArtworkResolver

ENTITY = "media_player.test"
PIC = "/api/media_player_proxy/media_player.test?token=test&cache=1"
PIC2 = "/api/media_player_proxy/media_player.test?token=test&cache=2"
COVER = "https://cdn-images.dzcdn.net/images/cover/" + "a" * 32 + "/250x250-000000-80-0-0.jpg"


def observation(station, title="New song", picture=PIC, entity=ENTITY, state="playing"):
    return PlayerObservation(entity, state, {
        "media_content_id": "builtin://radio/" + station.stream_url,
        "media_content_type": "music", "media_album_name": station.name,
        "media_artist": "Example artist", "media_title": title,
        "entity_picture": picture,
    }, "music_assistant")


class FastMetadata(unittest.TestCase):
    def test_all_catalogue_stations_bridge_active_player(self):
        for station in STATIONS:
            with self.subTest(station=station.id):
                meter = ListeningMeter([station])
                meter.reconcile([observation(station)], 100, NOW)
                effective = merge_live_tracks({}, meter, NOW)
                self.assertEqual(effective[station.id].title, "New song")
                self.assertTrue(effective[station.id].live)
                self.assertEqual(effective[station.id].player_image, (ENTITY, player_image(ENTITY, PIC)))
                row = meter.active_radio(effective, NOW)[ENTITY]
                self.assertEqual(row["title"], "New song")
                meter.reconcile([observation(station, state="paused")], 101, NOW)
                self.assertEqual(merge_live_tracks({}, meter, NOW), {})

    def test_stale_cover_is_not_reused_for_new_track(self):
        station = STATIONS[0]
        meter = ListeningMeter([station])
        meter.reconcile([observation(station)], 100, NOW)
        meter.reconcile([observation(station, "Next song")], 110, NOW+timedelta(seconds=10))
        effective = merge_live_tracks({}, meter, NOW+timedelta(seconds=10))[station.id]
        self.assertEqual(effective.title, "Next song")
        self.assertIsNone(effective.player_image)
        meter.reconcile([observation(station, "Next song", PIC2)], 111, NOW+timedelta(seconds=11))
        new = merge_live_tracks({}, meter, NOW+timedelta(seconds=11))[station.id]
        self.assertEqual(new.player_image, (ENTITY, player_image(ENTITY, PIC2)))
        self.assertNotEqual(new.artwork_key, effective.artwork_key)

    def test_break_newer_provider_and_expiry_win(self):
        station = STATIONS[0]
        meter = ListeningMeter([station])
        meter.reconcile([observation(station)], 100, NOW)
        previous = api.Track("Old artist", "Old song", NOW-timedelta(seconds=30), 180, None)
        self.assertEqual(merge_live_tracks({station.id:previous}, meter, NOW)[station.id].title,"New song")
        newer = replace(previous, started_at=NOW+timedelta(seconds=15))
        self.assertEqual(merge_live_tracks({station.id:newer}, meter, NOW+timedelta(seconds=20))[station.id],newer)
        news = api.Track(None, None, NOW, 120, None, broadcast_kind="news")
        self.assertEqual(merge_live_tracks({station.id:news}, meter, NOW)[station.id],news)
        meter.reconcile([observation(station)], 200, NOW+timedelta(seconds=100))
        self.assertEqual(merge_live_tracks({}, meter, NOW+timedelta(seconds=100)),{})

    def test_proxy_guard_and_native_bytes(self):
        self.assertEqual(player_image_identity(ENTITY, {"entity_picture_local":PIC, "entity_picture":"http://music-assistant.local/cover.png"}), player_image(ENTITY,PIC))
        self.assertEqual(player_image(ENTITY,PIC), player_image(ENTITY,PIC.replace("token=test","token=updated")))
        self.assertNotEqual(player_image(ENTITY,PIC), player_image(ENTITY,PIC2))
        for value in ("https://evil.example/x", "//evil.example/x", "/api/media_player_proxy/media_player.other?token=x", PIC+"#x"):
            self.assertIsNone(player_image(ENTITY,value))
        self.assertIsNone(player_cover((b"<html>", "image/png")))
        self.assertIsNone(player_cover((b"x"*(MAX_IMAGE_BYTES+1), "image/png")))
        png = b"\x89PNG\r\n\x1a\n" + b"test"
        self.assertEqual(player_cover((png,"image/png")),(png,"image/png"))

    def test_remote_ma_image_uses_local_proxy_and_keeps_stable_key(self):
        for station in STATIONS:
            with self.subTest(station=station.id):
                meter = ListeningMeter([station])
                obs = observation(station, picture="http://music-assistant.local/cover.png")
                obs = replace(obs, attrs={**obs.attrs, "entity_picture_local":PIC})
                meter.reconcile([obs],100,NOW)
                track = merge_live_tracks({},meter,NOW)[station.id]
                self.assertIsNotNone(track.artwork_key)
                rotated = replace(obs, attrs={**obs.attrs,"entity_picture_local":PIC.replace("token=test","token=rotated")})
                self.assertFalse(meter.reconcile([rotated],101,NOW+timedelta(seconds=1)))
                provider = api.Track("Example artist","New song",NOW,180,COVER)
                merged = merge_live_tracks({station.id:provider},meter,NOW+timedelta(seconds=1))[station.id]
                self.assertEqual(track.artwork_key, merged.artwork_key)
                changed = replace(rotated,attrs={**rotated.attrs,"media_title":"Other song"})
                meter.reconcile([changed],102,NOW+timedelta(seconds=2))
                self.assertIsNone(merge_live_tracks({},meter,NOW+timedelta(seconds=2))[station.id].player_image)

    def test_conflicting_independent_players_do_not_override_station(self):
        station=STATIONS[0];meter=ListeningMeter([station])
        meter.reconcile([observation(station),observation(station,"Different",None,"media_player.other")],100,NOW)
        self.assertEqual(merge_live_tracks({},meter,NOW),{})


class FastArtwork(unittest.IsolatedAsyncioTestCase):
    async def test_result_notification_and_ma_first_fallback(self):
        station=STATIONS[0];events=[]
        resolver=ArtworkResolver(object(),on_result=lambda: events.append("ready"))
        calls=[]
        async def lookup(key,track):
            calls.append(key)
            return COVER
        resolver.lookup=lookup
        track=api.Track("Artist","Track",NOW,180,None,player_image=(ENTITY,PIC))
        tracks={station.id:track}
        self.assertEqual(resolver.enrich(tracks,[station],asyncio.create_task,NOW)[station.id],track)
        self.assertIsNone(resolver.worker)
        resolver.reject_player_image(track.player_image)
        pending=resolver.enrich(tracks,[station],asyncio.create_task,NOW)[station.id]
        self.assertIsNone(pending.player_image)
        await resolver.worker
        self.assertEqual(len(calls),1)
        self.assertEqual(events,["ready","ready"])
        # The coordinator's callback can immediately apply this cached result.
        self.assertEqual(resolver.enrich(tracks,[station],asyncio.create_task,NOW)[station.id].artwork,COVER)

import unittest
from dataclasses import replace

from test_api import STATIONS
from nl_radio_client_test.stream_urls import playback_url, SONOS_RADIO_PREFIX
from nl_radio_client_test.listening import stream_identity, StationMatcher, PlayerObservation


class SonosPlaybackTest(unittest.TestCase):
    def setUp(self):
        self.stations = {s.id: s for s in STATIONS}

    def test_native_sonos_extensionless_mp3(self):
        for key in ("slam_slam", "100nl_100pnl", "sublime_web21", "veronica_dab01",
                    "npo_radio2", "regional_rijnmond", "npo_sterrennl",
                    "regional_drechtstad", "regional_1achterhoek", "regional_tukker", "regional_radionl"):
            with self.subTest(key=key):
                station = self.stations[key]
                url = playback_url(station, "sonos")
                self.assertEqual(url, SONOS_RADIO_PREFIX + station.stream_url)
                self.assertEqual(stream_identity(url), stream_identity(station.stream_url))
                matcher = StationMatcher([station])
                self.assertEqual(matcher.match(PlayerObservation(
                    "media_player.test", "playing", {"media_content_id": url}, "sonos")), key)

    def test_other_players_and_already_working_urls_unchanged(self):
        for station in STATIONS:
            for platform in ("music_assistant", "cast", "mass", None):
                self.assertEqual(playback_url(station, platform), station.stream_url)
        for key in ("joe", "qmusic", "radio_538", "sublime_sublime", "regional_flevoland"):
            station = self.stations[key]
            self.assertEqual(playback_url(station, "sonos"), station.stream_url)

    def test_custom_streams_unchanged(self):
        station = replace(self.stations["slam_slam"], id="custom_test", provider="custom")
        for url in ("https://example.org/live", "https://example.org/live.aac",
                    "https://example.org/live.m3u8", "https://example.org/live-mp3"):
            custom = replace(station, stream_url=url)
            self.assertEqual(playback_url(custom, "sonos"), url)

    def test_sonos_uri_variants(self):
        identity = stream_identity("https://example.org/live?key=1")
        for variant in ("https://example.org/live?key=1", "http://example.org/live?key=1",
                        "example.org/live?key=1"):
            self.assertEqual(stream_identity(SONOS_RADIO_PREFIX + variant), identity)
        self.assertIsNone(stream_identity(SONOS_RADIO_PREFIX + "file:///etc/passwd"))
        self.assertIsNone(stream_identity(SONOS_RADIO_PREFIX + "https://user@example.org/live"))

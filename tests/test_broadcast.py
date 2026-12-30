"""Non-music metadata is explicit, bounded and never treated as a music track."""
import unittest
from datetime import timedelta

from test_api import NOW, STATIONS, api, payload, VERONICA
from test_commercial import xml, qpayload
from nl_radio_client_test.commercial import parse_triton, parse_qmusic
from nl_radio_client_test.npo import parse_npo
from nl_radio_client_test.regional import parse_icy
from nl_radio_client_test.artwork import ArtworkResolver
from nl_radio_client_test.history import PlaylistHistory
from nl_radio_client_test.listening import ListeningMeter, PlayerObservation


class BroadcastTests(unittest.TestCase):
    def assert_event(self, track, kind):
        self.assertEqual(track.current_broadcast(NOW), kind)
        self.assertIsNone(track.artist)
        self.assertIsNone(track.title)
        self.assertIsNone(track.artwork)
        self.assertFalse(track.is_current(NOW))
        self.assertIsNone(track.current_broadcast(NOW + timedelta(hours=1)))

    def test_regional_exact_labels(self):
        for label, kind in (("Nieuws", "news"), ("Radio Noord - Reclame", "advertising"),
                            ("JINGLE", "jingle"), ("NOS Journaal", "news")):
            self.assert_event(parse_icy(f"StreamTitle='{label}';".encode(), NOW), kind)
        self.assertTrue(parse_icy(b"StreamTitle='Artist - News';", NOW).is_current(NOW))
        self.assertIsNone(parse_icy(b"StreamTitle='Radio Noord - Nu live';", NOW).current_broadcast(NOW))
        self.assertIsNone(parse_icy(b"StreamTitle='Nieuws';", NOW).current_broadcast(NOW + timedelta(seconds=96)))

    def test_triton_events_and_normal_song(self):
        for event, kind in (("news", "news"), ("ad", "advertising"), ("jingle", "jingle")):
            self.assert_event(parse_triton(xml("R").replace(b'type="track"', f'type="{event}"'.encode()), "R", NOW), kind)
        song = parse_triton(xml("R").replace(b"Title & More", b"News"), "R", NOW)
        self.assertTrue(song.is_current(NOW))
        self.assertIsNone(song.current_broadcast(NOW))
        missing_duration = xml("R").replace(b'type="track"', b'type="ad"').replace(b'<property name="cue_time_duration">213000</property>', b'')
        self.assertIsNone(parse_triton(missing_duration, "R", NOW).current_broadcast(NOW))

    def test_npo_and_dpg_exact_labels(self):
        row = {"title":"Nieuws", "startdatetime":NOW.isoformat(), "enddatetime":(NOW+timedelta(minutes=1)).isoformat()}
        self.assert_event(parse_npo({"data":[row]}, NOW), "news")
        self.assertTrue(parse_npo({"data":[{**row, "artist":"Real Artist"}]}, NOW).is_current(NOW))
        q = qpayload(); q["played_tracks"][0].update(type="advertisement")
        self.assert_event(parse_qmusic(q, NOW), "advertising")

    def test_mediahuis_exact_label(self):
        p = payload()
        p["dab01"].update(artist=None, title="Jingle")
        self.assert_event(api.parse_payload(p, VERONICA)["veronica_dab01"], "jingle")
        p["dab01"].update(artist="Real Artist")
        self.assertTrue(api.parse_payload(p, VERONICA)["veronica_dab01"].is_current(NOW))

    def test_explicit_break_beats_future_track_and_expires(self):
        event = api.Track(None, None, NOW, 20, None, broadcast_kind="news")
        future = api.Track("Band", "Song", NOW+timedelta(seconds=10), 200, None)
        self.assertIs(api.latest_timed([event, future], NOW), event)
        self.assertIs(api.latest_timed([event, future], NOW+timedelta(seconds=10)), future)
        self.assertIsNone(event.current_broadcast(NOW+timedelta(seconds=20)))
        self.assertIsNone(event.current_broadcast(NOW-timedelta(seconds=1)))

    def test_no_history_or_artwork_and_active_player_status(self):
        station = next(s for s in STATIONS if s.id == "veronica_dab01")
        event = api.Track(None, None, NOW, 20, None, broadcast_kind="advertising")
        tracks = {station.id:event}
        history = PlaylistHistory([station.id])
        self.assertFalse(history.update(tracks, NOW))
        self.assertEqual(history.rows(station.id), [])
        resolver = ArtworkResolver(object())
        def unexpected(_):
            self.fail("Non-music event scheduled artwork lookup")
        self.assertEqual(resolver.enrich(tracks, [station], unexpected, NOW), tracks)
        self.assertFalse(resolver.pending)
        meter = ListeningMeter([station])
        player = PlayerObservation("media_player.test", "playing", {"media_content_id":station.stream_url}, "sonos")
        meter.reconcile([player], 100)
        row = meter.active_radio(tracks, NOW)["media_player.test"]
        self.assertEqual(row["broadcast_kind"], "advertising")
        self.assertIsNone(row["title"])
        self.assertEqual(row["metadata_status"], "online")
        self.assertIsNone(meter.active_radio(tracks, NOW+timedelta(seconds=20))["media_player.test"]["broadcast_kind"])
        self.assertEqual(meter.active_radio(tracks, NOW, False)["media_player.test"]["metadata_status"], "offline")

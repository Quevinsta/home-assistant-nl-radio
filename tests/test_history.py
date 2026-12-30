"""Offline regression tests for bounded recent track history."""
import unittest
from datetime import timedelta

from test_api import api, NOW
from nl_radio_client_test.history import PlaylistHistory, HISTORY_LIMIT

def track(start=NOW, title="Example", artist="Artist", duration=240):
    return api.Track(artist, title, start, duration, "https://cdn.example/a.png")

class HistoryTests(unittest.TestCase):
    def setUp(self):
        self.history = PlaylistHistory(["a", "b"])

    def test_isolation_and_fields(self):
        self.assertTrue(self.history.update({"a":track(), "b":track(title="Other"), "fake":track()}, NOW))
        self.assertEqual(self.history.rows("a")[0]["title"], "Example")
        self.assertEqual(self.history.rows("b")[0]["title"], "Other")
        self.assertEqual(self.history.rows("fake"), [])
        self.assertEqual(self.history.rows("a")[0]["started_at"], NOW.isoformat())
        self.assertEqual(self.history.rows("a")[0]["duration"], 240)
        self.assertEqual(self.history.rows("a")[0]["album_art"], "https://cdn.example/a.png")

    def test_duplicate_late_and_jitter(self):
        self.history.update({"a":track()}, NOW)
        for t in (track(), track(NOW-timedelta(seconds=1)), track(NOW+timedelta(seconds=1))):
            self.assertFalse(self.history.update({"a":t}, NOW+timedelta(seconds=5)))
        self.assertEqual(len(self.history.rows("a")), 1)

    def test_same_song_new_play(self):
        self.history.update({"a":track()}, NOW)
        later = NOW+timedelta(minutes=10)
        self.assertTrue(self.history.update({"a":track(later)}, later))
        self.assertEqual(len(self.history.rows("a")), 2)

    def test_invalid_future_stale_and_missing(self):
        for t in (track(NOW-timedelta(hours=1)), track(NOW+timedelta(seconds=10)),
                  track(artist=None), track(duration=None), track(title=None)):
            self.assertFalse(self.history.update({"a":t}, NOW))
        self.assertFalse(self.history.update({}, NOW))
        self.assertEqual(self.history.rows("a"), [])

    def test_bound_and_order(self):
        for i in range(HISTORY_LIMIT+3):
            start=NOW+timedelta(minutes=5*i)
            self.history.update({"a":track(start,title=str(i))},start)
        rows=self.history.rows("a")
        self.assertEqual(len(rows), HISTORY_LIMIT)
        self.assertEqual(rows[0]["title"],str(HISTORY_LIMIT+2))
        self.assertEqual(rows[-1]["title"],"3")

    def test_storage_roundtrip(self):
        self.history.update({"a":track()},NOW)
        restored=PlaylistHistory(["a","b"],self.history.snapshot())
        self.assertEqual(restored.snapshot(),self.history.snapshot())
        self.assertFalse(restored.update({"a":track()}, NOW))

    def test_existing_538_and_joy_history_is_normalized_without_duplicates(self):
        # Simulate a stored playlist written before artist normalization existed.
        old = {"artist": "ALEX WARREN", "title": "FEVER DREAM", "started_at": NOW.isoformat(),
               "duration": 240, "album_art": "https://cdn.example/a.png"}
        restored = PlaylistHistory(["radio_538", "regional_joy", "a"],
            {station: [dict(old)] for station in ["radio_538", "regional_joy", "a"]})
        for station in ("radio_538", "regional_joy"):
            self.assertEqual(restored.rows(station)[0]["title"], "Fever Dream")
            self.assertEqual(restored.rows(station)[0]["artist"], "Alex Warren")
            self.assertFalse(restored.update({station: track(title="Fever Dream", artist="Alex Warren")}, NOW))
            self.assertEqual(len(restored.rows(station)), 1)
        self.assertEqual(restored.rows("a")[0]["title"], "FEVER DREAM")
        self.assertEqual(restored.rows("a")[0]["artist"], "ALEX WARREN")

    def test_joe_qmusic_artist_history_normalizes_without_title_changes(self):
        from test_api import STATIONS
        ids = [s.id for s in STATIONS if s.brand in {"joe", "qmusic"}]
        old = {"artist": "TAYLOR SWIFT", "title": "ALL CAPS TITLE", "started_at": NOW.isoformat(), "duration": 240, "album_art":"https://cdn.example/a.png"}
        restored = PlaylistHistory(ids, {station:[dict(old)] for station in ids})
        for station in ids:
            self.assertEqual(restored.rows(station)[0]["artist"], "Taylor Swift")
            self.assertEqual(restored.rows(station)[0]["title"], "ALL CAPS TITLE")
            self.assertFalse(restored.update({station: track(artist="Taylor Swift", title="ALL CAPS TITLE")}, NOW))

    def test_corrupt_storage(self):
        data={"a":[None,{},{"artist":"A","title":"B","started_at":"bad","duration":5}], "fake":[{}]}
        self.assertEqual(PlaylistHistory(["a"],data).snapshot(),{})
        self.assertEqual(PlaylistHistory(["a"],[{}]).snapshot(),{})


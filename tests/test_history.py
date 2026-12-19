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

    def test_existing_538_history_is_normalized_without_duplicates(self):
        old = PlaylistHistory(["radio_538", "a"])
        old.update({"radio_538": track(title="FEVER DREAM"), "a": track(title="FEVER DREAM")}, NOW)
        restored = PlaylistHistory(["radio_538", "a"], old.snapshot())
        self.assertEqual(restored.rows("radio_538")[0]["title"], "Fever Dream")
        self.assertEqual(restored.rows("a")[0]["title"], "FEVER DREAM")
        self.assertFalse(restored.update({"radio_538": track(title="Fever Dream")}, NOW))

    def test_corrupt_storage(self):
        data={"a":[None,{},{"artist":"A","title":"B","started_at":"bad","duration":5}], "fake":[{}]}
        self.assertEqual(PlaylistHistory(["a"],data).snapshot(),{})
        self.assertEqual(PlaylistHistory(["a"],[{}]).snapshot(),{})


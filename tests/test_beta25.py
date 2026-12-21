"""Own streams and calendar listening regression tests."""
import unittest
from datetime import datetime, timezone, timedelta
from test_api import STATIONS
from nl_radio_client_test.const import custom_stations, configured_stations, DEFAULT_STATIONS
from nl_radio_client_test.listening import ListeningMeter, PlayerObservation
from nl_radio_client_test.listening_periods import CalendarListening


class CustomStationsTest(unittest.TestCase):
    def test_validate_stable_ids_and_match(self):
        opt = {"custom_stations": "My Radio | https://example.org/radio.mp3"}
        (station,) = custom_stations(opt)
        self.assertEqual(station.provider, "stream_only")
        self.assertEqual(station.brand, "custom")
        self.assertEqual(station.id, custom_stations({"custom_stations": "Renamed | https://example.org/radio.mp3"})[0].id)
        self.assertEqual(configured_stations({"stations": list(DEFAULT_STATIONS)}, opt)[-1], station)
        meter = ListeningMeter([station])
        player = PlayerObservation("media_player.test", "playing", {"media_content_id": station.stream_url})
        meter.reconcile([player], 100)
        self.assertEqual(meter.snapshot(120)[station.id]["seconds"], 20)

    def test_reject_invalid_duplicate_and_credentials(self):
        for value in ("bad", "Bad | file:///etc/passwd", "Bad | https://u:p@example.org/stream",
                      "Bad | https://example.org/stream#x", "Bad | https://example.org/a b",
                      "Bad | https://example.org/stream\nBad | https://example.org/other",
                      "Bad | https://example.org/stream\nOther | http://example.org/stream",
                      f"Duplicate | {STATIONS[0].stream_url}", "Radio Veronica | https://example.org/radio",
                      "\n".join(f"Station {n} | https://example.org/{n}" for n in range(31))):
            with self.subTest(value=value), self.assertRaises(ValueError):
                custom_stations({"custom_stations": value})
        self.assertEqual(custom_stations({}), ())


class CalendarTest(unittest.TestCase):
    def test_midnight_and_restart(self):
        c = CalendarListening()
        wall = datetime(2026, 12, 21, 22, 59, 30, tzinfo=timezone.utc)
        active = {"player": ("joe", 100)}
        c.update(active, 100, wall)
        c.update(active, 160, wall + timedelta(seconds=60))
        periods = c.periods(wall + timedelta(seconds=60))
        self.assertEqual(periods["today"]["joe"], {"seconds": 30, "sessions": 0})
        self.assertEqual(periods["week"]["joe"], {"seconds": 60, "sessions": 1})
        c.update({}, 190, wall + timedelta(seconds=90))
        self.assertEqual(c.recent()[0]["seconds"], 90)
        restarted = CalendarListening(c.dump())
        self.assertEqual(restarted.periods(wall + timedelta(seconds=90))["today"]["joe"]["seconds"], 60)
        self.assertEqual(len(restarted.recent()), 1)
        self.assertNotIn("player", str(c.dump()))

    def test_dst_and_multiple_queues(self):
        c = CalendarListening()
        wall = datetime(2026, 10, 25, 0, 30, tzinfo=timezone.utc)
        active = {"a": ("joe", 0), "b": ("joe", 0)}
        c.update(active, 0, wall)
        c.update({}, 7200, wall + timedelta(hours=2))
        self.assertEqual(c.periods(wall)["today"]["joe"], {"seconds": 14400, "sessions": 2})
        self.assertEqual(len(c.recent()), 2)
        c.update({}, 7201, wall + timedelta(days=366))
        self.assertEqual(c.periods(wall + timedelta(days=366))["year"], {})

    def test_legacy_and_invalid(self):
        c = CalendarListening({"days": {"bad": {}, "2026-12-21": {"x": {"seconds": -1,"sessions":2}}},
                                "history": [{"station":"x","started":"bad","seconds":5}]})
        self.assertEqual(c.recent(), [])
        self.assertEqual(c.periods(datetime(2026,12,21,tzinfo=timezone.utc))["today"], {})

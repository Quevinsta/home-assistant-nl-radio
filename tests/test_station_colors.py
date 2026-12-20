"""Verify LED palette coverage and user-requested station colors."""
import unittest
from test_api import STATIONS
from nl_radio_client_test.station_colors import BRAND_COLORS, STATION_COLORS, station_color


class StationColorsTests(unittest.TestCase):
    def test_all_stations_covered(self):
        for station in STATIONS:
            with self.subTest(station=station.id):
                self.assertTrue(station.id in STATION_COLORS or station.brand in BRAND_COLORS)
                rgb = station_color(station)
                self.assertEqual(len(rgb), 3)
                self.assertTrue(all(type(v) is int and 0 <= v <= 255 for v in rgb))
                self.assertGreaterEqual(max(rgb), 150)

    def test_examples_and_family_inheritance(self):
        stations = {s.id: s for s in STATIONS}
        for key, rgb in (("veronica_veronica", [0, 155, 255]),
                         ("veronica_dab01", [0, 155, 255]),
                         ("100nl_100pnl", [255, 140, 0]),
                         ("100nl_web01", [255, 140, 0]),
                         ("npo_radio2", [255, 35, 35])):
            self.assertEqual(station_color(stations[key]), rgb)
        self.assertNotEqual(station_color(stations["npo_radio1"]),
                            station_color(stations["npo_radio2"]))

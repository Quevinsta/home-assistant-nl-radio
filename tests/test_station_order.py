"""Station families keep their main station first and the NPO's logical order."""
import unittest
from test_api import STATIONS
from nl_radio_client_test.const import BRAND_NAMES, MAIN_STATION_BY_BRAND, station_display_key, station_order


class StationOrderTests(unittest.TestCase):
    def test_flagship_first(self):
        for brand in BRAND_NAMES:
            if brand in ("npo", "regional", "custom"):
                continue
            with self.subTest(brand=brand):
                stations = sorted((s for s in reversed(STATIONS) if s.brand == brand), key=station_display_key)
                self.assertEqual(stations[0].id, MAIN_STATION_BY_BRAND[brand])
                self.assertEqual(station_order(stations[0]), 0)
                self.assertTrue(all(station_order(s) == 1 for s in stations[1:]))
                self.assertEqual([s.name.casefold() for s in stations[1:]],
                                 sorted(s.name.casefold() for s in stations[1:]))

    def test_npo_order(self):
        stations = sorted((s for s in reversed(STATIONS) if s.brand == "npo"), key=station_display_key)
        self.assertEqual([s.name for s in stations], ["NPO Radio 1", "NPO Radio 2", "NPO 3FM",
            "NPO Klassiek", "NPO Radio 5", "NPO FunX", "NPO Blend", "NPO Sterren NL"])

    def test_regional_alphabetical(self):
        stations = sorted((s for s in STATIONS if s.brand == "regional"), key=station_display_key)
        names = [s.name.casefold() for s in stations]
        self.assertEqual(names, sorted(names))

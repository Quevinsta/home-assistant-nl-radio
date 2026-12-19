import unittest
from test_api import STATIONS
from nl_radio_client_test.listening import ListeningMeter, stream_identity

class ListeningTest(unittest.TestCase):
    def test_exact_stream_and_two_players(self):
        station = STATIONS[0]
        meter = ListeningMeter([station])
        meter.observe("a", "playing", station.stream_url, 100)
        meter.observe("b", "playing", station.stream_url, 110)
        self.assertEqual(meter.snapshot(120)[station.id], {"seconds":30,"sessions":2})
        meter.observe("a", "paused", station.stream_url, 120)
        meter.observe("b", "playing", "https://example.com/not-radio", 130)
        self.assertEqual(meter.snapshot(200)[station.id], {"seconds":40,"sessions":2})
        meter.observe("a", "playing", station.stream_url, 200)
        self.assertEqual(meter.snapshot(210)[station.id], {"seconds":50,"sessions":3})
    def test_persistence_and_unknown_stream(self):
        station=STATIONS[0]
        m=ListeningMeter([station],{station.id:{"seconds":50,"sessions":2},"bad":{"seconds":-1,"sessions":0}})
        m.observe("p","playing",station.stream_url+"?other=1",100)
        self.assertEqual(m.snapshot(150),{station.id:{"seconds":50,"sessions":2}})
        self.assertIsNone(stream_identity("file:///etc/passwd"))
        self.assertIsNone(stream_identity("https://user@a.example/a"))

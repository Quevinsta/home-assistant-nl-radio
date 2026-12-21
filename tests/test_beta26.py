"""Regression tests for the UI-only media-player selection."""
import unittest
from test_api import STATIONS  # initializes the integration module fixture
from nl_radio_client_test.const import visible_media_players, CONF_VISIBLE_MEDIA_PLAYERS


class VisibleMediaPlayersTest(unittest.TestCase):
    def test_default_and_reset_show_all(self):
        for options in ({}, {CONF_VISIBLE_MEDIA_PLAYERS: []}):
            self.assertEqual(visible_media_players(options), [])

    def test_preserve_order_and_remove_duplicates(self):
        self.assertEqual(visible_media_players({CONF_VISIBLE_MEDIA_PLAYERS: [
            "media_player.keuken", "media_player.platenkast_2", "media_player.keuken"
        ]}), ["media_player.keuken", "media_player.platenkast_2"])

    def test_invalid_values_do_not_enter_frontend_selection(self):
        self.assertEqual(visible_media_players({CONF_VISIBLE_MEDIA_PLAYERS: [
            None, 1, "light.keuken", "media_player.", "media_player.a.b", "media_player.valid"
        ]}), ["media_player.valid"])
        self.assertEqual(visible_media_players({CONF_VISIBLE_MEDIA_PLAYERS: "media_player.valid"}), [])

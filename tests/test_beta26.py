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


class OptionalOptionsFormTest(unittest.TestCase):
    def test_clearable_fields_use_suggestions_not_defaults(self):
        # The lightweight suite lacks HA/voluptuous; guard the schema contract
        # here and exercise native serialization/submission in smoke_ha.py.
        import ast
        from pathlib import Path

        source = Path(__file__).resolve().parents[1] / "custom_components/nl_radio/config_flow.py"
        tree = ast.parse(source.read_text())
        flow = next(node for node in tree.body
                    if isinstance(node, ast.ClassDef) and node.name == "NLRadioOptionsFlow")
        for field in ("CONF_CUSTOM_STATIONS", "CONF_VISIBLE_MEDIA_PLAYERS"):
            with self.subTest(field=field):
                markers = [node for node in ast.walk(flow)
                           if isinstance(node, ast.Call)
                           and isinstance(node.func, ast.Attribute)
                           and isinstance(node.func.value, ast.Name)
                           and node.func.value.id == "vol"
                           and node.func.attr in ("Required", "Optional")
                           and node.args and isinstance(node.args[0], ast.Name)
                           and node.args[0].id == field]
                self.assertEqual(len(markers), 1)
                marker = markers[0]
                self.assertEqual(marker.func.attr, "Optional")
                kwargs = {kw.arg: kw.value for kw in marker.keywords}
                self.assertNotIn("default", kwargs)
                self.assertIsInstance(kwargs["description"], ast.Dict)
                self.assertIn("suggested_value", [key.value for key in kwargs["description"].keys])

    def test_missing_or_empty_custom_stations_with_speaker_selection(self):
        from nl_radio_client_test.const import custom_stations

        for value in ({}, {"custom_stations": ""}, {"custom_stations": "  \n  "}):
            options = {CONF_VISIBLE_MEDIA_PLAYERS: ["media_player.platenkast"], **value}
            self.assertEqual(custom_stations(options), ())
            self.assertEqual(visible_media_players(options), ["media_player.platenkast"])

"""Offline behavior checks for the optional clock/radio switching blueprint."""
from datetime import datetime
from pathlib import Path
import unittest
from test_awtrix_blueprint import InputLoader, Environment, StrictUndefined
import yaml

PATH = Path(__file__).resolve().parents[1] / "blueprints/automation/quevinsta/nl_radio_awtrix_switch.yaml"


@unittest.skipIf(Environment is None, "Install Jinja2 for blueprint rendering")
class AWTRIXSwitchTests(unittest.TestCase):
    def setUp(self):
        self.doc = yaml.load(PATH.read_text(), Loader=InputLoader)
        self.env = Environment(undefined=StrictUndefined)
        self.states = {"switch.radio": "off", "switch.clock": "on", "media_player.room": "playing", "sensor.listening": "100"}
        self.attrs = {"nl_radio_kind":"listening", "active_players":{"media_player.room":{"station_key":"joe"}}}
        self.hold = True
        self.now = datetime(2026, 12, 24, 19, 59)

    def render(self, template):
        state = self.states.get
        return self.env.from_string(template).render(
            source="sensor.listening", player_entity="media_player.room", radio_app="switch.radio",
            clock_app="switch.clock", hold=self.hold, now=lambda: self.now,
            states=lambda entity: state(entity, "unknown"),
            has_value=lambda entity: state(entity) not in (None, "unknown", "unavailable"),
            state_attr=lambda entity, key: self.attrs.get(key),
            is_state=lambda entity, value: state(entity)==value,
        ).strip()

    def actions(self):
        if any(self.render(c["value_template"]) != "True" for c in self.doc["conditions"]):
            return []
        choice = self.doc["actions"][0]
        branch = choice["choose"][0]
        value = self.render(branch["conditions"][0]["value_template"])
        selected = branch["sequence"] if value == "True" else choice["default"]
        return [r["then"][0]["action"] + ":" + r["then"][0]["target"]["entity_id"]
                for r in selected if self.render(r["if"][0]["value_template"]) == "True"]

    def test_start_then_stop_and_no_redundant_calls(self):
        self.assertEqual(self.actions(), ["switch.turn_on:radio_switch", "switch.turn_off:clock_switch"])
        self.states.update({"switch.radio":"on","switch.clock":"off"})
        self.assertEqual(self.actions(), [])
        self.states["media_player.room"] = "paused"
        self.assertEqual(self.actions(), ["switch.turn_on:clock_switch", "switch.turn_off:radio_switch"])
        self.states.update({"switch.radio":"off","switch.clock":"on"})
        self.assertEqual(self.actions(), [])

    def test_only_selected_player_changes_display(self):
        self.attrs["active_players"]={"media_player.other":{"station_key":"joe"}}
        self.states.update({"switch.radio":"on","switch.clock":"off"})
        self.assertEqual(self.actions(), ["switch.turn_on:clock_switch", "switch.turn_off:radio_switch"])

    def test_annual_hold_boundaries_and_opt_out(self):
        for day in (datetime(2026,12,24,20), datetime(2026,12,31,23,59), datetime(2027,1,1,0,14)):
            self.now=day
            self.assertEqual(self.actions(), [])
        self.now=datetime(2027,1,1,0,15)
        self.assertEqual(len(self.actions()), 2)
        self.now=datetime(2026,12,24,20)
        self.hold=False
        self.assertEqual(len(self.actions()), 2)

    def test_unknown_source_or_switch_does_not_change_display(self):
        self.states["sensor.listening"]="unavailable"
        self.assertEqual(self.actions(), [])
        self.states["sensor.listening"]="100"
        self.states["switch.radio"]="unknown"
        self.assertEqual(self.actions(), [])
        self.states["switch.radio"]="off"
        self.attrs["nl_radio_kind"]="stream"
        self.assertEqual(self.actions(), [])

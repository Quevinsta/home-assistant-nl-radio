"""Render the published MQTT templates with representative sensor attributes."""
import json
from pathlib import Path
import unittest
import yaml
try:
    from jinja2 import Environment, StrictUndefined
except ImportError:
    Environment = None


class InputLoader(yaml.SafeLoader):
    pass


InputLoader.add_constructor("!input", lambda loader, node: loader.construct_scalar(node))
PATH = Path(__file__).resolve().parents[1] / "blueprints/automation/quevinsta/nl_radio_awtrix.yaml"


@unittest.skipIf(Environment is None, "Install Jinja2 for blueprint rendering tests")
class AWTRIXBlueprintTests(unittest.TestCase):
    def setUp(self):
        self.doc = yaml.load(PATH.read_text(), Loader=InputLoader)
        self.action = self.doc["actions"][0]["data"]
        self.env = Environment(undefined=StrictUndefined)
        self.env.filters["to_json"] = lambda value: json.dumps(value, ensure_ascii=False)

    def render(self, firmware, attrs=None, available=True, uppercase=True, show_station=True):
        if attrs is None:
            attrs = {"station": "Radio Veronica", "artist": "Bob Marley", "title": "One Love"}
        data = dict(source="sensor.veronica_now_playing", prefix=" awtrixng-77b9d7/ ",
                    firmware=firmware, text_color=[0, 155, 255], lifetime=100,
                    uppercase=uppercase, show_station=show_station, scroll_speed=80,
                    has_value=lambda _: available, state_attr=lambda _, key: attrs.get(key))
        topic = self.env.from_string(self.action["topic"]).render(**data).strip()
        raw = self.env.from_string(self.action["payload"]).render(**data).strip()
        return topic, json.loads(raw) if raw else ""

    def test_ng_protocol(self):
        topic, payload = self.render("awtrix_ng")
        self.assertEqual(topic, "awtrixng-77b9d7/cmd/apps/pushed/nl_radio")
        self.assertEqual(payload, {"text": "RADIO VERONICA - BOB MARLEY - ONE LOVE",
                                  "textColor": [0, 155, 255], "textCase": "upper",
                                  "lifetimeMs": 100000, "scroll": {"speed": 80}})

    def test_legacy_protocol_and_default(self):
        self.assertEqual(self.doc["blueprint"]["input"]["firmware"]["default"], "awtrix3")
        topic, payload = self.render("awtrix3", uppercase=False, show_station=False)
        self.assertEqual(topic, "awtrixng-77b9d7/custom/nl_radio")
        self.assertEqual(payload, {"text": "Bob Marley - One Love", "color": [0, 155, 255],
                                  "lifetime": 100, "scrollSpeed": 80})

    def test_ng_mixed_case_and_no_station(self):
        _, payload = self.render("awtrix_ng", {"artist": "Example", "title": "Song"},
                                 uppercase=False)
        self.assertEqual(payload["text"], "Example - Song")
        self.assertEqual(payload["textCase"], "asTyped")

    def test_delete_on_missing_metadata(self):
        for firmware in ("awtrix3", "awtrix_ng"):
            for attrs, available in (({}, True), ({"artist": "Test"}, True), (None, False)):
                with self.subTest(firmware=firmware, attrs=attrs, available=available):
                    self.assertEqual(self.render(firmware, attrs, available)[1], "")
        self.assertFalse(self.action["retain"])

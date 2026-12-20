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
        self.action = next(a["data"] for a in self.doc["actions"] if a.get("action") == "mqtt.publish")
        self.env = Environment(undefined=StrictUndefined)
        self.env.filters["to_json"] = lambda value: json.dumps(value, ensure_ascii=False)

    def render(self, firmware, attrs=None, available=True, uppercase=True, show_station=True, two_rows=True, station_label="", prefix=" awtrixng-77b9d7/ "):
        if attrs is None:
            attrs = {"station": "Radio Veronica", "artist": "Bob Marley", "title": "One Love"}
        data = dict(source="sensor.veronica_now_playing", prefix=prefix,
                    firmware=firmware, two_rows=two_rows, station_color=[0, 155, 255],
                    station_label=station_label, track_font="matrix-chunky8x",
                    text_color=[255, 255, 255], lifetime=100,
                    uppercase=uppercase, show_station=show_station, scroll_speed=80,
                    has_value=lambda _: available, state_attr=lambda _, key: attrs.get(key))
        topic = self.env.from_string(self.action["topic"]).render(**data).strip()
        raw = self.env.from_string(self.action["payload"]).render(**data).strip()
        return topic, json.loads(raw) if raw else ""

    def test_ng_protocol(self):
        topic, payload = self.render("awtrix_ng", show_station=False)
        self.assertEqual(topic, "awtrixng-77b9d7/cmd/apps/pushed/nl_radio")
        self.assertEqual(payload["lifetimeMs"], 100000)
        self.assertEqual(payload["lifetimeExpiry"], "remove")
        self.assertEqual(payload["layout"]["version"], 1)
        self.assertEqual(payload["layout"]["regions"], [
            {"id": "heading", "box": [0, 0, 52, 6], "text": "VERONICA",
             "font": "small", "color": [0, 155, 255], "textCase": "upper",
             "align": "center", "scroll": "static"},
            {"id": "track", "box": [0, 6, 52, 10], "text": "BOB MARLEY - ONE LOVE",
             "font": "matrix-chunky8x", "color": [255, 255, 255], "textCase": "upper",
             "scroll": {"mode": "wrap", "speed": 80, "whenFits": "static"}},
        ])

    def test_legacy_protocol_and_default(self):
        self.assertEqual(self.doc["blueprint"]["input"]["firmware"]["default"], "awtrix3")
        topic, payload = self.render("awtrix3", uppercase=False, show_station=False)
        self.assertEqual(topic, "awtrixng-77b9d7/custom/nl_radio")
        self.assertEqual(payload, {"text": "Bob Marley - One Love", "color": [255, 255, 255],
                                  "lifetime": 100, "scrollSpeed": 80})

    def test_ng_single_row(self):
        _, payload = self.render("awtrix_ng", two_rows=False)
        self.assertEqual(payload, {"text": "RADIO VERONICA - BOB MARLEY - ONE LOVE",
                                  "textColor": [255, 255, 255], "textCase": "upper",
                                  "lifetimeMs": 100000, "scroll": {"speed": 80}})

    def test_label_override_and_mixed_case(self):
        _, payload = self.render("awtrix_ng", uppercase=False, station_label="Veronica 80s")
        heading, track = payload["layout"]["regions"]
        self.assertEqual(heading["text"], "Veronica 80s")
        self.assertEqual(track["text"], "Bob Marley - One Love")
        self.assertEqual(heading["textCase"], "asTyped")
        self.assertEqual(track["textCase"], "asTyped")

    def test_ng_no_station(self):
        _, payload = self.render("awtrix_ng", {"artist": "Example", "title": "Song"},
                                 uppercase=False)
        heading, track = payload["layout"]["regions"]
        self.assertEqual(heading["text"], "NL Radio")
        self.assertEqual(track["text"], "Example - Song")

    def test_invalid_prefix_condition(self):
        template = self.env.from_string(self.doc["actions"][0]["value_template"])
        for prefix in ("", " / ", "awtrix/#", "awtrix/+"):
            self.assertEqual(template.render(prefix=prefix).strip(), "False")
        self.assertEqual(template.render(prefix=" awtrix/ ").strip(), "True")

    def test_delete_on_missing_metadata(self):
        for firmware in ("awtrix3", "awtrix_ng"):
            for attrs, available in (({}, True), ({"artist": "Test"}, True), (None, False)):
                with self.subTest(firmware=firmware, attrs=attrs, available=available):
                    self.assertEqual(self.render(firmware, attrs, available)[1], "")
        self.assertFalse(self.action["retain"])

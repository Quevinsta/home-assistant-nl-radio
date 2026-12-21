"""Radio alarm: render optional fade guards without a live HA installation."""
from pathlib import Path
import unittest
from types import SimpleNamespace
import yaml
from test_awtrix_blueprint import InputLoader, Environment, StrictUndefined

PATH = Path(__file__).resolve().parents[1] / "blueprints/automation/quevinsta/nl_radio_radio_alarm.yaml"


@unittest.skipIf(Environment is None, "Install Jinja2 for alarm template rendering")
class RadioAlarmTests(unittest.TestCase):
    def setUp(self):
        self.doc = yaml.load(PATH.read_text(), Loader=InputLoader)
        self.env = Environment(undefined=StrictUndefined)
        self.env.filters["bitwise_and"] = lambda a, b: int(a) & int(b)
        self.entity = "media_player.room"
        self.stream = "https://radio.example/stream"
        self.attrs = {"supported_features": 4, "volume_level": .05, "media_content_id": self.stream}
        self.state = "playing"
        self.target = {"entity_id": self.entity}
        self.start, self.end = 5, 25
        self.step = 1

    def render(self, template):
        return self.env.from_string(template).render(
            alarm_target=self.target, alarm_entity=self.entity, stream=self.stream,
            initial_percent=self.start, final_percent=self.end, ramp_minutes_value=2,
            repeat=SimpleNamespace(index=self.step),
            has_value=lambda entity: entity == self.entity and self.state not in ("unknown", "unavailable"),
            state_attr=lambda entity, key: self.attrs.get(key),
            is_state=lambda entity, state: entity == self.entity and state == self.state,
        ).strip()

    def test_existing_blueprint_default_is_unchanged(self):
        self.assertFalse(self.doc["blueprint"]["input"]["gradual_volume"]["default"])
        self.assertEqual(self.doc["actions"][1]["action"], "media_player.play_media")
        self.assertEqual(self.doc["actions"][1]["target"], "player")

    def test_single_entity_and_target_guard(self):
        guard = self.doc["actions"][0]["then"][0]["if"][0]["value_template"]
        self.assertEqual(self.render(guard), "False")
        self.target = {"entity_id": [self.entity]}
        self.assertEqual(self.render(self.doc["variables"]["alarm_entity"]), self.entity)
        self.target = {"entity_id": [self.entity, "media_player.other"]}
        self.assertEqual(self.render(self.doc["variables"]["alarm_entity"]), "")
        self.target = {"entity_id": self.entity, "area_id": "living_room"}
        self.assertEqual(self.render(guard), "True")
        self.target = {"entity_id": self.entity}
        self.attrs["supported_features"] = 0
        self.assertEqual(self.render(guard), "True")
        self.attrs["supported_features"] = 4
        self.end = 3
        self.assertEqual(self.render(guard), "True")

    def test_fade_wait_and_steps(self):
        then = self.doc["actions"][2]["then"]
        self.assertEqual(self.render(then[0]["wait_template"]), "True")
        self.assertFalse(then[0]["continue_on_timeout"])
        repeat = then[1]["repeat"]
        self.assertEqual(repeat["count"], 10)
        seq = repeat["sequence"]
        self.assertEqual(self.render(seq[0]["delay"]["seconds"]), "12")
        guard = seq[1]["if"][0]["value_template"]
        volume = seq[2]["data"]["volume_level"]
        for n in range(1, 11):
            self.step = n
            self.attrs["volume_level"] = (5 + 2 * (n - 1)) / 100
            self.assertEqual(self.render(guard), "False")
            self.assertAlmostEqual(float(self.render(volume)), (5 + 2 * n) / 100)
        self.attrs["volume_level"] = .1
        self.assertEqual(self.render(guard), "True")
        self.attrs.update(volume_level=.23, media_content_id="other")
        self.assertEqual(self.render(guard), "True")
        self.assertEqual(self.render(then[0]["wait_template"]), "False")
        self.attrs["media_content_id"] = self.stream
        self.state = "paused"
        self.assertEqual(self.render(guard), "True")

"""Validate blueprint metadata and expanded automation with HA Core."""
from pathlib import Path
from homeassistant.components.blueprint.models import Blueprint
from homeassistant.components.blueprint.schemas import BLUEPRINT_SCHEMA
from homeassistant.components.automation.config import PLATFORM_SCHEMA
from homeassistant.util import yaml
ROOT = Path(__file__).resolve().parents[1]
inputs = {
    "now_playing": "sensor.veronica_80s_now_playing",
    "mqtt_prefix": "awtrix_test",
    "firmware": "awtrix_ng",
    "two_rows": True,
    "use_station_colors": True,
    "station_color": [0, 155, 255],
    "station_label": "",
    "track_font": "matrix-chunky8x",
    "color": [255, 255, 255],
    "app_lifetime": 100,
    "match_field": "artist",
    "favorite": "Example Artist",
    "notification_action": [{"action": "persistent_notification.create", "data":{"message": "{{ message }}"}}],
    "alarm_time": "07:00:00",
    "gradual_volume": True,
    "start_volume": 5,
    "end_volume": 25,
    "ramp_minutes": 2,
    "stream_sensor": "sensor.veronica_80s_stream_url",
    "player": {"entity_id": "media_player.example"},
    "uppercase": True,
    "show_station": False,
    "scroll_speed": 80,
    "programme": "sensor.radio_veronica_programme",
    "tag_id": "test-tag-123",
    "station_stream": "sensor.veronica_80s_stream_url",
    "media_player": "media_player.example",
    "favorites": "Artist – Title",
    "use_player_metadata": False,
    "listening_sensor": "sensor.nl_radio_listening_time",
    "display_player": "media_player.example",
    "radio_switch": "switch.awtrix_nl_radio",
    "clock_switch": "switch.awtrix_time",
    "top2000_hold": True,

}
import asyncio
import tempfile
from homeassistant.core import HomeAssistant

async def main():
    tmp = tempfile.TemporaryDirectory()
    hass = HomeAssistant(tmp.name)
    for path in (ROOT / "blueprints").rglob("*.yaml"):
        doc = yaml.load_yaml(str(path))
        Blueprint(doc, expected_domain="automation", schema=BLUEPRINT_SCHEMA)
        expanded = yaml.substitute(doc, {**inputs, **({"now_playing": ["sensor.veronica_80s_now_playing"]} if path.stem.endswith("favorite_tracks") else {})})
        expanded.pop("blueprint")
        expanded["alias"] = path.stem
        expanded["id"] = path.stem
        PLATFORM_SCHEMA(expanded)
        print(f"HA schema passed: {path.name}")

    await hass.async_stop(force=True)
    tmp.cleanup()

if __name__ == "__main__":
    asyncio.run(main())


"""Serve the bundled Lovelace card without an external server."""
from pathlib import Path

from homeassistant.components.http import StaticPathConfig
from homeassistant.core import HomeAssistant

CARD_URL = "/nl_radio/nl-radio-card.js"
REGISTERED = "nl_radio_card_registered"


async def async_register_dashboard(hass: HomeAssistant) -> None:
    if hass.data.get(REGISTERED) or "http" not in hass.config.components:
        return
    path = Path(__file__).parent / "frontend" / "nl-radio-card.js"
    await hass.http.async_register_static_paths([
        StaticPathConfig(CARD_URL, str(path), False),
    ])
    if "frontend" in hass.config.components:
        from homeassistant.components.frontend import add_extra_js_url
        add_extra_js_url(hass, f"{CARD_URL}?v=0.1.0-beta.7")
    hass.data[REGISTERED] = True

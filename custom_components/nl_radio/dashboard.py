"""Serve the bundled Lovelace card without an external server."""
from pathlib import Path

from homeassistant.components.http import StaticPathConfig
from homeassistant.core import HomeAssistant
from homeassistant.loader import async_get_integration

from .const import DOMAIN
from .spotify_library import async_register_spotify_library

SIDEBAR_ICON_URL = "/nl_radio/sidebar-icons.js"
SIDEBAR_ICON = "nlradio:logo"
CARD_URL = "/nl_radio/nl-radio-card.js"
PANEL_PATH = "nl-radio-control"
PANEL_URL = "/nl_radio/nl-radio-panel-v123.js"
LEGACY_V122_PANEL_URL = "/nl_radio/nl-radio-panel-v122.js"
LEGACY_V121_PANEL_URL = "/nl_radio/nl-radio-panel-v121.js"
LEGACY_V120_PANEL_URL = "/nl_radio/nl-radio-panel-v120.js"
LEGACY_V120B16_PANEL_URL = "/nl_radio/nl-radio-panel-v120b16.js"
LEGACY_V120B15_PANEL_URL = "/nl_radio/nl-radio-panel-v120b15.js"
LEGACY_V116_PANEL_URL = "/nl_radio/nl-radio-panel-v116.js"
LEGACY_V120B13_PANEL_URL = "/nl_radio/nl-radio-panel-v120b13.js"
LEGACY_V120B12_PANEL_URL = "/nl_radio/nl-radio-panel-v120b12.js"
LEGACY_V120B11_PANEL_URL = "/nl_radio/nl-radio-panel-v120b11.js"
LEGACY_V120B10_PANEL_URL = "/nl_radio/nl-radio-panel-v120b10.js"
LEGACY_V120B9_PANEL_URL = "/nl_radio/nl-radio-panel-v120b9.js"
LEGACY_V120B8_PANEL_URL = "/nl_radio/nl-radio-panel-v120b8.js"
LEGACY_V120B7_PANEL_URL = "/nl_radio/nl-radio-panel-v120b7.js"
LEGACY_V120B6_PANEL_URL = "/nl_radio/nl-radio-panel-v120b6.js"
LEGACY_V120B5_PANEL_URL = "/nl_radio/nl-radio-panel-v120b5.js"
LEGACY_V120B4_PANEL_URL = "/nl_radio/nl-radio-panel-v120b4.js"
LEGACY_V120B2_PANEL_URL = "/nl_radio/nl-radio-panel-v120b2.js"
LEGACY_V120B1_PANEL_URL = "/nl_radio/nl-radio-panel-v120b1.js"
LEGACY_V114_PANEL_URL = "/nl_radio/nl-radio-panel-v114.js"
LEGACY_V112_PANEL_URL = "/nl_radio/nl-radio-panel-v112.js"
LEGACY_V111_PANEL_URL = "/nl_radio/nl-radio-panel-v111.js"
LEGACY_V110_PANEL_URL = "/nl_radio/nl-radio-panel-v110.js"
LEGACY_V110B2_PANEL_URL = "/nl_radio/nl-radio-panel-v110b2.js"
LEGACY_V110B1_PANEL_URL = "/nl_radio/nl-radio-panel-v110b1.js"
LEGACY_V28_PANEL_URL = "/nl_radio/nl-radio-panel-v28.js"
LEGACY_V26_PANEL_URL = "/nl_radio/nl-radio-panel-v26.js"
LEGACY_V25_PANEL_URL = "/nl_radio/nl-radio-panel-v25.js"
LEGACY_V24_PANEL_URL = "/nl_radio/nl-radio-panel-v24.js"
LEGACY_V23_PANEL_URL = "/nl_radio/nl-radio-panel-v23.js"
LEGACY_V22_PANEL_URL = "/nl_radio/nl-radio-panel-v22.js"
LEGACY_V20_PANEL_URL = "/nl_radio/nl-radio-panel-v20.js"
LEGACY_V19_PANEL_URL = "/nl_radio/nl-radio-panel-v19.js"
LEGACY_V18_PANEL_URL = "/nl_radio/nl-radio-panel-v18.js"
PREVIOUS_PANEL_URL = "/nl_radio/nl-radio-panel-v17.js"
LEGACY_V16_PANEL_URL = "/nl_radio/nl-radio-panel-v16.js"
OLDER_PANEL_URL = "/nl_radio/nl-radio-panel-v15.js"
LEGACY_PANEL_URL = "/nl_radio/nl-radio-panel.js"
REGISTERED = "nl_radio_card_registered"


async def async_register_dashboard(hass: HomeAssistant) -> None:
    if hass.data.get(REGISTERED) or "http" not in hass.config.components:
        return
    path = Path(__file__).parent / "frontend" / "nl-radio-card.js"
    await hass.http.async_register_static_paths([
        StaticPathConfig(SIDEBAR_ICON_URL, str(path.with_name("sidebar-icons.js")), False),
        StaticPathConfig(CARD_URL, str(path), False),
        StaticPathConfig(PANEL_URL, str(path.with_name("nl-radio-panel.js")), False),
        StaticPathConfig(LEGACY_V122_PANEL_URL, str(path.with_name("nl-radio-panel.js")), False),
        StaticPathConfig(LEGACY_V121_PANEL_URL, str(path.with_name("nl-radio-panel.js")), False),
        StaticPathConfig(LEGACY_V120_PANEL_URL, str(path.with_name("nl-radio-panel.js")), False),
        StaticPathConfig(LEGACY_V120B16_PANEL_URL, str(path.with_name("nl-radio-panel.js")), False),
        StaticPathConfig(LEGACY_V120B15_PANEL_URL, str(path.with_name("nl-radio-panel.js")), False),
        StaticPathConfig(LEGACY_V116_PANEL_URL, str(path.with_name("nl-radio-panel.js")), False),
        StaticPathConfig(LEGACY_V120B13_PANEL_URL, str(path.with_name("nl-radio-panel.js")), False),
        StaticPathConfig(LEGACY_V120B12_PANEL_URL, str(path.with_name("nl-radio-panel.js")), False),
        StaticPathConfig(LEGACY_V120B11_PANEL_URL, str(path.with_name("nl-radio-panel.js")), False),
        StaticPathConfig(LEGACY_V120B10_PANEL_URL, str(path.with_name("nl-radio-panel.js")), False),
        StaticPathConfig(LEGACY_V120B9_PANEL_URL, str(path.with_name("nl-radio-panel.js")), False),
        StaticPathConfig(LEGACY_V120B8_PANEL_URL, str(path.with_name("nl-radio-panel.js")), False),
        StaticPathConfig(LEGACY_V120B7_PANEL_URL, str(path.with_name("nl-radio-panel.js")), False),
        StaticPathConfig(LEGACY_V120B6_PANEL_URL, str(path.with_name("nl-radio-panel.js")), False),
        StaticPathConfig(LEGACY_V120B5_PANEL_URL, str(path.with_name("nl-radio-panel.js")), False),
        StaticPathConfig(LEGACY_V120B4_PANEL_URL, str(path.with_name("nl-radio-panel.js")), False),
        StaticPathConfig(LEGACY_V120B2_PANEL_URL, str(path.with_name("nl-radio-panel.js")), False),
        StaticPathConfig(LEGACY_V120B1_PANEL_URL, str(path.with_name("nl-radio-panel.js")), False),
        StaticPathConfig(LEGACY_V114_PANEL_URL, str(path.with_name("nl-radio-panel.js")), False),
        StaticPathConfig(LEGACY_V112_PANEL_URL, str(path.with_name("nl-radio-panel.js")), False),
        StaticPathConfig(LEGACY_V111_PANEL_URL, str(path.with_name("nl-radio-panel.js")), False),
        StaticPathConfig(LEGACY_V110_PANEL_URL, str(path.with_name("nl-radio-panel.js")), False),
        StaticPathConfig(LEGACY_V110B2_PANEL_URL, str(path.with_name("nl-radio-panel.js")), False),
        StaticPathConfig(LEGACY_V110B1_PANEL_URL, str(path.with_name("nl-radio-panel.js")), False),
        StaticPathConfig(LEGACY_V28_PANEL_URL, str(path.with_name("nl-radio-panel.js")), False),
        StaticPathConfig(LEGACY_V26_PANEL_URL, str(path.with_name("nl-radio-panel.js")), False),
        StaticPathConfig(LEGACY_V25_PANEL_URL, str(path.with_name("nl-radio-panel.js")), False),
        StaticPathConfig(LEGACY_V24_PANEL_URL, str(path.with_name("nl-radio-panel.js")), False),
        StaticPathConfig(LEGACY_V23_PANEL_URL, str(path.with_name("nl-radio-panel.js")), False),
        StaticPathConfig(LEGACY_V22_PANEL_URL, str(path.with_name("nl-radio-panel.js")), False),
        StaticPathConfig(LEGACY_V20_PANEL_URL, str(path.with_name("nl-radio-panel.js")), False),
        StaticPathConfig(LEGACY_V19_PANEL_URL, str(path.with_name("nl-radio-panel.js")), False),
        StaticPathConfig(LEGACY_V18_PANEL_URL, str(path.with_name("nl-radio-panel.js")), False),
        StaticPathConfig(PREVIOUS_PANEL_URL, str(path.with_name("nl-radio-panel.js")), False),
        StaticPathConfig(LEGACY_V16_PANEL_URL, str(path.with_name("nl-radio-panel.js")), False),
        StaticPathConfig(OLDER_PANEL_URL, str(path.with_name("nl-radio-panel.js")), False),
        StaticPathConfig(LEGACY_PANEL_URL, str(path.with_name("nl-radio-panel.js")), False),
        StaticPathConfig("/nl_radio/brand.png", str(path.parent.parent / "brand" / "icon.png"), False),
        # Distinct URL bypasses stale proxy/browser caches of the original flag icon.
        StaticPathConfig("/nl_radio/brand-nl.png", str(path.parent.parent / "brand" / "icon@2x.png"), False),
        StaticPathConfig("/nl_radio/brand-nl-v15.png", str(path.parent.parent / "brand" / "icon@2x.png"), False),
    ])
    if "frontend" in hass.config.components:
        from homeassistant.components.frontend import add_extra_js_url
        version = (await async_get_integration(hass, DOMAIN)).manifest["version"]
        add_extra_js_url(hass, f"{SIDEBAR_ICON_URL}?v={version}")
        add_extra_js_url(hass, f"{CARD_URL}?v={version}")
        add_extra_js_url(hass, f"{PANEL_URL}?v={version}")
    async_register_spotify_library(hass)
    hass.data[REGISTERED] = True


def async_remove_panel(hass):
    from homeassistant.components import frontend
    if hass.data.pop("nl_radio_panel_registered", False):
        frontend.async_remove_panel(hass, PANEL_PATH)


async def async_sync_panel(hass, entry):
    from homeassistant.components import panel_custom
    if not entry.options.get("show_control_center", True):
        async_remove_panel(hass)
        return
    if hass.data.get("nl_radio_panel_registered"):
        return
    version = (await async_get_integration(hass, DOMAIN)).manifest["version"]
    await panel_custom.async_register_panel(hass, frontend_url_path=PANEL_PATH,
        webcomponent_name="nl-radio-panel-v123", sidebar_title="NL Radio", sidebar_icon=SIDEBAR_ICON,
        module_url=f"{PANEL_URL}?v={version}", require_admin=False,
        config={"version": version})
    hass.data["nl_radio_panel_registered"] = True


"""NL Radio custom integration."""
from homeassistant.config_entries import ConfigEntry
from homeassistant.const import Platform
from homeassistant.core import HomeAssistant
from homeassistant.helpers.aiohttp_client import async_get_clientsession

from .api import RadioClient
from .coordinator import NLRadioCoordinator
from .const import CONF_STATIONS, selected_stations
from .playback import async_register_playback

PLATFORMS = [Platform.SENSOR, Platform.BINARY_SENSOR]
type NLRadioEntry = ConfigEntry[NLRadioCoordinator]

async def async_setup(hass: HomeAssistant, config) -> bool:
    async_register_playback(hass)
    return True

async def async_setup_entry(hass: HomeAssistant, entry: NLRadioEntry) -> bool:
    coordinator = NLRadioCoordinator(hass, RadioClient(async_get_clientsession(hass), selected_stations(entry.data[CONF_STATIONS])))
    await coordinator.async_config_entry_first_refresh()
    entry.runtime_data = coordinator
    await hass.config_entries.async_forward_entry_setups(entry, PLATFORMS)
    return True

async def async_unload_entry(hass: HomeAssistant, entry: NLRadioEntry) -> bool:
    return await hass.config_entries.async_unload_platforms(entry, PLATFORMS)

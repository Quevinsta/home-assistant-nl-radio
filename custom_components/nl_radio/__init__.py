"""NL Radio custom integration."""
from homeassistant.config_entries import ConfigEntry
from homeassistant.const import Platform
from homeassistant.core import HomeAssistant
from homeassistant.helpers.aiohttp_client import async_get_clientsession

from .api import RadioClient
from .coordinator import NLRadioCoordinator, NLRadioProgrammeCoordinator
from .programmes import ProgrammeClient
from .const import CONF_STATIONS, selected_stations
from .playback import async_register_playback
from .listening_ha import ListeningTracker, stats_store
from .history_store import PersistentHistory, history_store
from .dashboard import async_register_dashboard, async_sync_panel, async_remove_panel

PLATFORMS = [Platform.SENSOR, Platform.BINARY_SENSOR, Platform.IMAGE]
type NLRadioEntry = ConfigEntry[NLRadioCoordinator]

async def async_setup(hass: HomeAssistant, config) -> bool:
    async_register_playback(hass)
    await async_register_dashboard(hass)
    return True

async def async_setup_entry(hass: HomeAssistant, entry: NLRadioEntry) -> bool:
    history = PersistentHistory(hass, entry.entry_id)
    await history.async_load()
    session = async_get_clientsession(hass)
    coordinator = NLRadioCoordinator(hass, RadioClient(session,
        selected_stations(entry.data[CONF_STATIONS])), history, entry)
    programme_client = ProgrammeClient(session, coordinator.client.stations)
    coordinator.programmes = NLRadioProgrammeCoordinator(hass, programme_client, entry) if programme_client.stations else None
    await coordinator.async_config_entry_first_refresh()
    entry.runtime_data = coordinator
    coordinator.listening = ListeningTracker(hass, entry, coordinator.client.stations)
    await coordinator.listening.start()
    await hass.config_entries.async_forward_entry_setups(entry, PLATFORMS)
    entry.async_on_unload(entry.add_update_listener(async_update_options))
    await async_sync_panel(hass, entry)
    if coordinator.programmes:
        entry.async_create_background_task(hass, coordinator.programmes.async_refresh(), 'nl_radio_programmes_first_refresh')
    return True

async def async_unload_entry(hass: HomeAssistant, entry: NLRadioEntry) -> bool:
    if not await hass.config_entries.async_unload_platforms(entry, PLATFORMS):
        return False
    async_remove_panel(hass)
    entry.runtime_data.history_closed = True
    await entry.runtime_data.listening.close()
    await entry.runtime_data.artwork.close()
    await entry.runtime_data.history.async_flush()
    return True


async def async_remove_entry(hass: HomeAssistant, entry: NLRadioEntry) -> None:
    await history_store(hass, entry.entry_id).async_remove()
    await stats_store(hass, entry.entry_id).async_remove()



async def async_update_options(hass, entry):
    await async_sync_panel(hass, entry)

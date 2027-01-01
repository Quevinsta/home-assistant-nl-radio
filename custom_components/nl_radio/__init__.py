"""NL Radio custom integration."""
from homeassistant.config_entries import ConfigEntry
from homeassistant.const import Platform
from homeassistant.core import HomeAssistant
from homeassistant.helpers.aiohttp_client import async_get_clientsession
from homeassistant.helpers import device_registry as dr, entity_registry as er

from .api import RadioClient
from .coordinator import NLRadioCoordinator, NLRadioProgrammeCoordinator
from .programmes import ProgrammeClient
from .const import configured_stations, poll_interval
from .station_cleanup import removed_custom_registry_entries
from datetime import timedelta
from .artwork_store import PersistentArtwork, artwork_store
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
    artwork_storage = PersistentArtwork(hass, entry.entry_id)
    await artwork_storage.async_load()
    session = async_get_clientsession(hass)
    coordinator = NLRadioCoordinator(hass, RadioClient(session,
        configured_stations(entry.data, entry.options)), history, entry, artwork_storage)
    programme_client = ProgrammeClient(session, coordinator.client.stations)
    coordinator.programmes = NLRadioProgrammeCoordinator(hass, programme_client, entry) if programme_client.stations else None
    await coordinator.async_config_entry_first_refresh()
    entry.runtime_data = coordinator
    coordinator.listening = ListeningTracker(hass, entry, coordinator.client.stations)
    await coordinator.listening.start()
    coordinator.listening.listeners.add(coordinator._publish_live)
    coordinator._publish_live()
    await hass.config_entries.async_forward_entry_setups(entry, PLATFORMS)
    # Reconcile only after a successful setup/reload. This also cleans records
    # left behind by earlier versions, without touching deselected built-in stations.
    async_cleanup_removed_custom_stations(hass, entry)
    entry.async_on_unload(entry.add_update_listener(async_update_options))
    await async_sync_panel(hass, entry)
    if coordinator.programmes:
        entry.async_create_background_task(hass, coordinator.programmes.async_refresh(), 'nl_radio_programmes_first_refresh')
    return True

def async_cleanup_removed_custom_stations(hass: HomeAssistant, entry: NLRadioEntry) -> None:
    device_registry, entity_registry = dr.async_get(hass), er.async_get(hass)
    entities, devices = removed_custom_registry_entries(
        entry.entry_id,
        (station.id for station in entry.runtime_data.client.stations),
        er.async_entries_for_config_entry(entity_registry, entry.entry_id),
        dr.async_entries_for_config_entry(device_registry, entry.entry_id),
        lambda device_id: er.async_entries_for_device(
            entity_registry, device_id, include_disabled_entities=True),
    )
    for entity_id in entities:
        entity_registry.async_remove(entity_id)
    for device_id in devices:
        device_registry.async_remove_device(device_id)


async def async_unload_entry(hass: HomeAssistant, entry: NLRadioEntry) -> bool:
    if not await hass.config_entries.async_unload_platforms(entry, PLATFORMS):
        return False
    async_remove_panel(hass)
    entry.runtime_data.history_closed = True
    await entry.runtime_data.listening.close()
    await entry.runtime_data.artwork.close()
    if entry.runtime_data.artwork_storage:
        await entry.runtime_data.artwork_storage.async_flush()
    await entry.runtime_data.history.async_flush()
    return True


async def async_remove_entry(hass: HomeAssistant, entry: NLRadioEntry) -> None:
    await history_store(hass, entry.entry_id).async_remove()
    await stats_store(hass, entry.entry_id).async_remove()
    await artwork_store(hass, entry.entry_id).async_remove()



async def async_update_options(hass, entry):
    coordinator = entry.runtime_data
    if coordinator.client.stations != configured_stations(entry.data, entry.options):
        await hass.config_entries.async_reload(entry.entry_id)
        return
    interval = timedelta(seconds=poll_interval(entry.options))
    if coordinator.update_interval != interval:
        coordinator.update_interval = interval
        await coordinator.async_request_refresh()
    # Propagate UI-only options immediately, without resetting playback or statistics.
    coordinator.async_update_listeners()
    await async_sync_panel(hass, entry)

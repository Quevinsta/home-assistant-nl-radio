"""Playback uses Home Assistant's existing media players (no audio proxy)."""
import asyncio
import voluptuous as vol

from homeassistant.config_entries import ConfigEntryState
from homeassistant.core import HomeAssistant, ServiceCall, callback
from homeassistant.exceptions import ServiceValidationError
from homeassistant.helpers import config_validation as cv, entity_registry as er

from .const import DOMAIN
from .stream_urls import playback_url

SERVICE_PLAY_STATION = "play_station"

PLAY_SCHEMA = vol.Schema({
    vol.Required("station"): cv.string,
    vol.Required("media_player"): cv.entity_id,
})


@callback
def active_stations(hass: HomeAssistant):
    """Use only the currently configured, loaded selection, even after reload."""
    return tuple(station
        for entry in hass.config_entries.async_entries(DOMAIN)
        if entry.state is ConfigEntryState.LOADED
        for station in entry.runtime_data.client.stations)


@callback
def async_register_playback(hass: HomeAssistant):
    async def play_station(call: ServiceCall):
        station = next((s for s in active_stations(hass) if s.id == call.data["station"]), None)
        if station is None:
            raise ServiceValidationError(translation_domain=DOMAIN, translation_key="station_not_selected")
        player = call.data["media_player"]
        if not player.startswith("media_player."):
            raise ServiceValidationError(translation_domain=DOMAIN, translation_key="invalid_player")
        registered = er.async_get(hass).async_get(player)
        stream = playback_url(station, registered.platform if registered else None)
        # Forward the original context so HA retains the caller's permissions.
        await hass.services.async_call("media_player", "play_media", {
            "entity_id": player, "media_content_id": stream,
            "media_content_type": "music",
        }, blocking=True, context=call.context)

    def tracker():
        for entry in hass.config_entries.async_entries(DOMAIN):
            if entry.state is ConfigEntryState.LOADED:
                return entry.runtime_data.listening
        raise ServiceValidationError("NL Radio is not loaded")

    def valid_player(call):
        player = call.data["media_player"]
        if not player.startswith("media_player."):
            raise ServiceValidationError(translation_domain=DOMAIN, translation_key="invalid_player")
        return player

    async def set_timer(call):
        tracker().set_timer(valid_player(call), call.data["minutes"], call.context)

    async def cancel_timer(call):
        tracker().cancel_timer(valid_player(call))

    def group_targets(call):
        ids = list(dict.fromkeys(call.data["media_players"]))
        if not ids or any(not p.startswith("media_player.") for p in ids):
            raise ServiceValidationError("Choose media players")
        targets = set(ids)
        for player in ids:
            state = hass.states.get(player)
            if state is None or state.state in ("unavailable", "unknown"):
                raise ServiceValidationError("One or more selected players are unavailable")
            group = state.attributes.get("group_members") or []
            if group:
                if not isinstance(group, (list, tuple)) or player not in group or not all(isinstance(x, str) for x in group) or not set(group) <= set(ids):
                    raise ServiceValidationError("Select the complete existing speaker group")
                for member in group:
                    member_state = hass.states.get(member)
                    if member_state is None or list(member_state.attributes.get("group_members") or []) != list(group):
                        raise ServiceValidationError("Speaker group changed; try again")
                if player != group[0]:
                    targets.discard(player)
        if not targets:
            raise ServiceValidationError("No valid group leader")
        return [p for p in ids if p in targets]

    async def play_station_group(call):
        station = next((s for s in active_stations(hass) if s.id == call.data["station"]), None)
        if station is None:
            raise ServiceValidationError("Station not configured")
        targets = group_targets(call)
        await asyncio.gather(*(hass.services.async_call(DOMAIN, SERVICE_PLAY_STATION,
            {"station": station.id, "media_player": player}, blocking=True, context=call.context)
            for player in targets))

    async def stop_group(call):
        targets = group_targets(call)
        await asyncio.gather(*(hass.services.async_call("media_player", "media_stop",
            {"entity_id": player}, blocking=True, context=call.context) for player in targets))

    group_schema = vol.All([cv.entity_id], vol.Length(min=1, max=21))
    hass.services.async_register(DOMAIN, "play_station_group", play_station_group,
        schema=vol.Schema({vol.Required("station"): cv.string,
                           vol.Required("media_players"): group_schema}))
    hass.services.async_register(DOMAIN, "stop_group", stop_group,
        schema=vol.Schema({vol.Required("media_players"): group_schema}))

    hass.services.async_register(DOMAIN, SERVICE_PLAY_STATION, play_station, schema=PLAY_SCHEMA)
    hass.services.async_register(DOMAIN, "sleep_timer", set_timer, schema=vol.Schema({
        vol.Required("media_player"): cv.entity_id,
        vol.Required("minutes"): vol.All(vol.Coerce(int), vol.Range(min=1, max=180)),
    }))
    hass.services.async_register(DOMAIN, "cancel_sleep_timer", cancel_timer, schema=vol.Schema({
        vol.Required("media_player"): cv.entity_id,
    }))


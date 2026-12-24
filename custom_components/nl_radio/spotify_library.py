"""Read-only Spotify attribution for older Home Assistant media browsers."""
from __future__ import annotations

import asyncio
import re

_LIBRARY_PLAYLIST = re.compile(r"library://playlist/[0-9]{1,20}\Z")


async def confirmed_spotify_uris(mass, uris: list[str]) -> list[str]:
    """Intersect the browse results with MA's provider-filtered library.

    Do not guess from the playlist name or artwork. Never return items that
    weren't in the player's existing library listing.
    """
    candidates = {uri for uri in uris[:500] if _LIBRARY_PLAYLIST.fullmatch(uri)}
    if not candidates:
        return []
    async with asyncio.timeout(15):
        playlists = await mass.music.get_library_playlists(
            provider="spotify", limit=500, order_by="sort_name"
        )
    confirmed = {
        item.uri
        for item in playlists
        if getattr(item, "uri", None) in candidates
        # The filter is supported by MA, but also check its actual mappings.
        and any(
            getattr(mapping, "provider_domain", None) == "spotify"
            for mapping in (getattr(item, "provider_mappings", None) or ())
        )
    }
    return list(dict.fromkeys(uri for uri in uris if uri in confirmed))


def async_register_spotify_library(hass) -> None:
    """Register a small authenticated, entity-read-scoped compatibility command."""
    import voluptuous as vol
    from homeassistant.auth.permissions.const import POLICY_READ
    from homeassistant.components import websocket_api
    from homeassistant.helpers import config_validation as cv, entity_registry as er

    @websocket_api.websocket_command({
        vol.Required("type"): "nl_radio/spotify_playlist_ids",
        vol.Required("entity_id"): cv.entity_id,
        vol.Required("uris"): vol.All([str], vol.Length(max=500)),
    })
    @websocket_api.async_response
    async def get_spotify_playlist_ids(hass, connection, msg):
        entity_id = msg["entity_id"]
        if not connection.user.permissions.check_entity(entity_id, POLICY_READ):
            connection.send_error(msg["id"], "unauthorized", "Entity access denied")
            return
        entity = er.async_get(hass).async_get(entity_id)
        if (entity is None or entity.domain != "media_player"
                or entity.platform != "music_assistant" or not entity.config_entry_id):
            connection.send_error(msg["id"], "not_found", "Music Assistant player unavailable")
            return
        entry = hass.config_entries.async_get_entry(entity.config_entry_id)
        mass = getattr(getattr(entry, "runtime_data", None), "mass", None)
        if entry is None or entry.domain != "music_assistant" or mass is None:
            connection.send_error(msg["id"], "not_found", "Music Assistant unavailable")
            return
        try:
            uris = await confirmed_spotify_uris(mass, msg["uris"])
        except Exception:
            # Do not expose server URLs, credentials or provider exceptions.
            connection.send_error(msg["id"], "unknown_error", "Spotify attribution unavailable")
            return
        connection.send_result(msg["id"], {"uris": uris})

    websocket_api.async_register_command(hass, get_spotify_playlist_ids)

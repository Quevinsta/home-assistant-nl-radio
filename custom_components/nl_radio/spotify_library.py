"""Read-only Spotify attribution for older Home Assistant media browsers."""
from __future__ import annotations

import asyncio
import re

_LIBRARY_PLAYLIST = re.compile(r"library://playlist/[0-9]{1,20}\Z")


def _spotify_provider(value) -> bool:
    """Recognize the canonical domain or a Spotify provider instance."""
    return isinstance(value, str) and bool(
        re.fullmatch(r"spotify(?:--[A-Za-z0-9_-]+)?", value)
    )


def _is_spotify(item) -> bool:
    """Use provider identity, not display names or cover art."""
    return _spotify_provider(getattr(item, "provider", None)) or any(
        _spotify_provider(getattr(mapping, "provider_domain", None))
        or _spotify_provider(getattr(mapping, "provider_instance", None))
        for mapping in (getattr(item, "provider_mappings", None) or ())
    )


async def confirmed_spotify_uris(mass, uris: list[str]) -> list[str]:
    """Match the same unfiltered library listing used by HA's media browser.

    Some MA servers return no rows for the provider-domain filter even when
    the linked library contains Spotify playlists. Inspect the provider
    mappings on the unfiltered records instead.
    """
    candidates = {uri for uri in uris[:500] if _LIBRARY_PLAYLIST.fullmatch(uri)}
    if not candidates:
        return []
    async with asyncio.timeout(15):
        playlists = await mass.music.get_library_playlists(
            limit=500, order_by="sort_name"
        )
    confirmed = {
        item.uri for item in playlists
        if getattr(item, "uri", None) in candidates and _is_spotify(item)
    }
    return list(dict.fromkeys(uri for uri in uris if uri in confirmed))


_PLAYLIST_URI = re.compile(
    r"(?:library://playlist/[0-9]{1,20}|spotify(?:--[A-Za-z0-9_-]+)?://playlist/[A-Za-z0-9]{22})\Z"
)
_PAGE_SIZE = 500
_MAX_TRACKS = 10000


async def playlist_track_page(mass, uri: str, offset: int) -> dict:
    """Return one ordered metadata-only page, with raw pagination offsets."""
    if not _PLAYLIST_URI.fullmatch(uri) or not 0 <= offset < _MAX_TRACKS:
        raise ValueError("Invalid playlist page")
    async with asyncio.timeout(25):
        playlist = await mass.music.get_item_by_uri(uri)
        if getattr(playlist.media_type,"value",playlist.media_type) != "playlist":
            raise ValueError("Not a playlist")
        tracks = await mass.music.get_playlist_tracks(
            playlist.item_id, playlist.provider, limit=_PAGE_SIZE, offset=offset
        )
    if len(tracks) > _PAGE_SIZE:
        raise ValueError("Playlist pagination not supported")
    children = []
    for track in tracks:
        kind = getattr(track.media_type,"value",track.media_type)
        if kind != "track" or not track.available or not track.uri:
            continue
        artists = getattr(track, "artists", None) or ()
        title = f"{artists[0].name} - {track.name}" if artists else track.name
        children.append({
            "media_class": "track", "media_content_type": "music",
            "media_content_id": track.uri, "title": title,
            "can_play": True, "can_expand": False,
            "thumbnail": mass.get_media_item_image_url(track),
        })
    # Only a genuinely short server page establishes the end. Exact multiples
    # are followed by an empty page, except the safety limit (reported partial).
    next_offset = offset + len(tracks) if len(tracks) == _PAGE_SIZE else None
    return {"children": children, "next_offset": next_offset}




def async_register_spotify_library(hass) -> None:
    """Register a small authenticated, entity-read-scoped compatibility command."""
    import voluptuous as vol
    from homeassistant.auth.permissions.const import POLICY_READ
    from homeassistant.components import websocket_api
    from homeassistant.helpers import config_validation as cv, entity_registry as er

    def player_client(hass, connection, msg):
        entity_id = msg["entity_id"]
        if not connection.user.permissions.check_entity(entity_id, POLICY_READ):
            connection.send_error(msg["id"], "unauthorized", "Entity access denied")
            return None
        entity = er.async_get(hass).async_get(entity_id)
        if (entity is None or entity.domain != "media_player"
                or entity.platform != "music_assistant" or not entity.config_entry_id):
            connection.send_error(msg["id"], "not_found", "Music Assistant player unavailable")
            return None
        entry = hass.config_entries.async_get_entry(entity.config_entry_id)
        mass = getattr(getattr(entry, "runtime_data", None), "mass", None)
        if entry is None or entry.domain != "music_assistant" or mass is None:
            connection.send_error(msg["id"], "not_found", "Music Assistant unavailable")
            return None
        return mass

    @websocket_api.websocket_command({
        vol.Required("type"): "nl_radio/spotify_playlist_ids",
        vol.Required("entity_id"): cv.entity_id,
        vol.Required("uris"): vol.All([str], vol.Length(max=500)),
    })
    @websocket_api.async_response
    async def get_spotify_playlist_ids(hass, connection, msg):
        mass = player_client(hass, connection, msg)
        if mass is None:
            return
        try:
            uris = await confirmed_spotify_uris(mass, msg["uris"])
        except Exception:
            # Do not expose server URLs, credentials or provider exceptions.
            connection.send_error(msg["id"], "unknown_error", "Spotify attribution unavailable")
            return
        connection.send_result(msg["id"], {"uris": uris})

    @websocket_api.websocket_command({
        vol.Required("type"): "nl_radio/spotify_playlist_tracks",
        vol.Required("entity_id"): cv.entity_id,
        vol.Required("media_content_id"): vol.All(str, vol.Length(max=150)),
        vol.Required("offset"): vol.All(int, vol.Range(min=0, max=_MAX_TRACKS-1)),
    })
    @websocket_api.async_response
    async def get_spotify_playlist_tracks(hass, connection, msg):
        mass = player_client(hass, connection, msg)
        if mass is None:
            return
        try:
            page = await playlist_track_page(mass, msg["media_content_id"], msg["offset"])
        except Exception:
            connection.send_error(msg["id"], "unknown_error", "Playlist pagination unavailable")
            return
        connection.send_result(msg["id"], page)

    websocket_api.async_register_command(hass, get_spotify_playlist_ids)
    websocket_api.async_register_command(hass, get_spotify_playlist_tracks)

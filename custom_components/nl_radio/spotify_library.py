"""Spotify metadata and explicit playlist edits via Music Assistant."""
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




_SPOTIFY_TRACK = re.compile(
    r"spotify(?:--[A-Za-z0-9_-]+)?://track/[A-Za-z0-9]{22}\Z"
)
_MAX_EDITABLE_PLAYLISTS = 10000


def _editable_spotify_playlist(item) -> bool:
    """Only explicitly editable Spotify library playlists are destinations."""
    uri = getattr(item, "uri", "")
    kind = getattr(item, "media_type", None)
    mappings = tuple(getattr(item, "provider_mappings", None) or ())
    return (
        isinstance(uri, str)
        and bool(_LIBRARY_PLAYLIST.fullmatch(uri))
        and getattr(kind, "value", kind) == "playlist"
        and getattr(item, "provider", None) == "library"
        and str(getattr(item, "item_id", "")) == uri.rsplit("/", 1)[-1]
        and getattr(item, "is_editable", False) is True
        and getattr(item, "available", True) is not False
        and bool(mappings)
        and all(
            _spotify_provider(getattr(mapping, "provider_domain", None))
            or _spotify_provider(getattr(mapping, "provider_instance", None))
            for mapping in mappings
        )
        and any(getattr(mapping, "available", True) is not False for mapping in mappings)
    )


async def editable_spotify_playlists(mass) -> list[dict]:
    """List writable Spotify destinations, not merely followed playlists."""
    if not callable(getattr(mass.music, "add_playlist_tracks", None)):
        raise ValueError("Playlist editing unavailable")
    results = {}
    seen_pages = set()
    async with asyncio.timeout(25):
        for offset in range(0, _MAX_EDITABLE_PLAYLISTS, _PAGE_SIZE):
            page = await mass.music.get_library_playlists(
                limit=_PAGE_SIZE, offset=offset, order_by="sort_name"
            )
            if len(page) > _PAGE_SIZE:
                raise ValueError("Playlist pagination unavailable")
            signature = tuple(getattr(item, "uri", "") for item in page)
            if signature in seen_pages:
                raise ValueError("Playlist pagination repeated")
            seen_pages.add(signature)
            for item in page:
                if _editable_spotify_playlist(item):
                    results[item.uri] = {"uri": item.uri, "name": str(item.name)[:300]}
            if len(page) < _PAGE_SIZE:
                return list(results.values())
    raise ValueError("Playlist listing exceeds safety limit")


async def add_spotify_playlist_track(mass, playlist_uri: str, track_uri: str) -> None:
    """Revalidate current playlist permissions and submit exactly one track."""
    if not _LIBRARY_PLAYLIST.fullmatch(playlist_uri) or not _SPOTIFY_TRACK.fullmatch(track_uri):
        raise ValueError("Invalid playlist or track identifier")
    async with asyncio.timeout(25):
        item = await mass.music.get_item_by_uri(playlist_uri)
        if not _editable_spotify_playlist(item) or item.uri != playlist_uri:
            raise ValueError("Playlist is not an editable Spotify playlist")
        # MA's API expects the library database ID, not a Spotify playlist URI.
        # Both older and newer MA servers may process the write asynchronously.
        await mass.music.add_playlist_tracks(item.item_id, [track_uri])


async def own_queue_snapshot(mass, player_id: str, offset: int = 0):
    """Expose the player's own queue; never resolve another player's group queue."""
    async with asyncio.timeout(15):
        queue = await mass.player_queues.get_active_queue(player_id)
        if queue is None or queue.queue_id != player_id:
            raise ValueError("Own queue unavailable; select the group leader")
        items = await mass.player_queues.get_queue_items(queue.queue_id, limit=100, offset=offset)
    current = getattr(queue, "current_index", None)
    def row(item):
        if item is None:
            return None
        return {"id": str(item.queue_item_id), "name": str(item.name)[:500]}
    return {"current": row(getattr(queue, "current_item", None)), "next": row(getattr(queue, "next_item", None)),
            "items": [dict(row(item), index=offset+i) for i, item in enumerate(items)],
            "current_index": current, "total": queue.items,
            "editable": callable(getattr(mass.player_queues, "move_item", None))
                        and callable(getattr(mass.player_queues, "delete_item", None))}


async def edit_own_queue(mass, player_id: str, item_id: str, index: int, action: str):
    """Recheck the item identity and position before editing an upcoming item."""
    async with asyncio.timeout(15):
        queue = await mass.player_queues.get_active_queue(player_id)
        if queue is None or queue.queue_id != player_id or queue.current_index is None:
            raise ValueError("Queue unavailable")
        if not queue.current_index < index < queue.items:
            raise ValueError("Only upcoming items can be edited")
        if action == "up" and index <= queue.current_index + 1:
            raise ValueError("Cannot move before current track")
        if action == "down" and index >= queue.items - 1:
            raise ValueError("Last item")
        items = await mass.player_queues.get_queue_items(player_id, limit=1, offset=index)
        if len(items) != 1 or items[0].queue_item_id != item_id:
            raise ValueError("Queue changed; reload")
        if action == "remove":
            await mass.player_queues.delete_item(player_id, item_id)
        elif action in {"up", "down", "next"}:
            await mass.player_queues.move_item(player_id, item_id, {"up": -1, "down": 1, "next": 0}[action])
        else:
            raise ValueError("Unsupported action")


async def create_spotify_playlist(mass, name: str):
    """Require strict Spotify provider selection; no fallback to another account/provider."""
    name = name.strip()
    if not name or len(name) > 100:
        raise ValueError("Invalid name")
    async with asyncio.timeout(25):
        item = await mass.music.create_playlist(name, provider_instance_or_domain="spotify",
                                                strict_provider_instance=True)
    if not _is_spotify(item):
        raise ValueError("Spotify playlist not confirmed")
    return {"name": str(item.name)[:100]}


def async_register_spotify_library(hass) -> None:
    """Register read-scoped metadata and administrator-only playlist edits."""
    import voluptuous as vol
    from homeassistant.auth.permissions.const import POLICY_READ, POLICY_CONTROL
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

    def playlist_editor_client(hass, connection, msg):
        # The HA MA integration may use a shared service account. Do not let
        # ordinary player control rights grant writes to that account's library.
        if not connection.user.is_admin or not connection.user.permissions.check_entity(
            msg["entity_id"], POLICY_CONTROL
        ):
            connection.send_error(msg["id"], "unauthorized", "Playlist editing requires administrator access")
            return None
        return player_client(hass, connection, msg)

    @websocket_api.websocket_command({
        vol.Required("type"): "nl_radio/spotify_editable_playlists",
        vol.Required("entity_id"): cv.entity_id,
    })
    @websocket_api.async_response
    async def get_editable_playlists(hass, connection, msg):
        mass = playlist_editor_client(hass, connection, msg)
        if mass is None:
            return
        try:
            rows = await editable_spotify_playlists(mass)
        except Exception:
            connection.send_error(msg["id"], "unknown_error", "Editable Spotify playlists unavailable")
            return
        connection.send_result(msg["id"], {"playlists": rows})

    @websocket_api.websocket_command({
        vol.Required("type"): "nl_radio/spotify_playlist_add_track",
        vol.Required("entity_id"): cv.entity_id,
        vol.Required("playlist_uri"): vol.All(str, vol.Length(max=150)),
        vol.Required("track_uri"): vol.All(str, vol.Length(max=150)),
    })
    @websocket_api.async_response
    async def add_playlist_track(hass, connection, msg):
        mass = playlist_editor_client(hass, connection, msg)
        if mass is None:
            return
        try:
            await add_spotify_playlist_track(mass, msg["playlist_uri"], msg["track_uri"])
        except Exception:
            connection.send_error(msg["id"], "unknown_error", "Playlist edit could not be confirmed")
            return
        connection.send_result(msg["id"], {"submitted": True})

    @websocket_api.websocket_command({
        vol.Required("type"): "nl_radio/spotify_queue",
        vol.Required("entity_id"): cv.entity_id,
        vol.Optional("offset", default=0): vol.All(int, vol.Range(min=0, max=10000)),
    })
    @websocket_api.async_response
    async def get_queue(hass, connection, msg):
        # The underlying client uses a potentially shared MA account.
        mass = playlist_editor_client(hass, connection, msg)
        if mass is None:
            return
        entity = er.async_get(hass).async_get(msg["entity_id"])
        try:
            result = await own_queue_snapshot(mass, entity.unique_id, msg["offset"])
        except Exception:
            connection.send_error(msg["id"], "unknown_error", "Queue unavailable; select its leader")
            return
        connection.send_result(msg["id"], result)

    @websocket_api.websocket_command({
        vol.Required("type"): "nl_radio/spotify_queue_edit",
        vol.Required("entity_id"): cv.entity_id,
        vol.Required("item_id"): vol.All(str, vol.Length(min=1, max=200)),
        vol.Required("index"): vol.All(int, vol.Range(min=0, max=10000)),
        vol.Required("action"): vol.In(["up", "down", "next", "remove"]),
    })
    @websocket_api.async_response
    async def edit_queue(hass, connection, msg):
        mass = playlist_editor_client(hass, connection, msg)
        if mass is None:
            return
        entity = er.async_get(hass).async_get(msg["entity_id"])
        try:
            await edit_own_queue(mass, entity.unique_id, msg["item_id"], msg["index"], msg["action"])
        except Exception:
            connection.send_error(msg["id"], "unknown_error", "Queue edit failed or queue changed")
            return
        connection.send_result(msg["id"], {"submitted": True})

    @websocket_api.websocket_command({
        vol.Required("type"): "nl_radio/spotify_playlist_create",
        vol.Required("entity_id"): cv.entity_id,
        vol.Required("name"): vol.All(str, vol.Length(min=1, max=100)),
    })
    @websocket_api.async_response
    async def create_playlist(hass, connection, msg):
        mass = playlist_editor_client(hass, connection, msg)
        if mass is None:
            return
        try:
            result = await create_spotify_playlist(mass, msg["name"])
        except Exception:
            connection.send_error(msg["id"], "unknown_error", "Spotify playlist creation not confirmed")
            return
        connection.send_result(msg["id"], result)

    websocket_api.async_register_command(hass, get_queue)
    websocket_api.async_register_command(hass, edit_queue)
    websocket_api.async_register_command(hass, create_playlist)
    websocket_api.async_register_command(hass, get_editable_playlists)
    websocket_api.async_register_command(hass, add_playlist_track)
    websocket_api.async_register_command(hass, get_spotify_playlist_ids)
    websocket_api.async_register_command(hass, get_spotify_playlist_tracks)

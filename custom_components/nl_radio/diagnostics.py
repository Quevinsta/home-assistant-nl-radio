"""Diagnostics without personal media-player IDs, account details or tokens."""
from datetime import datetime, timezone
import time


async def async_get_config_entry_diagnostics(hass, config_entry):
    coordinator = config_entry.runtime_data
    now = datetime.now(timezone.utc)
    tracks = coordinator.data or {}
    programmes = coordinator.programmes
    rows = (programmes.data or {}) if programmes else {}
    stations = []
    for s in coordinator.client.stations:
        track = tracks.get(s.id) if coordinator.last_update_success else None
        current = track if track and track.is_current(now) else None
        stations.append({"id": s.id, "provider": s.provider,
                         "metadata_supported": s.provider != "stream_only",
                         "metadata_response": track is not None,
                         "current_track": current is not None,
                         "artwork": bool(current and current.artwork),
                         **coordinator.artwork.status(s, current),
                         "programme_rows": len(rows.get(s.id, ()))})
    return {"music_assistant": {
                "loaded_entries": sum(entry.state.value == "loaded" for entry in hass.config_entries.async_entries("music_assistant")),
                "search": hass.services.has_service("music_assistant", "search"),
                "play_media": hass.services.has_service("music_assistant", "play_media"),
                "get_queue": hass.services.has_service("music_assistant", "get_queue"),
                "transfer_queue": hass.services.has_service("music_assistant", "transfer_queue"),
            },
            "metadata_update_success": coordinator.last_update_success,
            "refresh_interval_seconds": int(coordinator.update_interval.total_seconds()),
            "artwork_cache_entries": len(coordinator.artwork.persistent.snapshot()),
            "artwork_image_cache_bytes": coordinator.image_memory.bytes,
            "artwork_pending": len(coordinator.artwork.pending) + len(coordinator.artwork.inflight),
            "metadata_backoff": [{"provider": provider, "brand": brand,
                                  "retry_in_seconds": max(0, round(until - time.monotonic()))}
                                 for (provider, brand), until in coordinator.client.retry_after.items()
                                 if until > time.monotonic()],
            "stations": stations}

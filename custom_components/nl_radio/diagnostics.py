"""Diagnostics without personal media-player IDs, account details or tokens."""
from datetime import datetime, timezone


async def async_get_config_entry_diagnostics(hass, config_entry):
    coordinator = config_entry.runtime_data
    now = datetime.now(timezone.utc)
    tracks = coordinator.data or {}
    programmes = coordinator.programmes
    rows = (programmes.data or {}) if programmes else {}
    return {"metadata_update_success": coordinator.last_update_success,
            "stations": [{"id": s.id, "provider": s.provider,
                          "metadata_supported": s.provider != "stream_only",
                          "metadata_response": bool(s.id in tracks and coordinator.last_update_success),
                          "current_track": bool(coordinator.last_update_success and (t := tracks.get(s.id)) and t.is_current(now)),
                          "artwork": bool(coordinator.last_update_success and (t := tracks.get(s.id)) and t.is_current(now) and t.artwork),
                          "programme_rows": len(rows.get(s.id, ()))} for s in coordinator.client.stations]}

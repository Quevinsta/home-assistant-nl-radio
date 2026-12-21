"""Conservative registry cleanup for explicitly removed custom radio stations."""
import re

from .const import DOMAIN

_CUSTOM_ID = re.compile(r"custom_[0-9a-f]{20}")
_CUSTOM_ENTITY = re.compile(r"(custom_[0-9a-f]{20})_(stream_url|station_logo)")
_CUSTOM_ENTITY_DOMAINS = {"stream_url": "sensor", "station_logo": "image"}


def removed_custom_registry_entries(entry_id, active_station_ids, entities, devices,
                                    entities_for_device):
    """Plan removals using stable registry IDs, never display names.

    Only the two entity types created by custom stations are eligible.
    Preserve shared devices and devices containing any unrelated entities.
    """
    active = set(active_station_ids)
    removed_entities = []
    for entity in entities:
        match = _CUSTOM_ENTITY.fullmatch(entity.unique_id)
        if (entity.config_entry_id == entry_id and entity.platform == DOMAIN
                and match and match[1] not in active
                and entity.domain == _CUSTOM_ENTITY_DOMAINS[match[2]]):
            removed_entities.append(entity.entity_id)
    removed_ids = set(removed_entities)
    removed_devices = []
    for device in devices:
        if (device.config_entries != {entry_id} or len(device.identifiers) != 1
                or device.connections):
            continue
        domain, station_id = next(iter(device.identifiers))
        if domain != DOMAIN or not _CUSTOM_ID.fullmatch(station_id) or station_id in active:
            continue
        if all(entity.entity_id in removed_ids for entity in entities_for_device(device.id)):
            removed_devices.append(device.id)
    return removed_entities, removed_devices

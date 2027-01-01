"""Shared station device and entity identifiers."""
from datetime import datetime, timezone

from homeassistant.helpers.device_registry import DeviceInfo
from homeassistant.helpers.update_coordinator import CoordinatorEntity

from .const import DOMAIN, Station
from .coordinator import NLRadioCoordinator

class NLRadioEntity(CoordinatorEntity[NLRadioCoordinator]):
    _attr_has_entity_name = True

    def __init__(self, coordinator: NLRadioCoordinator, station: Station, key: str):
        super().__init__(coordinator)
        self.station = station
        self._attr_unique_id = f"{station.id}_{key}"
        self._attr_translation_key = key
        self._attr_device_info = DeviceInfo(
            identifiers={(DOMAIN, station.id)}, name=station.name,
            manufacturer=station.broadcaster, model="Radio station",
            configuration_url=station.website,
        )

    @property
    def track(self):
        return (self.coordinator.data or {}).get(self.station.id)

    @property
    def available(self):
        return bool(self.track and (super().available or self.track.live and self.current))

    @property
    def current(self):
        return self.track if self.track and self.track.is_current(datetime.now(timezone.utc)) else None

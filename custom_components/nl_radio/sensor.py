"""Current-track sensors and static stream URLs."""
from homeassistant.components.sensor import SensorEntity, SensorDeviceClass
from homeassistant.helpers.entity_platform import AddEntitiesCallback

from . import NLRadioEntry
from .entity import NLRadioEntity
from .history import HISTORY_LIMIT

KEYS = ("now_playing", "artist", "title", "album_art", "started_at", "duration", "stream_url")

async def async_setup_entry(hass, entry: NLRadioEntry, async_add_entities: AddEntitiesCallback):
    async_add_entities(NLRadioSensor(entry.runtime_data, station, key)
                       for station in entry.runtime_data.client.stations for key in KEYS)
    async_add_entities(NLRadioHistorySensor(entry.runtime_data, station)
                       for station in entry.runtime_data.client.stations)

class NLRadioSensor(NLRadioEntity, SensorEntity):
    def __init__(self, coordinator, station, key):
        super().__init__(coordinator, station, key)
        self.key = key
        if key == "started_at":
            self._attr_device_class = SensorDeviceClass.TIMESTAMP
        elif key == "duration":
            self._attr_device_class = SensorDeviceClass.DURATION
            self._attr_native_unit_of_measurement = "s"
        self._attr_icon = {"now_playing": "mdi:music", "stream_url": "mdi:radio",
                           "artist": "mdi:account-music", "album_art": "mdi:image"}.get(key)

    @property
    def available(self):
        return True if self.key == "stream_url" else super().available

    @property
    def native_value(self):
        if self.key == "stream_url":
            return self.station.stream_url
        track = self.current
        if not track:
            return None
        return {"now_playing": track.label, "artist": track.artist, "title": track.title,
                "album_art": track.artwork if track.artwork and len(track.artwork) <= 255 else None,
                "started_at": track.started_at, "duration": track.duration}[self.key]

    @property
    def extra_state_attributes(self):
        if self.key == "stream_url":
            return {"station": self.station.name, "station_key": self.station.id, "stream_url": self.station.stream_url}
        if self.key != "now_playing":
            return None
        current = self.current
        track = self.track
        return {
            "station": self.station.name, "station_key": self.station.id,
            "source_station_key": self.station.key,
            "provider": self.station.provider,
            "brand": self.station.brand,
            "stream_url": self.station.stream_url,
            "artist": current.artist if current else None,
            "title": current.title if current else None,
            "album_art": current.artwork if current else None,
            "started_at": current.started_at.isoformat() if current else None,
            "duration": current.duration if current else None,
            "last_reported_track": track.label if track else None,
            "last_reported_at": track.started_at.isoformat() if track and track.started_at else None,
        }


class NLRadioHistorySensor(NLRadioEntity, SensorEntity):
    """Local history stays available regardless of the current source status."""
    _attr_icon = "mdi:playlist-music"
    # The bounded playlist is persisted separately, avoiding repeated large
    # attribute blobs in Home Assistant's recorder database.
    _unrecorded_attributes = frozenset({"tracks"})

    def __init__(self, coordinator, station):
        super().__init__(coordinator, station, "recent_tracks")

    @property
    def available(self):
        return True

    @property
    def native_value(self):
        return len(self.coordinator.history.rows(self.station.id))

    @property
    def extra_state_attributes(self):
        return {"station": self.station.name, "station_key": self.station.id,
                "limit": HISTORY_LIMIT, "tracks": self.coordinator.history.rows(self.station.id)}

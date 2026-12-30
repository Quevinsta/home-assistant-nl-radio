"""Current-track sensors and static stream URLs."""
from homeassistant.components.sensor import SensorEntity, SensorDeviceClass
from homeassistant.helpers.entity_platform import AddEntitiesCallback

from . import NLRadioEntry
from .entity import NLRadioEntity
from .history import HISTORY_LIMIT
from .const import BRAND_NAMES, station_order, visible_media_players
from .station_logos import station_logo
from .station_colors import station_color
from .programmes import SOURCES, current_and_next
from .playback_overview import playback_overview
from datetime import datetime, time, timedelta, timezone

KEYS = ("now_playing", "artist", "title", "album_art", "started_at", "duration", "stream_url")

async def async_setup_entry(hass, entry: NLRadioEntry, async_add_entities: AddEntitiesCallback):
    async_add_entities(NLRadioSensor(entry.runtime_data, station, key)
                       for station in entry.runtime_data.client.stations for key in (("stream_url",) if station.provider == "stream_only" else KEYS))
    async_add_entities(NLRadioHistorySensor(entry.runtime_data, station)
                       for station in entry.runtime_data.client.stations if station.provider != "stream_only")
    async_add_entities([NLRadioListeningSensor(entry), *(NLRadioPlaybackOverviewSensor(entry, key) for key in ("count", "source", "playlist"))])
    if entry.runtime_data.programmes:
        async_add_entities(NLRadioProgrammeSensor(entry.runtime_data.programmes, station, key)
                           for station in entry.runtime_data.programmes.client.stations
                           for key in ("programme", "dj"))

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
            return {"station": self.station.name, "station_key": self.station.id,
                    "stream_url": self.station.stream_url, "nl_radio_kind": "stream",
                    "brand_name": BRAND_NAMES[self.station.brand],
                    "station_order": station_order(self.station),
                    "station_color": station_color(self.station),
                    "station_logo": station_logo(self.station),
                    "metadata_supported": self.station.provider != "stream_only",
                    "programme_supported": self.station.id in SOURCES}
        if self.key != "now_playing":
            return None
        current = self.current
        track = self.track
        return {
            "station": self.station.name, "station_key": self.station.id,
            "nl_radio_kind": "now_playing",
            "broadcast_kind": track.current_broadcast(datetime.now(timezone.utc)) if track and self.available else None,
            "station_color": station_color(self.station),
            "source_station_key": self.station.key,
            "provider": self.station.provider,
            "brand": self.station.brand,
            "stream_url": self.station.stream_url,
            "artist": current.artist if current else None,
            "title": current.title if current else None,
            "album_art": current.artwork if current else None,
            "artwork_key": current.artwork_key if current else None,
            **self.coordinator.artwork.status(self.station, current if self.available else None),
            "station_logo": station_logo(self.station),
            "started_at": current.started_at.isoformat() if current and current.started_at else None,
            "duration": current.duration if current else None,
            "last_reported_track": track.label if track else None,
            "last_reported_at": (track.started_at or track.observed_at).isoformat() if track and (track.started_at or track.observed_at) else None,
            "observed_at": current.observed_at.isoformat() if current and current.observed_at else None,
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
                "nl_radio_kind": "history", "limit": HISTORY_LIMIT, "tracks": self.coordinator.history.rows(self.station.id)}


class NLRadioProgrammeSensor(NLRadioEntity, SensorEntity):
    """Current scheduled programme and presenters for verified programme sources."""
    _unrecorded_attributes = frozenset({"day_schedule", "available_schedule"})

    def __init__(self, coordinator, station, key):
        super().__init__(coordinator, station, key)
        self.key = key
        self._attr_icon = "mdi:radio-tower" if key == "programme" else "mdi:microphone"

    @property
    def available(self):
        return self.coordinator.last_update_success and bool((self.coordinator.data or {}).get(self.station.id))

    @property
    def schedule(self):
        return current_and_next((self.coordinator.data or {}).get(self.station.id, ()), datetime.now(timezone.utc))

    @property
    def native_value(self):
        current, _ = self.schedule
        return (current.title if self.key == "programme" else current.dj) if current else None

    @property
    def extra_state_attributes(self):
        current, following = self.schedule
        return {
            "nl_radio_kind": self.key,
            "station_key": self.station.id,
            "station": self.station.name,
            "source": SOURCES[self.station.id][1],
            "programme": current.title if current else None,
            "description": current.description if current else None,
            "presenters": list(current.presenters) if current else [],
            "started_at": current.start.isoformat() if current else None,
            "ends_at": current.end.isoformat() if current else None,
            "next_programme": following.title if following else None,
            "next_description": following.description if following else None,
            "next_presenters": list(following.presenters) if following else [],
            "next_started_at": following.start.isoformat() if following else None,
            "day_schedule": self.day_schedule if self.key == "programme" else [],
            "available_schedule": self.available_schedule if self.key == "programme" else [],
        }

    @property
    def day_schedule(self):
        from .programmes import NL
        today = datetime.now(timezone.utc).astimezone(NL).date()
        start = datetime.combine(today, time.min, tzinfo=NL)
        end = datetime.combine(today + timedelta(days=1), time.min, tzinfo=NL)
        rows = (self.coordinator.data or {}).get(self.station.id, ())
        return [{"programme": p.title, "presenters": list(p.presenters),
                 "start": p.start.isoformat(), "end": p.end.isoformat()}
                for p in rows if p.start < end and p.end > start][:96]

    @property
    def available_schedule(self):
        from .programmes import NL
        today = datetime.now(timezone.utc).astimezone(NL).date()
        start = datetime.combine(today, time.min, tzinfo=NL)
        end = datetime.combine(today + timedelta(days=7), time.min, tzinfo=NL)
        rows = (self.coordinator.data or {}).get(self.station.id, ())
        return [{"programme": p.title, "presenters": list(p.presenters),
                 "start": p.start.isoformat(), "end": p.end.isoformat()}
                for p in rows if p.start < end and p.end > start][:672]


class NLRadioListeningSensor(SensorEntity):
    _attr_has_entity_name = True
    _attr_translation_key = "listening"
    _attr_icon = "mdi:headphones"
    _attr_native_unit_of_measurement = "s"
    _attr_device_class = SensorDeviceClass.DURATION
    _attr_should_poll = False
    _unrecorded_attributes = frozenset({"stations", "sleep_timers", "active_players", "periods", "listening_history", "visible_media_players"})

    def __init__(self, entry):
        self.coordinator = entry.runtime_data
        self.tracker = self.coordinator.listening
        self._entry = entry
        self._attr_unique_id = f"{entry.entry_id}_listening"

    async def async_added_to_hass(self):
        await super().async_added_to_hass()
        self.tracker.listeners.add(self.async_write_ha_state)
        self.async_on_remove(lambda: self.tracker.listeners.discard(self.async_write_ha_state))
        self.async_on_remove(self.coordinator.async_add_listener(self.async_write_ha_state))

    @property
    def native_value(self):
        return sum(row["seconds"] for row in self.tracker.snapshot().values())

    @property
    def extra_state_attributes(self):
        return {"nl_radio_kind": "listening", "stations": self.tracker.snapshot(),
                "visible_media_players": visible_media_players(self._entry.options),
                "periods": self.tracker.calendar.periods(datetime.now(timezone.utc)),
                "listening_history": self.tracker.calendar.recent(),
                "active_players": self.tracker.meter.active_radio(self.coordinator.data or {},
                    datetime.now(timezone.utc), self.coordinator.last_update_success),
                "sleep_timers": {p: t[0].isoformat() for p, t in self.tracker.timers.items()}}


class NLRadioPlaybackOverviewSensor(SensorEntity):
    """Optional, conservative overview of the configured media players."""
    _attr_has_entity_name = True
    _attr_should_poll = True

    def __init__(self, entry, key):
        self._entry = entry
        self._key = key
        self._attr_unique_id = f"{entry.entry_id}_playback_{key}"
        self._attr_translation_key = f"playback_{key}"
        self._attr_icon = {"count": "mdi:speaker-multiple", "source": "mdi:music", "playlist": "mdi:playlist-music"}[key]
        self._attr_native_value = None

    async def async_update(self):
        coordinator = self._entry.runtime_data
        radio = coordinator.listening.meter.active_radio(coordinator.data or {},
            datetime.now(timezone.utc), coordinator.last_update_success)
        snapshot = playback_overview(self.hass.states.async_all("media_player"),
                                    visible_media_players(self._entry.options), radio)
        self._attr_native_value = snapshot[self._key]

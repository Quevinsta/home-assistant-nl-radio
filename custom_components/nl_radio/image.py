"""Album artwork as a native Home Assistant image entity."""
from datetime import datetime, timezone

from homeassistant.components.image import ImageEntity
from homeassistant.helpers.aiohttp_client import async_get_clientsession

from .entity import NLRadioEntity
from .cover_image import CoverImage, TYPES, ICO_TYPES
from .station_logos import station_logo, safe_logo_url
from pathlib import Path


async def async_setup_entry(hass, entry, async_add_entities):
    async_add_entities(NLRadioImage(hass, entry.runtime_data, station)
                       for station in entry.runtime_data.client.stations if station.provider != "stream_only")
    async_add_entities(NLRadioLogo(hass, entry.runtime_data, station) for station in entry.runtime_data.client.stations)


class NLRadioImage(NLRadioEntity, ImageEntity):
    def __init__(self, hass, coordinator, station):
        NLRadioEntity.__init__(self, coordinator, station, "album_image")
        ImageEntity.__init__(self, hass, verify_ssl=True)
        self._cover = CoverImage(async_get_clientsession(hass), memory=coordinator.image_memory)
        self._refresh()

    def _refresh(self):
        track = self.current
        url = track.artwork if track else None
        if self._cover.update(url, track.artwork_key if track else None):
            self._attr_image_last_updated = datetime.now(timezone.utc)

    @property
    def available(self):
        return super().available and bool(self.current and self._cover.url)

    @property
    def extra_state_attributes(self):
        return {"nl_radio_kind": "album_image", "station_key": self.station.id,
                "station": self.station.name, "artwork_key": self._cover.key}

    async def async_image(self):
        self._refresh()
        url = self._cover.url
        generation = self._cover.generation
        result = await self._cover.fetch()
        if generation != self._cover.generation:
            return None
        if result is None:
            if url and url == self._cover.url:
                self.coordinator.artwork.reject_image(url)
            return None
        data, content_type = result
        self._attr_content_type = content_type
        return data

    def _handle_coordinator_update(self):
        self._refresh()
        super()._handle_coordinator_update()

class NLRadioLogo(NLRadioEntity, ImageEntity):
    """Static station logo; independent of metadata outage."""
    def __init__(self, hass, coordinator, station):
        NLRadioEntity.__init__(self, coordinator, station, "station_logo")
        ImageEntity.__init__(self, hass, verify_ssl=True)
        self._logo = CoverImage(async_get_clientsession(hass), validator=safe_logo_url,
                                types=TYPES | ICO_TYPES, memory=coordinator.image_memory)
        self._logo.update(station_logo(station))
        self._attr_image_last_updated = datetime.now(timezone.utc)
        self._fallback = None

    @property
    def available(self):
        return True

    @property
    def extra_state_attributes(self):
        return {"nl_radio_kind": "station_logo", "station_key": self.station.id,
                "station": self.station.name}

    async def async_image(self):
        result = await self._logo.fetch()
        if result:
            data, kind = result
            self._attr_content_type = kind
            return data
        self._attr_content_type = "image/png"
        if self._fallback is None:
            self._fallback = await self.hass.async_add_executor_job((Path(__file__).parent / "brand" / "icon@2x.png").read_bytes)
        return self._fallback

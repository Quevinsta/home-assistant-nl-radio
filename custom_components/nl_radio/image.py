"""Album artwork as a native Home Assistant image entity."""
from datetime import datetime, timezone

from homeassistant.components.image import ImageEntity
from homeassistant.helpers.aiohttp_client import async_get_clientsession

from .entity import NLRadioEntity
from .cover_image import CoverImage


async def async_setup_entry(hass, entry, async_add_entities):
    async_add_entities(NLRadioImage(hass, entry.runtime_data, station)
                       for station in entry.runtime_data.client.stations if station.provider != "stream_only")


class NLRadioImage(NLRadioEntity, ImageEntity):
    def __init__(self, hass, coordinator, station):
        NLRadioEntity.__init__(self, coordinator, station, "album_image")
        ImageEntity.__init__(self, hass, verify_ssl=True)
        self._cover = CoverImage(async_get_clientsession(hass))
        self._refresh()

    def _refresh(self):
        track = self.current
        url = track.artwork if track else None
        if self._cover.update(url):
            self._attr_image_last_updated = datetime.now(timezone.utc)

    @property
    def available(self):
        return super().available and bool(self.current and self._cover.url)

    @property
    def extra_state_attributes(self):
        return {"nl_radio_kind": "album_image", "station_key": self.station.id,
                "station": self.station.name}

    async def async_image(self):
        self._refresh()
        result = await self._cover.fetch()
        if result is None:
            return None
        data, content_type = result
        self._attr_content_type = content_type
        return data

    def _handle_coordinator_update(self):
        self._refresh()
        super()._handle_coordinator_update()

"""Metadata freshness, not a guarantee of audio playback."""
from homeassistant.components.binary_sensor import BinarySensorEntity

from . import NLRadioEntry
from .entity import NLRadioEntity

async def async_setup_entry(hass, entry: NLRadioEntry, async_add_entities):
    async_add_entities(NLRadioFresh(entry.runtime_data, station, "current_metadata")
                       for station in entry.runtime_data.client.stations if station.provider != "stream_only")

class NLRadioFresh(NLRadioEntity, BinarySensorEntity):
    _attr_icon = "mdi:radio-tower"
    @property
    def is_on(self):
        return self.current is not None


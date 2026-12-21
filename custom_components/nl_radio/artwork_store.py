"""Persist only verified album cover URLs with the existing expiry, not images."""
import logging

from homeassistant.helpers.storage import Store
from homeassistant.exceptions import HomeAssistantError
from homeassistant.core import callback

from .artwork import VerifiedArtworkCache
from .const import DOMAIN

_LOGGER = logging.getLogger(__name__)


def artwork_store(hass, entry_id):
    return Store(hass, 1, f"{DOMAIN}.{entry_id}.artwork")


class PersistentArtwork:
    def __init__(self, hass, entry_id):
        self.store = artwork_store(hass, entry_id)
        self.cache = VerifiedArtworkCache(self.changed)
        self.pending = False
        self.dirty = False

    async def async_load(self):
        try:
            self.cache.restore(await self.store.async_load())
        except (HomeAssistantError, OSError, ValueError):
            _LOGGER.warning("Unable to load cached album artwork links; continuing without cache")

    @callback
    def snapshot(self):
        self.pending = False
        return self.cache.snapshot()

    @callback
    def changed(self):
        self.dirty = True
        if not self.pending:
            self.pending = True
            self.store.async_delay_save(self.snapshot, 60)

    async def async_flush(self):
        if self.dirty:
            try:
                await self.store.async_save(self.snapshot())
                self.dirty = False
            except (HomeAssistantError, OSError, ValueError):
                _LOGGER.warning("Unable to save cached album artwork links")

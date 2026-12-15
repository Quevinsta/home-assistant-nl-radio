"""Home Assistant storage lifecycle for playlist history."""
from homeassistant.helpers.storage import Store
from homeassistant.core import callback

from .const import DOMAIN, STATION_BY_ID
from .history import PlaylistHistory

SAVE_DELAY = 60


def history_store(hass, entry_id):
    return Store(hass, 1, f"{DOMAIN}.{entry_id}.history")


class PersistentHistory:
    def __init__(self, hass, entry_id):
        self.store = history_store(hass, entry_id)
        self.history = PlaylistHistory(STATION_BY_ID)
        self.pending = False
        self.changed = False

    async def async_load(self):
        self.history = PlaylistHistory(STATION_BY_ID, await self.store.async_load())

    @callback
    def _snapshot(self):
        self.pending = False
        return self.history.snapshot()

    @callback
    def update(self, tracks):
        if self.history.update(tracks):
            self.changed = True
            if not self.pending:
                # Schedule once, not on each poll: continuous polling cannot starve writes.
                self.pending = True
                self.store.async_delay_save(self._snapshot, SAVE_DELAY)

    def rows(self, station):
        return self.history.rows(station)

    async def async_flush(self):
        if self.changed:
            await self.store.async_save(self._snapshot())
            self.changed = False

"""Shared polling for all selected stations."""
from datetime import timedelta
import logging

from homeassistant.core import HomeAssistant
from homeassistant.helpers.update_coordinator import DataUpdateCoordinator, UpdateFailed

from .api import MetadataError, Track, RadioClient
from .const import DOMAIN, poll_interval
from .artwork import ArtworkResolver
from .cover_image import ImageMemoryCache

_LOGGER = logging.getLogger(__name__)

class NLRadioCoordinator(DataUpdateCoordinator[dict[str, Track]]):
    def __init__(self, hass: HomeAssistant, client: RadioClient, history, entry, artwork_storage=None):
        super().__init__(hass, _LOGGER, name=DOMAIN,
                         update_interval=timedelta(seconds=poll_interval(entry.options)), config_entry=entry)
        self.client = client
        self.history = history
        self.history_closed = False
        self.artwork_storage = artwork_storage
        self.image_memory = ImageMemoryCache()
        self.artwork = ArtworkResolver(client.session, artwork_storage.cache if artwork_storage else None)
        self.entry = entry

    async def _async_update_data(self) -> dict[str, Track]:
        try:
            tracks = await self.client.fetch()
            if not self.history_closed:
                # The first refresh happens before the listening tracker is ready.
                tracker = getattr(self, "listening", None)
                playing = tracker.meter.player_stations.values() if tracker else ()
                tracks = self.artwork.enrich(tracks, self.client.stations,
                    lambda coro: self.entry.async_create_background_task(self.hass, coro, "nl_radio_artwork"),
                    priority_station_ids=playing)
                self.history.update(tracks)
            return tracks
        except MetadataError as err:
            raise UpdateFailed(str(err)) from err



class NLRadioProgrammeCoordinator(DataUpdateCoordinator):
    """Refresh programme status independently from music and playback."""
    def __init__(self, hass, client, entry):
        super().__init__(hass, _LOGGER, name=f"{DOMAIN}_programmes",
                         update_interval=timedelta(seconds=60), config_entry=entry)
        self.client = client

    async def _async_update_data(self):
        return await self.client.fetch()

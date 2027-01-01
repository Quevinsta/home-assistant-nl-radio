"""Shared polling for all selected stations."""
from dataclasses import replace
from datetime import datetime, timedelta, timezone
import logging

from homeassistant.core import HomeAssistant, callback
from homeassistant.helpers.update_coordinator import DataUpdateCoordinator, UpdateFailed

from .api import MetadataError, Track, RadioClient
from .const import DOMAIN, poll_interval
from .artwork import ArtworkResolver
from .cover_image import ImageMemoryCache
from .live_metadata import merge_live_tracks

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
        self.entry = entry
        self.source_tracks = {}
        self._artwork_update_pending = False
        self.artwork = ArtworkResolver(client.session, artwork_storage.cache if artwork_storage else None,
                                       on_result=self._artwork_ready)

    def _resolved_tracks(self):
        tracker = getattr(self, "listening", None)
        meter = tracker.meter if tracker else None
        tracks = merge_live_tracks(self.source_tracks, meter, datetime.now(timezone.utc))
        tracks = self.artwork.enrich(tracks, self.client.stations,
            lambda coro: self.entry.async_create_background_task(self.hass, coro, "nl_radio_artwork"),
            priority_station_ids=meter.player_stations.values() if meter else ())
        # Preserve provider playlist timing; never persist player proxy tokens
        # or invent song start times for a provisional Music Assistant bridge.
        history_tracks = {}
        for station in self.client.stations:
            raw = self.source_tracks.get(station.id)
            if raw is None:
                continue
            resolved = tracks.get(station.id, raw)
            if (resolved.artist, resolved.title, resolved.started_at, resolved.observed_at) == (raw.artist, raw.title, raw.started_at, raw.observed_at):
                history_tracks[station.id] = replace(raw, artwork=resolved.artwork)
            else:
                history_tracks[station.id] = replace(raw, artwork=None) if station.provider == "mediahuis" else raw
        self.history.update(history_tracks)
        return tracks

    @callback
    def _artwork_ready(self):
        # Coalesce simultaneous completions without requesting another feed poll.
        if not self.history_closed and not self._artwork_update_pending:
            self._artwork_update_pending = True
            self.hass.loop.call_soon(self._publish_live)

    @callback
    def _publish_live(self):
        self._artwork_update_pending = False
        if self.history_closed:
            return
        tracks = self._resolved_tracks()
        if tracks != self.data:
            self.data = tracks
            self.async_update_listeners()

    async def _async_update_data(self) -> dict[str, Track]:
        try:
            self.source_tracks = await self.client.fetch()
            return self._resolved_tracks() if not self.history_closed else self.source_tracks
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

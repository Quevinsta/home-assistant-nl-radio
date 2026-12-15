"""Shared polling for all selected stations."""
from datetime import timedelta
import logging

from homeassistant.core import HomeAssistant
from homeassistant.helpers.update_coordinator import DataUpdateCoordinator, UpdateFailed

from .api import MetadataError, Track, RadioClient
from .const import DOMAIN, POLL_SECONDS

_LOGGER = logging.getLogger(__name__)

class NLRadioCoordinator(DataUpdateCoordinator[dict[str, Track]]):
    def __init__(self, hass: HomeAssistant, client: RadioClient):
        super().__init__(hass, _LOGGER, name=DOMAIN,
                         update_interval=timedelta(seconds=POLL_SECONDS))
        self.client = client

    async def _async_update_data(self) -> dict[str, Track]:
        try:
            return await self.client.fetch()
        except MetadataError as err:
            raise UpdateFailed(str(err)) from err

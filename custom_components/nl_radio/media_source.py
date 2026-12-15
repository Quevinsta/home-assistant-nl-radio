"""Expose selected NL Radio stations as radio-family folders in Media Browser."""
from homeassistant.components.media_player import BrowseError, MediaClass, MediaType
from homeassistant.components.media_source import BrowseMediaSource, MediaSource, MediaSourceItem, PlayMedia, Unresolvable

from .const import DOMAIN, BRAND_NAMES
from .playback import active_stations


async def async_get_media_source(hass):
    return NLRadioMediaSource(hass)


class NLRadioMediaSource(MediaSource):
    name = "NL Radio"

    def __init__(self, hass):
        super().__init__(DOMAIN)
        self.hass = hass

    async def async_browse_media(self, item: MediaSourceItem):
        stations = active_stations(self.hass)
        identifier = item.identifier or ""
        if not identifier:
            children = [self.folder(brand) for brand in BRAND_NAMES
                        if any(s.brand == brand for s in stations)]
            return BrowseMediaSource(
                domain=DOMAIN, identifier=None, media_class=MediaClass.DIRECTORY,
                media_content_type=MediaType.MUSIC, title=self.name, can_play=False,
                can_expand=True, children=children)
        if identifier.startswith("brand/"):
            brand = identifier.removeprefix("brand/")
            matching = [s for s in stations if s.brand == brand]
            if matching:
                return self.folder(brand, [self.station(s) for s in matching])
        raise BrowseError("Radio family not available")

    async def async_resolve_media(self, item: MediaSourceItem):
        identifier = item.identifier or ""
        if identifier.startswith("station/"):
            station_id = identifier.removeprefix("station/")
            for station in active_stations(self.hass):
                if station.id == station_id:
                    return PlayMedia(station.stream_url, "audio/mpeg")
        raise Unresolvable("Radio station not selected")

    @staticmethod
    def folder(brand, children=None):
        return BrowseMediaSource(
            domain=DOMAIN, identifier=f"brand/{brand}", media_class=MediaClass.DIRECTORY,
            media_content_type=MediaType.MUSIC, title=BRAND_NAMES[brand], can_play=False,
            can_expand=True, children=children)

    @staticmethod
    def station(station):
        return BrowseMediaSource(
            domain=DOMAIN, identifier=f"station/{station.id}", media_class=MediaClass.MUSIC,
            media_content_type="audio/mpeg", title=station.name,
            can_play=True, can_expand=False)

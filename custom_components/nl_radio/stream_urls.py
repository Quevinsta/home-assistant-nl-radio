"""Player-specific stream URL formatting, without changing station data."""
from urllib.parse import urlsplit

from .const import STATION_BY_ID

SONOS_RADIO_PREFIX = "x-rincon-mp3radio://"


def playback_url(station, platform):
    """Mark known extensionless MP3 radio streams for native Sonos players."""
    url = station.stream_url
    if platform != "sonos" or STATION_BY_ID.get(station.id) != station:
        return url
    parsed = urlsplit(url)
    path = parsed.path.lower()
    if parsed.scheme not in ("http", "https") or path.endswith(".mp3"):
        return url
    # Mediahuis uses extensionless MP3 mounts; other known MP3 endpoints
    # explicitly end in -mp3, _mp3 or /mp3. Do not guess custom/AAC formats.
    if station.provider == "mediahuis" or station.id in {
        "regional_drechtstad", "regional_1achterhoek", "regional_tukker", "regional_radionl",
    } or path.endswith(("-mp3", "_mp3", "/mp3")):
        return SONOS_RADIO_PREFIX + url
    return url

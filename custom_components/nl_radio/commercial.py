"""Public Triton and Qmusic metadata adapters, without authentication."""
from __future__ import annotations

import asyncio
from datetime import datetime, timezone
import json
from urllib.parse import urlsplit
from xml.etree import ElementTree

import aiohttp

from .artwork import isrc
from .titles import RADIO_538_MOUNTS, format_538_title, format_artist_name, format_station_metadata
from .api import MAX_BYTES, MetadataError, Track, clean_text, parse_time, broadcast_kind, broadcast_marker, latest_timed

TRITON_URL = "https://np.tritondigital.com/public/nowplaying"
QMUSIC_URL = "https://api.qmusic.nl/2.0/tracks/plays"
JOE_URLS = {"joe_nl": "https://api.joe.nl/2.0/tracks/plays",
            "joe_nl_nonstop": "https://api-nonstop.joe.nl/2.0/tracks/plays"}
EMPTY = Track(None, None, None, None, None)


def latest(tracks, now):
    return latest_timed(tracks, now)


def epoch(value, divisor):
    try:
        return datetime.fromtimestamp(int(value) / divisor, timezone.utc)
    except (ValueError, TypeError, OverflowError, OSError):
        return None


def parse_triton(data, mount, now):
    # The source never needs a DTD or entities. Refuse them before XML parsing.
    try:
        source = data.decode("utf-8")
        if "<!DOCTYPE" in source.upper() or "<!ENTITY" in source.upper():
            raise MetadataError("Unexpected XML declaration")
        root = ElementTree.fromstring(source)
    except (ElementTree.ParseError, UnicodeError, ValueError) as err:
        raise MetadataError("Invalid Triton XML") from err
    if root.tag != "nowplaying-info-list":
        raise MetadataError("Unexpected Triton root")
    tracks = []
    for row in root:
        if row.tag != "nowplaying-info" or row.get("mountName") != mount:
            raise MetadataError("Unexpected Triton station")
        event_type = row.get("type")
        if event_type != "track" and not broadcast_marker(event_type):
            continue
        props = {p.get("name"): p.text for p in row.findall("property")}
        artist = clean_text(props.get("track_artist_name"))
        title = clean_text(props.get("cue_title"))
        start = epoch(props.get("cue_time_start"), 1000)
        if start is None:
            start = epoch(row.get("timestamp"), 1)
        try:
            milliseconds = int(props.get("cue_time_duration"))
            duration = (milliseconds + 999) // 1000 if 0 < milliseconds <= 86400000 else None
        except (ValueError, TypeError):
            duration = None
        kind = broadcast_kind(artist, title, event_type)
        if kind and start and start <= now:
            tracks.append(Track(None, None, start, duration, None, broadcast_kind=kind))
        elif not kind and artist and title and start:
            if mount in RADIO_538_MOUNTS:
                artist, title = format_artist_name(artist), format_538_title(title)
            tracks.append(Track(artist, title, start, duration, None, isrc(clean_text(props.get("track_id")))))
    return latest(tracks, now)


def qmusic_art(value):
    if not isinstance(value, str) or not value or len(value) > 1800:
        return None
    if "\\" in value or any(ord(c) < 33 for c in value):
        return None
    if value.startswith("/") and not value.startswith("//"):
        value = "https://cdn-radio.dpgmedia.net" + value
    try:
        u = urlsplit(value)
        if (u.scheme == "https" and u.hostname == "cdn-radio.dpgmedia.net"
                and not u.username and not u.password and u.port in (None, 443)):
            return value
    except ValueError:
        pass
    return None


def parse_qmusic(payload, now, station_id=None):
    if not isinstance(payload, dict) or not isinstance(payload.get("played_tracks"), list):
        raise MetadataError("Invalid Qmusic playlist")
    tracks = []
    for row in payload["played_tracks"]:
        if not isinstance(row, dict):
            continue
        artist = row.get("artist")
        artist = clean_text(artist.get("name")) if isinstance(artist, dict) else None
        title = clean_text(row.get("title"))
        start = parse_time(row.get("played_at"))
        duration = row.get("duration")
        duration = duration if type(duration) is int and 0 < duration <= 86400 else None
        kind = broadcast_kind(artist, title, row.get("type"))
        if kind and start and start <= now:
            tracks.append(Track(None, None, start, duration, None, broadcast_kind=kind))
        elif not kind and artist and title and start:
            artist, title = format_station_metadata(station_id, artist, title)
            tracks.append(Track(artist, title, start, duration, qmusic_art(row.get("thumbnail"))))
    return latest(tracks, now)


class CommercialProvider:
    def __init__(self, session, shared=None):
        self.session = session
        self.shared = shared if shared is not None else asyncio.Semaphore(12)
        self.limit = asyncio.Semaphore(8)

    async def read(self, url, params, content_types):
        try:
            async with self.limit, self.shared, self.session.get(
                url, params=params, timeout=aiohttp.ClientTimeout(total=10),
                headers={"Accept": ", ".join(sorted(content_types))}, allow_redirects=False
            ) as response:
                if response.status != 200:
                    raise MetadataError(f"HTTP {response.status}")
                if response.content_type not in content_types:
                    raise MetadataError("Unexpected metadata content type")
                data = bytearray()
                async for part in response.content.iter_chunked(8192):
                    data.extend(part)
                    if len(data) > MAX_BYTES:
                        raise MetadataError("Metadata response too large")
                return bytes(data)
        except (aiohttp.ClientError, asyncio.TimeoutError, ValueError) as err:
            raise MetadataError("Could not read commercial metadata") from err

    async def fetch(self, brand, stations):
        results = await asyncio.gather(*(self.fetch_station(s) for s in stations),
                                       return_exceptions=True)
        tracks = {}
        for station, result in zip(stations, results):
            if isinstance(result, MetadataError):
                continue
            if isinstance(result, BaseException):
                raise result
            tracks[station.id] = result
        if not tracks:
            raise MetadataError("No station returned metadata")
        return tracks


class TalpaProvider(CommercialProvider):
    async def fetch_station(self, station):
        # Triton's documented history endpoint accepts an unfiltered event request.
        # Keep a small window so unrelated events do not hide the recent track.
        data = await self.read(TRITON_URL, {"mountName": station.key, "numberToFetch": 8},
                               {"text/xml", "application/xml"})
        return parse_triton(data, station.key, datetime.now(timezone.utc))


class QmusicProvider(CommercialProvider):
    async def fetch_station(self, station):
        url = JOE_URLS.get(station.key, QMUSIC_URL)
        data = await self.read(url, {"limit": 2, "_station_id": station.key},
                               {"application/json"})
        try:
            return parse_qmusic(json.loads(data), datetime.now(timezone.utc), station.id)
        except (ValueError, UnicodeError) as err:
            raise MetadataError("Invalid Qmusic JSON") from err


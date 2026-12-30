"""Public NPO playlist adapter; track intervals are Amsterdam local time."""
from datetime import datetime, timedelta, timezone
import asyncio
import json
from urllib.parse import urlsplit
from zoneinfo import ZoneInfo

import aiohttp

from .api import GRACE, MAX_BYTES, MetadataError, Track, clean_text, broadcast_kind, latest_timed

AMSTERDAM = ZoneInfo("Europe/Amsterdam")
ART_HOSTS = {"npo-artistdb.b-cdn.net", "i.scdn.co",
             "assets.componistendb.nporadio4.nl", "media.cdr.nl", "radioimages.npox.nl",
             "www.npoblend.nl"}


def npo_time(value):
    """Treat offsetless source timestamps as Dutch local time, not HA local time.

    Reject ambiguous/nonexistent DST times rather than displaying a false match.
    """
    if not isinstance(value, str):
        return None
    try:
        dt = datetime.fromisoformat(value.replace("Z", "+00:00"))
        if dt.tzinfo:
            return dt.astimezone(timezone.utc)
        a = dt.replace(tzinfo=AMSTERDAM, fold=0)
        b = dt.replace(tzinfo=AMSTERDAM, fold=1)
        if a.utcoffset() != b.utcoffset():
            return None
        return a.astimezone(timezone.utc)
    except (ValueError, OverflowError):
        return None


def npo_art(value):
    if not isinstance(value, str) or len(value) > 2048:
        return None
    try:
        u = urlsplit(value)
        if (u.scheme == "https" and u.hostname in ART_HOSTS
                and not u.username and not u.password and u.port in (None, 443)):
            return value
    except ValueError:
        pass
    return None


def make_track(artist, title, start, end, image, event_type=None):
    artist, title = clean_text(artist), clean_text(title)
    kind = broadcast_kind(artist, title, event_type)
    if (not kind and (not artist or not title)) or start is None or end is None:
        return None
    seconds = (end - start).total_seconds()
    if not 0 < seconds <= 86400:
        return None
    return Track(None if kind else artist, None if kind else title, start, int(seconds),
                 None if kind else npo_art(image), broadcast_kind=kind)


def parse_npo(payload, now):
    if not isinstance(payload, dict) or payload.get("success") is False or not isinstance(payload.get("data"), list):
        raise MetadataError("Invalid NPO playlist")
    tracks = []
    for item in payload["data"]:
        if not isinstance(item, dict):
            continue
        track = make_track(item.get("artist"), item.get("title"),
                           npo_time(item.get("startdatetime")),
                           npo_time(item.get("enddatetime") or item.get("stopdatetime")),
                           item.get("image_url_400x400") or item.get("image_url_200x200"), item.get("type"))
        if track and track.started_at <= (now if track.broadcast_kind else now + GRACE):
            tracks.append(track)
    # A healthy but empty playlist, e.g. talk/news, is not a connection failure.
    return latest_timed(tracks, now)


def parse_blend(payload, now):
    """Blend's public playlist endpoint returns exact times, but no cover art."""
    if not isinstance(payload, dict) or payload.get("success") is not True or not isinstance(payload.get("tracks"), list):
        raise MetadataError("Invalid NPO Blend playlist")
    rows = [{"artist": row.get("artist"), "title": row.get("song"),
             "startdatetime": row.get("from"), "enddatetime": row.get("until"), "type": row.get("type")}
            for row in payload["tracks"] if isinstance(row, dict)]
    return parse_npo({"data": rows}, now)


def blend_url(website, now):
    # The website uses a time-based cache key. Reuse 30-second slots to limit requests.
    local = now.astimezone(AMSTERDAM)
    key = local.replace(second=(local.second // 30) * 30).strftime("%H%M%S")
    return f"{website}api/blendPlaylist/retrieve/3/withoutTimeslots/{key}-0"


class NPOProvider:
    def __init__(self, session, shared=None):
        self.session = session
        self.shared = shared if shared is not None else asyncio.Semaphore(12)

    async def _fetch_station(self, station):
        blend = station.key == "blend"
        url = blend_url(station.website, datetime.now(timezone.utc)) if blend else station.website + "api/tracks"
        try:
            async with self.shared, self.session.get(url, timeout=aiohttp.ClientTimeout(total=12),
                    headers={"Accept": "application/json"},
                    allow_redirects=False) as response:
                if response.status != 200:
                    raise MetadataError(f"NPO HTTP {response.status}")
                if response.content_type != "application/json":
                    raise MetadataError("Unexpected NPO content type")
                data = bytearray()
                async for part in response.content.iter_chunked(8192):
                    data.extend(part)
                    if len(data) > MAX_BYTES:
                        raise MetadataError("NPO response too large")
                now = datetime.now(timezone.utc)
                if blend:
                    return parse_blend(json.loads(data), now)
                return parse_npo(json.loads(data), now)
        except (aiohttp.ClientError, asyncio.TimeoutError, ValueError, UnicodeError) as err:
            raise MetadataError("Could not read NPO metadata") from err

    async def fetch(self, brand, stations):
        results = await asyncio.gather(*(self._fetch_station(s) for s in stations),
                                       return_exceptions=True)
        tracks = {}
        for station, result in zip(stations, results):
            if isinstance(result, MetadataError):
                continue
            if isinstance(result, BaseException):
                raise result
            tracks[station.id] = result
        if not tracks:
            raise MetadataError("No NPO station returned metadata")
        return tracks

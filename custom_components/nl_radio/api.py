"""Small, read-only client for the public music metadata."""
from __future__ import annotations

import asyncio
from dataclasses import dataclass
from datetime import datetime, timedelta, timezone
import hashlib
import json
import time
from urllib.parse import urlsplit

import aiohttp

from .const import API_URL, Station
from collections import defaultdict
from typing import Protocol

MAX_BYTES = 128 * 1024
GRACE = timedelta(seconds=30)

class MetadataError(Exception):
    """API not reachable or unexpected response."""

def clean_text(value: object, limit: int = 255) -> str | None:
    return value.strip()[:limit] or None if isinstance(value, str) else None

def cover_url(value: object) -> str | None:
    if not isinstance(value, str) or len(value) > 2048:
        return None
    try:
        parsed = urlsplit(value)
        if (parsed.scheme == "https" and parsed.hostname == "cdn-metadata.mediahuisradio.nl"
                and not parsed.username and not parsed.password and parsed.port in (None, 443)):
            return value
    except ValueError:
        pass
    return None

def parse_time(value: object) -> datetime | None:
    if not isinstance(value, str):
        return None
    try:
        result = datetime.fromisoformat(value.replace("Z", "+00:00"))
        return result.astimezone(timezone.utc) if result.tzinfo else None
    except (ValueError, OverflowError):
        return None

# Exact labels only: never infer a break from elapsed time or a song title alone.
_BROADCAST_MARKERS = {
    "news": "news", "nieuws": "news", "nieuwsbulletin": "news",
    "news bulletin": "news", "nos nieuws": "news", "nos journaal": "news",
    "anp nieuws": "news",
    "ad": "advertising", "advertisement": "advertising", "advertising": "advertising",
    "commercial": "advertising", "commercial break": "advertising", "ad break": "advertising",
    "adbreak": "advertising", "reclame": "advertising", "reclameblok": "advertising",
    "jingle": "jingle",
}


def broadcast_marker(value):
    """Recognize only explicit, whole metadata labels."""
    return _BROADCAST_MARKERS.get(" ".join(value.casefold().split())) if isinstance(value, str) else None


def broadcast_kind(artist, title, event_type=None):
    """Prefer a structured event type; otherwise require an unambiguous label."""
    if kind := broadcast_marker(event_type):
        return kind
    a, t = broadcast_marker(artist), broadcast_marker(title)
    if t and (not artist or a == t):
        return t
    if a and not title:
        return a
    return None


@dataclass(frozen=True)
class Track:
    artist: str | None
    title: str | None
    started_at: datetime | None
    duration: int | None
    artwork: str | None
    recording_id: str | None = None
    observed_at: datetime | None = None
    broadcast_kind: str | None = None
    live: bool = False
    player_image: tuple[str, str] | None = None

    @property
    def label(self) -> str | None:
        return " – ".join(filter(None, (self.artist, self.title)))[:255] or None

    @property
    def artwork_key(self) -> str | None:
        """Bind artwork to the same recording and URL in independent entities."""
        if not (self.artist and self.title and (self.artwork or self.player_image)):
            return None
        # A provider timing update must not invalidate the same MA cover.
        if self.player_image:
            identity = ("music_assistant", self.artist.casefold().strip(),
                        self.title.casefold().strip(), self.player_image)
        else:
            identity = (self.artist, self.title, self.recording_id,
                        self.started_at.isoformat() if self.started_at else None, self.artwork)
        return hashlib.sha256(json.dumps(identity, ensure_ascii=False).encode()).hexdigest()

    def is_current(self, now: datetime) -> bool:
        if self.broadcast_kind:
            return False
        if self.artist and self.title and self.observed_at and self.started_at is None and self.duration is None:
            return self.observed_at <= now <= self.observed_at + timedelta(seconds=95)
        if not (self.artist and self.title and self.started_at and self.duration):
            return False
        try:
            return self.started_at - GRACE <= now <= self.started_at + timedelta(seconds=self.duration) + GRACE
        except OverflowError:
            return False

    def current_broadcast(self, now: datetime) -> str | None:
        """A non-music event must have a verified time window or fresh ICY observation."""
        if self.broadcast_kind not in {"news", "advertising", "jingle"}:
            return None
        if self.observed_at and self.started_at is None and self.duration is None:
            return self.broadcast_kind if self.observed_at <= now <= self.observed_at + timedelta(seconds=95) else None
        if self.started_at is None or not self.duration:
            return None
        try:
            # Unlike music, don't extend explicitly timed breaks into adjacent items.
            return self.broadcast_kind if self.started_at <= now < self.started_at + timedelta(seconds=self.duration) else None
        except OverflowError:
            return None


def latest_timed(tracks, now):
    """Preserve normal song grace, but don't replace a confirmed break with a future song."""
    candidates = [t for t in tracks if t.started_at and t.started_at <= now + GRACE]
    if not candidates:
        return Track(None, None, None, None, None)
    latest = max(candidates, key=lambda t: (t.started_at, bool(t.broadcast_kind)))
    actual = max((t for t in candidates if t.started_at <= now),
                 key=lambda t: (t.started_at, bool(t.broadcast_kind)), default=None)
    if latest.started_at > now and actual and actual.current_broadcast(now):
        return actual
    return latest


def parse_payload(payload: object, stations: tuple[Station, ...]) -> dict[str, Track]:
    if not isinstance(payload, dict):
        raise MetadataError("Expected an object of stations")
    result = {}
    for station in stations:
        item = payload.get(station.key)
        if not isinstance(item, dict) or item.get("stationKey") != station.key:
            continue
        if not any(field in item for field in ("artist", "title", "createdAt")):
            continue
        duration = item.get("duration")
        artist, title = clean_text(item.get("artist")), clean_text(item.get("title"))
        kind = broadcast_kind(artist, title, item.get("type"))
        result[station.id] = Track(
            None if kind else artist, None if kind else title,
            parse_time(item.get("createdAt")),
            duration if type(duration) is int and 0 < duration <= 86400 else None,
            None if kind else cover_url(item.get("albumArt")),
            broadcast_kind=kind,
        )
    if not result:
        raise MetadataError("No recognized station metadata")
    return result

class MediahuisProvider:
    def __init__(self, session: aiohttp.ClientSession, shared=None):
        self.session = session
        self.shared = shared if shared is not None else asyncio.Semaphore(12)

    async def fetch(self, brand: str, stations: tuple[Station, ...]) -> dict[str, Track]:
        params = {"stations": ",".join(s.key for s in stations), "brand": brand}
        try:
            async with self.shared, self.session.get(API_URL, params=params,
                    timeout=aiohttp.ClientTimeout(total=12),
                    headers={"Accept": "application/json"}, allow_redirects=False) as response:
                if response.status != 200:
                    raise MetadataError(f"HTTP {response.status}")
                if response.content_type != "application/json":
                    raise MetadataError("Expected JSON")
                data = bytearray()
                async for part in response.content.iter_chunked(8192):
                    data.extend(part)
                    if len(data) > MAX_BYTES:
                        raise MetadataError("Metadata response too large")
                return parse_payload(json.loads(data), stations)
        except (aiohttp.ClientError, asyncio.TimeoutError, ValueError, UnicodeError) as err:
            raise MetadataError("Could not read metadata") from err

class Provider(Protocol):
    async def fetch(self, brand: str, stations: tuple[Station, ...]) -> dict[str, Track]: ...

class StreamOnlyProvider:
    """Static streams; deliberately expose no fabricated music metadata."""
    async def fetch(self, brand, stations):
        return {s.id: Track(None, None, None, None, None) for s in stations}


class RadioClient:
    """Provider-specific bounded polling; failures stay isolated."""
    def __init__(self, session, stations: tuple[Station, ...]):
        self.stations = stations
        self.session = session
        from .npo import NPOProvider
        from .commercial import TalpaProvider, QmusicProvider
        from .regional import RegionalProvider
        from .local_metadata import LocalMetadataProvider
        shared = asyncio.Semaphore(12)
        self.shared = shared
        self.failures = {}
        self.retry_after = {}
        triton = TalpaProvider(session, shared)
        dpg = QmusicProvider(session, shared)
        self.providers: dict[str, Provider] = {
            "mediahuis": MediahuisProvider(session, shared), "npo": NPOProvider(session, shared),
            "talpa": triton, "triton": triton, "qmusic": dpg, "joe": dpg, "stream_only": StreamOnlyProvider(), "regional_icy": RegionalProvider(session, shared),
            "local_html": LocalMetadataProvider(session, shared),
        }

    async def fetch(self) -> dict[str, Track]:
        groups = defaultdict(list)
        for station in self.stations:
            groups[(station.provider, station.brand)].append(station)
        async def fetch_group(provider, brand, stations):
            backend = self.providers.get(provider)
            if backend is None:
                raise MetadataError("Unknown metadata provider")
            key = (provider, brand)
            if self.retry_after.get(key, 0) > time.monotonic():
                return {}
            try:
                result = await backend.fetch(brand, tuple(stations))
            except MetadataError:
                result = {}
            if result:
                self.failures.pop(key, None)
                self.retry_after.pop(key, None)
            else:
                failures = min(self.failures.get(key, 0) + 1, 5)
                self.failures[key] = failures
                if failures >= 2:
                    self.retry_after[key] = time.monotonic() + min(300, 30 * (2 ** (failures - 1)))
            return result

        results = await asyncio.gather(*(
            fetch_group(provider, brand, stations)
            for (provider, brand), stations in groups.items()
        ), return_exceptions=True)
        tracks = {}
        for result in results:
            if isinstance(result, MetadataError):
                continue
            if isinstance(result, BaseException):
                raise result
            tracks.update(result)
        has_metadata = any(s.provider != "stream_only" for s in self.stations)
        if not tracks or (has_metadata and not any(s.id in tracks for s in self.stations if s.provider != "stream_only")):
            raise MetadataError("No selected stations returned metadata")
        return tracks


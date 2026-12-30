"""Bounded ICY metadata samples from verified regional radio streams."""
import asyncio
import re
import time
from datetime import datetime, timezone

import aiohttp

from .api import Track, clean_text, broadcast_marker, broadcast_kind
from .titles import format_538_title, format_artist_name
from dataclasses import replace

# Strictly limited to streams whose artist-title order has been verified live.
MAX_INTERVAL = 32768
REFRESH = 60
EMPTY = Track(None, None, None, None, None)


def parse_icy(data, observed_at):
    try:
        text = data.rstrip(b'\x00').decode('utf-8')
    except UnicodeDecodeError:
        text = data.rstrip(b'\x00').decode('latin-1')
    match = re.fullmatch(r"StreamTitle='(.*?)';(?:StreamUrl='[^']*';)?", text, re.S)
    if not match:
        return EMPTY
    label = match[1].strip()
    if any(ord(c) < 32 for c in label) or len(label) > 512:
        return EMPTY
    if kind := broadcast_marker(label):
        return Track(None, None, None, None, None, observed_at=observed_at, broadcast_kind=kind)
    if label.count(' - ') != 1:
        return EMPTY
    artist, title = (clean_text(s) for s in label.split(' - ', 1))
    kind = broadcast_kind(artist, title)
    if not kind and artist and artist.casefold().startswith(('radio ', 'omroep ')):
        kind = broadcast_marker(title)
    if kind:
        return Track(None, None, None, None, None, observed_at=observed_at, broadcast_kind=kind)
    if not artist or not title or any(x.casefold().startswith(('radio ', 'omroep ', 'nu:', 'reclame', 'nieuws', 'jingle')) for x in (artist, title)):
        return EMPTY
    return Track(artist, title, None, None, None, observed_at=observed_at)


class RegionalProvider:
    def __init__(self, session, shared=None):
        self.session = session
        self.shared = shared if shared is not None else asyncio.Semaphore(12)
        self.cache = {}
        self.lock = asyncio.Semaphore(3)

    async def _fetch(self, station):
        if (cached := self.cache.get(station.id)) and time.monotonic()-cached[0] < REFRESH:
            return station.id, cached[1]
        track = None
        try:
            async with self.lock, self.shared:
                async with self.session.get(station.stream_url, headers={'Icy-MetaData':'1'},
                                            timeout=aiohttp.ClientTimeout(total=10), allow_redirects=False) as response:
                    if response.status != 200 or not response.content_type.startswith('audio/'):
                        raise ValueError('Not an audio stream')
                    interval = int(response.headers.get('icy-metaint', '0'))
                    if not 0 < interval <= MAX_INTERVAL:
                        raise ValueError('Missing or excessive ICY metadata interval')
                    track = EMPTY
                    # Read only one or two small blocks, never relay/store audio.
                    for _ in range(2):
                        await response.content.readexactly(interval)
                        length = (await response.content.readexactly(1))[0] * 16
                        if length:
                            data = await response.content.readexactly(length)
                            track = parse_icy(data, datetime.now(timezone.utc))
                            if station.id == "regional_joy":
                                if (track.artist or "").casefold() == "joy radio":
                                    track = EMPTY
                                elif track.title:
                                    track = replace(track, artist=format_artist_name(track.artist), title=format_538_title(track.title))
                            break
        except (aiohttp.ClientError, asyncio.TimeoutError, asyncio.IncompleteReadError, ValueError):
            pass
        self.cache[station.id] = (time.monotonic(), track)
        return station.id, track

    async def fetch(self, brand, stations):
        return {key: track for key, track in await asyncio.gather(*(self._fetch(s) for s in stations)) if track is not None}

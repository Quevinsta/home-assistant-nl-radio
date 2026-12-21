"""Non-blocking, bounded enrichment of tracks without trusted artwork."""
from __future__ import annotations

import asyncio
from collections import OrderedDict
from dataclasses import replace
from datetime import datetime, timezone
import json
import re
import time
import unicodedata
from urllib.parse import urlsplit

import aiohttp

TALPA_BRANDS = frozenset({"538", "radio10", "sky", "noordzee"})
TALPA_ART = "https://img.talparad.io/tracks/"
MB = "https://musicbrainz.org/ws/2/recording"
CAA = "https://coverartarchive.org/release-group/"
UA = "NLRadio/0.1.0 (https://github.com/Quevinsta/home-assistant-nl-radio)"
ISRC = re.compile(r"[A-Z]{2}[A-Z0-9]{3}[0-9]{7}\Z")
UUID = re.compile(r"[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}\Z")
STATION_LOGOS = {
    "TLPSTR17": "https://images.ctfassets.net/r4m7wjlnqcgy/5QwlO5ajslxoBsO6dJJXf2/0fc021b0243f1a249c6392716946ad8b/thumb-radio-noordzee-image.jpg",
    "RADIO538": "https://ctfimages.talparad.io/2AIuJh6rcNAFWaDbH3cKEg/2048835da3011e2b76633a94bf56c558/538_512x512.jpg?f=center&fit=fill",
    "TLPSTR13": "https://ctfimages.talparad.io/2AIuJh6rcNAFWaDbH3cKEg/2048835da3011e2b76633a94bf56c558/538_512x512.jpg?f=center&fit=fill",
    "TLPSTR16": "https://ctfimages.talparad.io/2AIuJh6rcNAFWaDbH3cKEg/2048835da3011e2b76633a94bf56c558/538_512x512.jpg?f=center&fit=fill",
    "TLPSTR21": "https://ctfimages.talparad.io/2AIuJh6rcNAFWaDbH3cKEg/2048835da3011e2b76633a94bf56c558/538_512x512.jpg?f=center&fit=fill",
    "TLPSTR06": "https://ctfimages.talparad.io/2AIuJh6rcNAFWaDbH3cKEg/2048835da3011e2b76633a94bf56c558/538_512x512.jpg?f=center&fit=fill",
    "TLPSTR11": "https://ctfimages.talparad.io/2AIuJh6rcNAFWaDbH3cKEg/2048835da3011e2b76633a94bf56c558/538_512x512.jpg?f=center&fit=fill",
    "TLPSTR08": "https://ctfimages.talparad.io/2AIuJh6rcNAFWaDbH3cKEg/2048835da3011e2b76633a94bf56c558/538_512x512.jpg?f=center&fit=fill",
    "TLPSTR29": "https://ctfimages.talparad.io/2AIuJh6rcNAFWaDbH3cKEg/2048835da3011e2b76633a94bf56c558/538_512x512.jpg?f=center&fit=fill",
    "TLPSTR19": "https://ctfimages.talparad.io/2AIuJh6rcNAFWaDbH3cKEg/2048835da3011e2b76633a94bf56c558/538_512x512.jpg?f=center&fit=fill",
    "TLPSTR01": "https://ctfimages.talparad.io/2AIuJh6rcNAFWaDbH3cKEg/2048835da3011e2b76633a94bf56c558/538_512x512.jpg?f=center&fit=fill",
    "OWR_WORLD_RADIO_NL": "https://ctfimages.talparad.io/6prAfvAVjCvLPZoC7aj73o/1f8b130074bb742e334ee123599ceb3f/2025-538-Station-tile-538-Tomorrowland-DAB-1200x1200.png?f=center&fit=fill",
    "TLPSTR09": "https://ctfimages.talparad.io/2AIuJh6rcNAFWaDbH3cKEg/2048835da3011e2b76633a94bf56c558/538_512x512.jpg?f=center&fit=fill",
    "RADIO10": "https://ctfimages.talparad.io/4Gnhj4FCc4FPeSRqzBHI2m/c17188d025b819b24eebe332078a568a/Radio_10_512x512.jpg?f=center&fit=fill",
    "TLPSTR18": "https://ctfimages.talparad.io/7h8JG6sZK773A3hlCe7RdA/18e9e8f1e4e7ef76965338fd3162b1ce/60-s_-_70-s_512x512.jpg?f=center&fit=fill",
    "TLPSTR20": "https://ctfimages.talparad.io/74MQP8JIxgk0Lzx26lgqil/fe48e413eed1031b4282de9bb3d5e205/80-s_Hits_512x512.jpg?f=center&fit=fill",
    "TLPSTR04": "https://ctfimages.talparad.io/3jTv7g44WFmA9ijbQsHTGy/bd7a071cb51e0cd202c45c231a5450b8/R10-Tile-Item-zonder-tekst-1080x1080.png?f=center&fit=fill",
    "TLPSTR22": "https://ctfimages.talparad.io/61OFczsALVho22OwlBoPjN/4c9bacf107278a3fb6029275baecdf54/90-s_hits_512x512.jpg?f=center&fit=fill",
    "TLPSTR24": "https://ctfimages.talparad.io/7IYaHh8rFNTsTqyytOL7AW/d2ae9522ec05281dc62913f8540a8aa8/Top_4000_512x512.jpg?f=center&fit=fill",
    "TLPSTR23": "https://ctfimages.talparad.io/1hGprzgtoOcwOZwBjeHuIX/e6b746a51371ad41103d77dc22c04f4e/Disco_Classics_512x512.jpg?f=center&fit=fill",
    "TLPSTR15": "https://ctfimages.talparad.io/5HYnzuxMXkQP8qIvsHNkWh/9e86427b693d53d3bd29fca61a2fae39/Non-stop_512x512.jpg?f=center&fit=fill",
    "SKYRADIO": "https://ctfimages.talparad.io/THnBtZH5I5RABCOp9WPpI/0d5fa4e65d6fd1e3e9d349088fecaed3/Sky_radio_-_512x512.jpg?f=center&fit=fill",
    "SRGSTR28": "https://ctfimages.talparad.io/THnBtZH5I5RABCOp9WPpI/0d5fa4e65d6fd1e3e9d349088fecaed3/Sky_radio_-_512x512.jpg?f=center&fit=fill",
    "SRGSTR04": "https://ctfimages.talparad.io/THnBtZH5I5RABCOp9WPpI/0d5fa4e65d6fd1e3e9d349088fecaed3/Sky_radio_-_512x512.jpg?f=center&fit=fill",
    "SRGSTR03": "https://ctfimages.talparad.io/THnBtZH5I5RABCOp9WPpI/0d5fa4e65d6fd1e3e9d349088fecaed3/Sky_radio_-_512x512.jpg?f=center&fit=fill",
    "SRGSTR24": "https://ctfimages.talparad.io/THnBtZH5I5RABCOp9WPpI/0d5fa4e65d6fd1e3e9d349088fecaed3/Sky_radio_-_512x512.jpg?f=center&fit=fill",
    "SRGSTR15": "https://ctfimages.talparad.io/THnBtZH5I5RABCOp9WPpI/0d5fa4e65d6fd1e3e9d349088fecaed3/Sky_radio_-_512x512.jpg?f=center&fit=fill",
    "SRGSTR08": "https://ctfimages.talparad.io/7k9kqPBvIEpKXgcm1yl866/67d231e9eb3e0191a184cf07ea251adf/MicrosoftTeams-image__42_.png?f=center&fit=fill",
    "SRGSTR07": "https://ctfimages.talparad.io/THnBtZH5I5RABCOp9WPpI/0d5fa4e65d6fd1e3e9d349088fecaed3/Sky_radio_-_512x512.jpg?f=center&fit=fill",
    "SRGSTR05": "https://ctfimages.talparad.io/THnBtZH5I5RABCOp9WPpI/0d5fa4e65d6fd1e3e9d349088fecaed3/Sky_radio_-_512x512.jpg?f=center&fit=fill",
    "SRGSTR01": "https://ctfimages.talparad.io/THnBtZH5I5RABCOp9WPpI/0d5fa4e65d6fd1e3e9d349088fecaed3/Sky_radio_-_512x512.jpg?f=center&fit=fill"
}
CACHE_LIMIT = 1024
POSITIVE_TTL = 86400
NEGATIVE_TTL = 3600
RETRY_TTL = 120
# Shared across entries, to respect MusicBrainz's one-request-per-second policy.
_mb_lock = asyncio.Lock()
_mb_next = 0.0
_mb_cooldown = 0.0


def isrc(value):
    return value.upper() if isinstance(value, str) and ISRC.fullmatch(value.upper()) else None


def normal(value):
    return " ".join(unicodedata.normalize("NFKC", value or "").casefold().split())


# Confirmed source-side mismatches. Match the exact recording and cover path,
# not the whole artist or URL: a different track can legitimately use that cover.
KNOWN_BAD_MEDIAHUIS = frozenset({
    ("america", "a horse with no name",
     "/metadata/covers/bd3e5c70-925e-467d-8556-d1eb15e7431f.jpg"),
})


def mediahuis_cover_path(url):
    if not isinstance(url, str):
        return None
    try:
        parts = urlsplit(url)
        if (parts.scheme == "https" and parts.hostname == "cdn-metadata.mediahuisradio.nl"
                and not parts.username and not parts.password and parts.port in (None, 443)):
            return parts.path
    except ValueError:
        pass
    return None


def known_bad_mediahuis_cover(artist, title, url):
    return (normal(artist), normal(title), mediahuis_cover_path(url)) in KNOWN_BAD_MEDIAHUIS


def query_escape(value):
    return re.sub(r'([+\-!(){}\[\]^"~*?:\\/|&])', r"\\\1", value)


def key_for(station, track):
    return (station.brand if station.brand in TALPA_BRANDS else "", isrc(track.recording_id),
            normal(track.artist), normal(track.title))


def release_groups(payload, track):
    """Only high-confidence matches, exact title + artist, or verified ISRC."""
    if not isinstance(payload, dict) or not isinstance(payload.get("recordings"), list):
        return []
    matches = []
    code = isrc(track.recording_id)
    for row in payload["recordings"][:5]:
        if not isinstance(row, dict) or normal(row.get("title") if isinstance(row.get("title"), str) else "") != normal(track.title):
            continue
        credits = row.get("artist-credit", [])
        if not isinstance(credits, list) or not credits or not all(isinstance(c, dict) for c in credits):
            continue
        artist = "".join(str(c.get("name", "")) + str(c.get("joinphrase", "")) for c in credits)
        if normal(artist) != normal(track.artist):
            continue
        if code:
            codes = row.get("isrcs", [])
            if not isinstance(codes, list) or code not in codes:
                continue
        elif row.get("score") != 100:
            continue
        releases = row.get("releases", [])
        if not isinstance(releases, list):
            continue
        for release in releases[:12]:
            if not isinstance(release, dict):
                continue
            group = release.get("release-group")
            if not isinstance(group, dict) or group.get("primary-type") not in {"Album", "Single", "EP"}:
                continue
            # A matching recording may occur on an unrelated artist's
            # compilation. Do not select those release groups.
            if "Compilation" in (group.get("secondary-types") or []):
                continue
            release_credits = release.get("artist-credit")
            if release_credits is not None:
                if not isinstance(release_credits, list) or not all(isinstance(c, dict) for c in release_credits):
                    continue
                release_artist = "".join(str(c.get("name", "")) + str(c.get("joinphrase", "")) for c in release_credits)
                if normal(release_artist) != normal(track.artist):
                    continue
            ident = group.get("id")
            if isinstance(ident, str) and UUID.fullmatch(ident) and ident not in matches:
                matches.append(ident)
    # Avoid a long chain of image requests.
    return matches[:2]


class ArtworkResolver:
    def __init__(self, session):
        self.session = session
        self.cache = OrderedDict()
        self.pending = {}
        self.failed_urls = OrderedDict()
        # Bounded map of CDN image paths to observed artists (None = collision).
        # One album can cover multiple songs by the same artist.
        self.mediahuis_artists = OrderedDict()
        self.worker = None

    def reject_image(self, url):
        """A native artwork entity could not load this image. Retry after cooldown."""
        if not url:
            return
        self.failed_urls[url] = time.monotonic() + 300
        self.failed_urls.move_to_end(url)
        while len(self.failed_urls) > CACHE_LIMIT:
            self.failed_urls.popitem(last=False)

    def rejected(self, url):
        return bool(url and self.failed_urls.get(url, 0) > time.monotonic())

    def _observe_mediahuis(self, tracks, stations, now):
        """Detect a reused opaque cover across different artists before rendering."""
        for station in stations:
            track = tracks.get(station.id)
            if (station.provider != "mediahuis" or not track or not track.is_current(now)
                    or known_bad_mediahuis_cover(track.artist, track.title, track.artwork)):
                continue
            path = mediahuis_cover_path(track.artwork)
            if not path:
                continue
            artist = normal(track.artist)
            if path not in self.mediahuis_artists:
                self.mediahuis_artists[path] = artist
            elif self.mediahuis_artists[path] != artist:
                self.mediahuis_artists[path] = None
            self.mediahuis_artists.move_to_end(path)
            while len(self.mediahuis_artists) > CACHE_LIMIT:
                self.mediahuis_artists.popitem(last=False)

    def _suspect_mediahuis(self, track):
        path = mediahuis_cover_path(track.artwork)
        return (known_bad_mediahuis_cover(track.artist, track.title, track.artwork)
                or (path in self.mediahuis_artists and self.mediahuis_artists[path] is None))

    def enrich(self, tracks, stations, schedule, now=None):
        """Return promptly; await no HTTP during metadata refresh."""
        if self.session is None:
            return tracks
        now = now or datetime.now(timezone.utc)
        self.pending = {}
        result = dict(tracks)
        stations = tuple(stations)
        self._observe_mediahuis(tracks, stations, now)
        for station in stations:
            track = tracks.get(station.id)
            if not track or not track.is_current(now):
                continue
            # Native artwork is preferred; only an observed conflict or a
            # confirmed bad association warrants independent lookup.
            suspect = station.provider == "mediahuis" and self._suspect_mediahuis(track)
            if track.artwork and not suspect and not self.rejected(track.artwork):
                continue
            if track.artwork:
                track = replace(track, artwork=None)
                result[station.id] = track
            key = key_for(station, track)
            cached = self.cache.get(key)
            if cached and cached[0] > time.monotonic() and not self.rejected(cached[1]):
                self.cache.move_to_end(key)
                if cached[1]:
                    result[station.id] = replace(track, artwork=cached[1])
            else:
                self.pending[key] = track
        if self.pending and (self.worker is None or self.worker.done()):
            self.worker = schedule(self._work())
        return result

    async def close(self):
        self.pending.clear()
        if self.worker and not self.worker.done():
            self.worker.cancel()
            await asyncio.gather(self.worker, return_exceptions=True)

    async def _work(self):
        while self.pending:
            batch = list(self.pending.items())[:4]
            for key, _ in batch:
                self.pending.pop(key, None)
            await asyncio.gather(*(self._cache_one(key, track) for key, track in batch))
            for key, _ in batch:
                self.pending.pop(key, None)

    async def _cache_one(self, key, track):
        try:
            url = await self.lookup(key, track)
            ttl = POSITIVE_TTL if url else NEGATIVE_TTL
        except (aiohttp.ClientError, asyncio.TimeoutError, ValueError, UnicodeError):
            url, ttl = None, RETRY_TTL
        self.cache[key] = (time.monotonic() + ttl, url)
        self.cache.move_to_end(key)
        while len(self.cache) > CACHE_LIMIT:
            self.cache.popitem(last=False)

    async def image_exists(self, url, *, redirect=False):
        async with self.session.head(url, timeout=aiohttp.ClientTimeout(total=6),
                                     allow_redirects=redirect) as response:
            if response.status == 404:
                return False
            if response.status == 200:
                return response.content_type in {"image/jpeg", "image/png", "image/webp"}
            raise ValueError(f"Image source HTTP {response.status}")

    async def lookup(self, key, track):
        brand, code, _, _ = key
        if brand and code:
            url = TALPA_ART + code + ".jpg"
            try:
                if not self.rejected(url) and await self.image_exists(url):
                    return url
            except (aiohttp.ClientError, asyncio.TimeoutError, ValueError):
                # Artwork source failure must not block other sources.
                pass
        query = (f'isrc:{code}' if code else
                 f'recording:"{query_escape(track.title)}" AND artist:"{query_escape(track.artist)}"')
        global _mb_next, _mb_cooldown
        async with _mb_lock:
            if time.monotonic() < _mb_cooldown:
                raise ValueError("MusicBrainz cooling down")
            await asyncio.sleep(max(0, _mb_next - time.monotonic()))
            _mb_next = time.monotonic() + 1.1
            async with self.session.get(MB, params={"query": query, "fmt": "json", "limit": 5},
                                        headers={"User-Agent": UA}, allow_redirects=False,
                                        timeout=aiohttp.ClientTimeout(total=8)) as response:
                if response.status in (429, 503):
                    _mb_cooldown = time.monotonic() + 60
                if response.status != 200 or response.content_type != "application/json":
                    raise ValueError("MusicBrainz unavailable")
                data = bytearray()
                async for part in response.content.iter_chunked(8192):
                    data.extend(part)
                    if len(data) > 262144:
                        raise ValueError("MusicBrainz response too large")
                payload = json.loads(data)
        for group in release_groups(payload, track):
            url = CAA + group + "/front-250"
            if self.rejected(url):
                continue
            # CAA redirects to Internet Archive; only send the fixed public URL
            # to clients when CAA confirms that a cover is present.
            async with self.session.head(url, timeout=aiohttp.ClientTimeout(total=6),
                                         allow_redirects=False, headers={"User-Agent": UA}) as response:
                if response.status in (301, 302, 307, 308):
                    location = urlsplit(response.headers.get("Location", ""))
                    if (location.scheme in {"http", "https"} and location.hostname
                            and (location.hostname == "archive.org" or location.hostname.endswith(".archive.org"))
                            and not location.username and not location.password
                            and location.port in (None, 80, 443)):
                        candidate = location._replace(scheme="https").geturl() if len(location.geturl()) <= 255 else url
                        if not self.rejected(candidate):
                            return candidate
                        continue
                    continue
                if response.status == 200 and response.content_type.startswith("image/"):
                    return url
                if response.status != 404:
                    raise ValueError("Cover Art Archive unavailable")
        return None

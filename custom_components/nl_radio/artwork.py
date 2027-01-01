"""Non-blocking, bounded enrichment of tracks without trusted artwork."""
from __future__ import annotations

import asyncio
from collections import OrderedDict
from dataclasses import replace
from datetime import datetime, timezone
import json
import hashlib
import math
import re
import time
import unicodedata
from urllib.parse import urlsplit

from .const import station_order

import aiohttp

TALPA_BRANDS = frozenset({"538", "radio10", "sky", "noordzee"})
TALPA_ART = "https://img.talparad.io/tracks/"
MB = "https://musicbrainz.org/ws/2/recording"
CAA = "https://coverartarchive.org/release-group/"
DEEZER = "https://api.deezer.com"
DEEZER_COVER_HOSTS = frozenset({"cdn-images.dzcdn.net", "e-cdns-images.dzcdn.net"})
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
RETRY_TTL = 30
# Shared across entries, to respect MusicBrainz's one-request-per-second policy.
_mb_lock = asyncio.Lock()
_mb_next = 0.0
_mb_cooldown = 0.0
_dz_lock = asyncio.Lock()
_dz_next = 0.0
_dz_cooldown = 0.0


def isrc(value):
    return value.upper() if isinstance(value, str) and ISRC.fullmatch(value.upper()) else None


def normal(value):
    # These are typographic variants of the same text, not different recordings.
    value = unicodedata.normalize("NFKC", value or "").casefold()
    value = value.translate(str.maketrans({"’": "'", "‘": "'", "‐": "-", "‑": "-", "–": "-", "—": "-"}))
    return " ".join(value.split())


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


def query_escape(value):
    return re.sub(r'([+\-!(){}\[\]^"~*?:\\/|&])', r"\\\1", value)


def key_for(station, track):
    # Veronica's catalogue uses a different title transcription convention.
    # Keep these fallback matches separate from strict Mediahuis cache entries.
    if station.provider == "mediahuis":
        brand = "veronica" if station.brand == "veronica" else "mediahuis"
    else:
        brand = station.brand if station.brand in TALPA_BRANDS else ""
    return (brand, isrc(track.recording_id),
            normal(track.artist), normal(track.title))


def veronica_title(value):
    """Match only known broadcast transcription differences, not versions."""
    value = normal(value).replace("’", "'").replace("‘", "'")
    value = " ".join(value.replace(",", " ").split())
    return value.removeprefix("the ")


def title_matches(candidate, title, *, veronica=False):
    if normal(candidate) == normal(title):
        return True
    return veronica and bool(veronica_title(title)) and veronica_title(candidate) == veronica_title(title)


def release_groups(payload, track, *, verified_album=False, veronica=False):
    """Only high-confidence matches, exact title + artist, or verified ISRC."""
    if not isinstance(payload, dict) or not isinstance(payload.get("recordings"), list):
        return []
    matches = []
    code = isrc(track.recording_id)
    for row in payload["recordings"][:5]:
        if not isinstance(row, dict) or not title_matches(row.get("title") if isinstance(row.get("title"), str) else "", track.title, veronica=veronica):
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
        elif not verified_album and row.get("score") != 100:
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
    return matches[:3]


def deezer_cover(url):
    """Only direct HTTPS album images from the catalog's known CDN."""
    if not isinstance(url, str) or len(url) > 1024:
        return None
    try:
        p = urlsplit(url)
        if (p.scheme == "https" and p.hostname in DEEZER_COVER_HOSTS
                and not p.username and not p.password and p.port in (None, 443)
                and re.fullmatch(r"/images/cover/(?!0{32}/)[a-f0-9]{32}/(?:500x500|1000x1000)-[0-9-]+\.jpg", p.path)
                and not p.query and not p.fragment):
            return url
    except ValueError:
        pass
    return None


def artwork_source(url):
    """Classify a verified fallback link without exposing it in diagnostics."""
    if deezer_cover(url):
        return "deezer"
    if not isinstance(url, str) or len(url) > 2048 or any(ord(c) < 33 for c in url) or "\\" in url:
        return None
    try:
        p = urlsplit(url)
        if p.scheme != "https" or p.username or p.password or p.port not in (None, 443) or p.query or p.fragment:
            return None
        if p.hostname == "img.talparad.io" and re.fullmatch(r"/tracks/[A-Z]{2}[A-Z0-9]{3}[0-9]{7}\.jpg", p.path):
            return "talpa"
        if p.hostname == "coverartarchive.org" and re.fullmatch(r"/release-group/[0-9a-f-]{36}/front-(?:250|500|1200)", p.path):
            return "musicbrainz"
        if (p.hostname == "archive.org" or (p.hostname and p.hostname.endswith(".archive.org"))) and p.path.startswith(("/download/", "/items/")):
            return "musicbrainz"
    except ValueError:
        pass
    return None


class VerifiedArtworkCache:
    """Bounded restart-safe cache of independently matched URLs, never image bytes."""
    def __init__(self, changed=None):
        self.rows = OrderedDict()
        self.changed = changed or (lambda: None)

    @staticmethod
    def digest(key):
        return hashlib.sha256(json.dumps(key, ensure_ascii=False).encode()).hexdigest()

    def restore(self, data):
        now = time.time()
        self.rows.clear()
        if not isinstance(data, dict):
            return
        for key, row in list(data.items())[-CACHE_LIMIT:]:
            if (not isinstance(key, str) or not re.fullmatch(r"[a-f0-9]{64}", key)
                    or not isinstance(row, list) or len(row) != 2):
                continue
            expires, url = row
            if (type(expires) in (int, float) and now < expires <= now + POSITIVE_TTL
                    and math.isfinite(expires) and artwork_source(url)):
                self.rows[key] = (expires, url)

    def get(self, key):
        digest = self.digest(key)
        row = self.rows.get(digest)
        if row and row[0] > time.time():
            self.rows.move_to_end(digest)
            return row
        if row:
            self.rows.pop(digest, None)
            self.changed()
        return None

    def put(self, key, url):
        if not artwork_source(url):
            return
        digest = self.digest(key)
        self.rows[digest] = (time.time() + POSITIVE_TTL, url)
        self.rows.move_to_end(digest)
        while len(self.rows) > CACHE_LIMIT:
            self.rows.popitem(last=False)
        self.changed()

    def reject(self, url):
        stale = [k for k, row in self.rows.items() if row[1] == url]
        for k in stale:
            self.rows.pop(k)
        if stale:
            self.changed()

    def snapshot(self):
        now = time.time()
        return {key: list(row) for key, row in self.rows.items() if row[0] > now}


def deezer_candidates(payload, track, *, veronica=False):
    """Search rank is not proof: require an exact primary artist and title."""
    rows = payload.get("data") if isinstance(payload, dict) else None
    if not isinstance(rows, list):
        return []
    albums = []
    fallback = []
    for row in rows[:20]:
        if not isinstance(row, dict) or not isinstance(row.get("artist"), dict) or not isinstance(row.get("album"), dict):
            continue
        artist, album = row["artist"], row["album"]
        if not isinstance(row.get("title"), str) or not isinstance(artist.get("name"), str):
            continue
        if not title_matches(row["title"], track.title, veronica=veronica) or normal(artist["name"]) != normal(track.artist):
            continue
        code = isrc(track.recording_id)
        if code and isrc(row.get("isrc")) != code:
            continue
        ident = album.get("id")
        if type(ident) is int and ident > 0:
            target = albums if normal(row["title"]) == normal(track.title) else fallback
            if ident not in target:
                target.append(ident)
    return list(dict.fromkeys(albums + fallback))[:4]


def credit_parts(artist):
    return {normal(part) for part in re.split(
        r"\s+(?:&|and|feat\.?|ft\.?|with|x|vs\.?)\s+|,\s*", artist or "", flags=re.I) if normal(part)}


def deezer_collaborations(payload, track, *, veronica=False):
    """Only consider a partial primary credit for an explicitly joint track."""
    parts = credit_parts(track.artist)
    rows = payload.get("data") if isinstance(payload, dict) else None
    if len(parts) < 2 or not isinstance(rows, list):
        return []
    matches = []
    for row in rows[:20]:
        if not isinstance(row, dict) or not isinstance(row.get("artist"), dict):
            continue
        name, title = row["artist"].get("name"), row.get("title")
        ident = row.get("id")
        if (isinstance(name, str) and normal(name) in parts and isinstance(title, str)
                and title_matches(title, track.title, veronica=veronica) and type(ident) is int and ident > 0):
            if isrc(track.recording_id) and isrc(row.get("isrc")) != isrc(track.recording_id):
                continue
            if ident not in matches:
                matches.append(ident)
    return matches[:2]


def deezer_joint_album(payload, track, track_id, *, veronica=False):
    """Detail endpoint must confirm *all* requested artists, not just one."""
    if not isinstance(payload, dict) or payload.get("id") != track_id:
        return None
    title, artist, album = payload.get("title"), payload.get("artist"), payload.get("album")
    if not isinstance(title, str) or not title_matches(title, track.title, veronica=veronica) or not isinstance(artist, dict) or not isinstance(album, dict):
        return None
    if isrc(track.recording_id) and isrc(payload.get("isrc")) != isrc(track.recording_id):
        return None
    name, ident, contributors = artist.get("name"), album.get("id"), payload.get("contributors")
    if not isinstance(name, str) or type(ident) is not int or ident <= 0 or not isinstance(contributors, list):
        return None
    parts = credit_parts(track.artist)
    actual = {normal(c["name"]) for c in contributors if isinstance(c, dict)
              and isinstance(c.get("name"), str) and c.get("role") in {"Main", "Featured"}}
    if len(parts) < 2 or normal(name) not in parts or parts != actual:
        return None
    return ident, name


def deezer_album_cover(payload, track, album_id, verified_primary=None):
    """Reject compilations by unrelated artists, even for an exact recording."""
    if (not isinstance(payload, dict) or payload.get("id") != album_id
            or not isinstance(payload.get("artist"), dict)
            or not isinstance(payload["artist"].get("name"), str)
            or normal(payload["artist"]["name"]) not in {normal(track.artist), normal(verified_primary or track.artist)}):
        return None
    return deezer_cover(payload.get("cover_xl")) or deezer_cover(payload.get("cover_big"))


class ArtworkResolver:
    def __init__(self, session, persistent=None, on_result=None):
        self.session = session
        self.persistent = persistent if persistent is not None else VerifiedArtworkCache()
        self.cache = OrderedDict()
        self.failures = {}
        self.inflight = set()
        self.pending = {}
        self.failed_urls = OrderedDict()
        self.failed_player_images = OrderedDict()
        self.worker = None
        self.on_result = on_result

    def reject_image(self, url):
        """A native artwork entity could not load this image. Retry after cooldown."""
        if not url:
            return
        self.persistent.reject(url)
        self.failed_urls[url] = time.monotonic() + 300
        self.failed_urls.move_to_end(url)
        while len(self.failed_urls) > CACHE_LIMIT:
            self.failed_urls.popitem(last=False)

    def reject_player_image(self, image):
        if not image:
            return
        self.failed_player_images[image] = time.monotonic() + 300
        self.failed_player_images.move_to_end(image)
        while len(self.failed_player_images) > CACHE_LIMIT:
            self.failed_player_images.popitem(last=False)
        if self.on_result:
            self.on_result()

    def rejected(self, url):
        return bool(url and self.failed_urls.get(url, 0) > time.monotonic())

    def enrich(self, tracks, stations, schedule, now=None, *, priority_station_ids=()):
        """Return promptly; await no HTTP during metadata refresh."""
        if self.session is None:
            return tracks
        now = now or datetime.now(timezone.utc)
        previous = self.pending
        needed = {}
        priority_keys = set()
        priority_station_ids = set(priority_station_ids)
        result = dict(tracks)
        stations = sorted(stations, key=station_order)
        for station in stations:
            track = tracks.get(station.id)
            if not track or not track.is_current(now):
                continue
            if track.player_image and self.failed_player_images.get(track.player_image, 0) > time.monotonic():
                track = replace(track, player_image=None)
                result[station.id] = track
            # Mediahuis returns opaque image IDs without album/artist credits.
            # Never display these as verified covers, even when the URL is unique.
            if track.artwork and station.provider != "mediahuis" and not self.rejected(track.artwork):
                continue
            if track.artwork:
                track = replace(track, artwork=None)
                result[station.id] = track
            if track.player_image:
                if self.failed_player_images.get(track.player_image, 0) <= time.monotonic():
                    # Let HA's native media image serve the cover first. If it
                    # cannot be loaded, the image entity opens the catalog fallback.
                    continue
                track = replace(track, player_image=None)
                result[station.id] = track
            key = key_for(station, track)
            cached = self.cache.get(key)
            if (not cached or cached[0] <= time.monotonic()) and (saved := self.persistent.get(key)):
                if not self.rejected(saved[1]):
                    cached = (time.monotonic() + max(0, saved[0] - time.time()), saved[1])
                    self.cache[key] = cached
                    self._trim_cache()
            if cached and cached[0] > time.monotonic() and not self.rejected(cached[1]):
                self.cache.move_to_end(key)
                if cached[1]:
                    result[station.id] = replace(track, artwork=cached[1])
            elif key not in self.inflight:
                needed[key] = track
                if station.id in priority_station_ids:
                    priority_keys.add(key)
        # Keep waiting current tracks ahead of new arrivals. Rebuilding in
        # catalogue order every poll could repeatedly postpone theme channels.
        waiting = {key: needed[key] for key in previous if key in needed}
        waiting.update(needed)
        # Promote currently playing stations ahead of background lookups,
        # preserving waiting order within each priority class.
        self.pending = {key: track for key, track in waiting.items() if key in priority_keys}
        self.pending.update((key, track) for key, track in waiting.items() if key not in priority_keys)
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
            self.inflight.update(key for key, _ in batch)
            try:
                await asyncio.gather(*(self._cache_one(key, track) for key, track in batch))
            finally:
                self.inflight.difference_update(key for key, _ in batch)

    async def _cache_one(self, key, track):
        try:
            url = await self.lookup(key, track)
            ttl = POSITIVE_TTL if url else NEGATIVE_TTL
            self.failures.pop(key, None)
        except (aiohttp.ClientError, asyncio.TimeoutError, ValueError, UnicodeError):
            url, ttl = None, RETRY_TTL
            self.failures[key] = True
        if url and not self.rejected(url):
            self.persistent.put(key, url)
        self.cache[key] = (time.monotonic() + ttl, url)
        self.cache.move_to_end(key)
        self._trim_cache()
        if self.on_result:
            self.on_result()

    def _trim_cache(self):
        while len(self.cache) > CACHE_LIMIT:
            removed, _ = self.cache.popitem(last=False)
            self.failures.pop(removed, None)

    def status(self, station, track):
        if not track:
            return {"artwork_source": None, "artwork_status": "no_track"}
        if track.player_image:
            return {"artwork_source": "music_assistant", "artwork_status": "available"}
        if track.artwork and not self.rejected(track.artwork):
            return {"artwork_source": artwork_source(track.artwork) or "broadcaster", "artwork_status": "available"}
        key = key_for(station, track)
        cached = self.cache.get(key)
        if key in self.pending or key in self.inflight:
            state = "searching"
        elif cached and cached[0] > time.monotonic() and not cached[1]:
            state = "retry" if key in self.failures else "not_found"
        elif self.rejected(track.artwork):
            state = "retry"
        else:
            state = "waiting"
        return {"artwork_source": None, "artwork_status": state}

    async def image_exists(self, url, *, redirect=False):
        async with self.session.head(url, timeout=aiohttp.ClientTimeout(total=6),
                                     allow_redirects=redirect) as response:
            if response.status == 404:
                return False
            if response.status == 200:
                return response.content_type in {"image/jpeg", "image/png", "image/webp"}
            raise ValueError(f"Image source HTTP {response.status}")

    async def _deezer_json(self, path, params=None):
        global _dz_next, _dz_cooldown
        async with _dz_lock:
            if time.monotonic() < _dz_cooldown:
                raise ValueError("Deezer cooling down")
            await asyncio.sleep(max(0, _dz_next - time.monotonic()))
            _dz_next = time.monotonic() + 0.6
            async with self.session.get(DEEZER + path, params=params,
                                        headers={"User-Agent": UA}, allow_redirects=False,
                                        timeout=aiohttp.ClientTimeout(total=6)) as response:
                if response.status in (403, 429, 503):
                    _dz_cooldown = time.monotonic() + 60
                if response.status != 200 or response.content_type != "application/json":
                    raise ValueError("Deezer unavailable")
                data = bytearray()
                async for part in response.content.iter_chunked(8192):
                    data.extend(part)
                    if len(data) > 524288:
                        raise ValueError("Deezer response too large")
                payload = json.loads(data)
                if isinstance(payload, dict) and payload.get("error"):
                    _dz_cooldown = time.monotonic() + 60
                    raise ValueError("Deezer catalog error")
                return payload

    async def _deezer_lookup(self, track, *, veronica=False):
        # Exact identity checks are independent of search syntax. The free-text
        # search has better recall for some catalog entries than field search.
        artist = track.artist.replace('"', ' ')
        title = track.title.replace('"', ' ')
        tried_albums, tried_tracks = set(), set()
        for query in (f"{artist} {title}", f'artist:"{artist}" track:"{title}"'):
            payload = await self._deezer_json("/search/track", {"q": query, "limit": 20})
            for ident in deezer_candidates(payload, track, veronica=veronica):
                if ident in tried_albums or len(tried_albums) >= 4:
                    continue
                tried_albums.add(ident)
                album = await self._deezer_json(f"/album/{ident}")
                url = deezer_album_cover(album, track, ident)
                if url and not self.rejected(url):
                    return url
            for ident in deezer_collaborations(payload, track, veronica=veronica):
                if ident in tried_tracks or len(tried_tracks) >= 2:
                    continue
                tried_tracks.add(ident)
                detail = deezer_joint_album(await self._deezer_json(f"/track/{ident}"), track, ident, veronica=veronica)
                if not detail:
                    continue
                album_id, primary = detail
                if album_id in tried_albums or len(tried_albums) >= 4:
                    continue
                tried_albums.add(album_id)
                album = await self._deezer_json(f"/album/{album_id}")
                url = deezer_album_cover(album, track, album_id, primary)
                if url and not self.rejected(url):
                    return url
        return None

    async def _musicbrainz_json(self, url, params):
        global _mb_next, _mb_cooldown
        async with _mb_lock:
            if time.monotonic() < _mb_cooldown:
                raise ValueError("MusicBrainz cooling down")
            await asyncio.sleep(max(0, _mb_next - time.monotonic()))
            _mb_next = time.monotonic() + 1.1
            async with self.session.get(url, params=params,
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
                return json.loads(data)

    async def lookup(self, key, track):
        brand, code, _, _ = key
        mediahuis = brand in {"mediahuis", "veronica"}
        deezer_failed = False
        # The faster catalogue also serves broadcasters like NPO Blend that
        # publish no image and no ISRC. Keep the existing verified ISRC route.
        if mediahuis or not code:
            try:
                url = await self._deezer_lookup(track, veronica=brand == "veronica")
                if url:
                    return url
            except (aiohttp.ClientError, asyncio.TimeoutError, ValueError, UnicodeError):
                # The public catalog can be unavailable in some regions.
                deezer_failed = True
        if brand in TALPA_BRANDS and code:
            url = TALPA_ART + code + ".jpg"
            try:
                if not self.rejected(url) and await self.image_exists(url):
                    return url
            except (aiohttp.ClientError, asyncio.TimeoutError, ValueError):
                # Artwork source failure must not block other sources.
                pass
        # MusicBrainz remains the independent fallback; a missing or offline
        # Deezer result must never prevent this lookup.
        mb_failed = False
        try:
            url = await self._musicbrainz_lookup(track, code, mediahuis, brand == "veronica")
            if url:
                return url
        except (aiohttp.ClientError, asyncio.TimeoutError, ValueError, UnicodeError):
            mb_failed = True
        if mb_failed or deezer_failed:
            # A temporary source failure is not proof of no matching cover.
            raise ValueError("Artwork catalog temporarily unavailable")
        return None

    async def _musicbrainz_lookup(self, track, code, mediahuis, veronica):
        verify_album = mediahuis or not code
        query = (f'isrc:{code}' if code else
                 f'recording:"{query_escape(track.title)}" AND artist:"{query_escape(track.artist)}"')
        payload = await self._musicbrainz_json(MB, {"query": query, "fmt": "json", "limit": 5})
        for group in release_groups(payload, track, verified_album=verify_album, veronica=veronica):
            if verify_album:
                # Recording search often omits album credits. Confirm the
                # actual release group belongs to the requested artist.
                info = await self._musicbrainz_json(MB.rsplit("/", 1)[0] + "/release-group/" + group,
                    {"inc": "artist-credits", "fmt": "json"})
                credits = info.get("artist-credit", []) if isinstance(info, dict) else []
                if not isinstance(credits, list) or not all(isinstance(c, dict) for c in credits):
                    continue
                credit = "".join(str(c.get("name", "")) + str(c.get("joinphrase", "")) for c in credits)
                if normal(credit) != normal(track.artist):
                    continue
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

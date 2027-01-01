"""Bounded image download; only verified provider hosts, no arbitrary redirects."""
import asyncio
from collections import OrderedDict
import struct
from urllib.parse import urlsplit, urljoin
import aiohttp

from .npo import ART_HOSTS
from .local_metadata import station_art
from .artwork import DEEZER_COVER_HOSTS, deezer_cover

MAX_IMAGE_BYTES = 2 * 1024 * 1024
HOSTS = ART_HOSTS | {"cdn-metadata.mediahuisradio.nl", "cdn-radio.dpgmedia.net",
                    "img.talparad.io", "coverartarchive.org", "archive.org"}
TYPES = {"image/jpeg", "image/png", "image/webp", "image/gif"}
ICO_TYPES = {"image/x-icon", "image/vnd.microsoft.icon"}


def player_cover(value):
    """Bound the HA media-image result; only raster image bytes are accepted."""
    if not isinstance(value, tuple) or len(value) != 2:
        return None
    data, content_type = value
    if not isinstance(data, bytes) or not 0 < len(data) <= MAX_IMAGE_BYTES or content_type not in TYPES:
        return None
    signatures = {"image/jpeg": data.startswith(b"\xff\xd8\xff"),
                  "image/png": data.startswith(b"\x89PNG\r\n\x1a\n"),
                  "image/webp": data.startswith(b"RIFF") and data[8:12] == b"WEBP",
                  "image/gif": data.startswith((b"GIF87a", b"GIF89a"))}
    return (data, content_type) if signatures[content_type] else None


def valid_ico(data):
    """Check the ICO directory and bounded embedded image payloads."""
    if len(data) < 22 or data[:4] != b"\x00\x00\x01\x00":
        return False
    count = struct.unpack_from("<H", data, 4)[0]
    end = 6 + 16 * count
    if not count or end > len(data):
        return False
    for index in range(count):
        size, offset = struct.unpack_from("<II", data, 6 + 16 * index + 8)
        if size < 8 or offset < end or offset + size > len(data):
            return False
        if data[offset:offset + 8] != b"\x89PNG\r\n\x1a\n":
            dib_size = struct.unpack_from("<I", data, offset)[0]
            if dib_size not in (12, 40, 52, 56, 64, 108, 124) or dib_size > size:
                return False
    return True


def safe_image_url(url):
    if not isinstance(url, str) or not url or len(url) > 2048 or any(ord(c) < 33 for c in url) or "\\" in url:
        return None
    if station_art(url):
        return url
    try:
        p = urlsplit(url)
        if p.hostname in DEEZER_COVER_HOSTS:
            return deezer_cover(url)
        if p.scheme == "https" and not p.username and not p.password and p.port in (None, 443) and (
            p.hostname in HOSTS or (p.hostname and p.hostname.endswith(".archive.org"))
        ):
            return url
    except ValueError:
        pass
    return None


class ImageMemoryCache:
    """Shared bounded byte cache across all cover and station image entities."""
    def __init__(self, budget=16 * 1024 * 1024):
        self.budget = budget
        self.bytes = 0
        self.items = OrderedDict()
        self.downloads = asyncio.Semaphore(4)

    def get(self, key):
        value = self.items.get(key)
        if value is not None:
            self.items.move_to_end(key)
        return value

    def put(self, key, value):
        old = self.items.pop(key, None)
        if old is not None:
            self.bytes -= len(old[0])
        if len(value[0]) > self.budget:
            return
        self.items[key] = value
        self.bytes += len(value[0])
        while self.bytes > self.budget or len(self.items) > 256:
            _, old = self.items.popitem(last=False)
            self.bytes -= len(old[0])


class CoverImage:
    def __init__(self, session, validator=None, types=None, memory=None):
        self.session = session
        self.validator = validator or safe_image_url
        self.types = types or TYPES
        self.url = None
        self.memory = memory if memory is not None else ImageMemoryCache(MAX_IMAGE_BYTES)
        self.key = None
        self.generation = 0
        self.lock = asyncio.Lock()

    def update(self, url, key=None):
        url = self.validator(url)
        if (url, key) == (self.url, self.key):
            return False
        self.url = url
        self.key = key
        self.generation += 1
        return True

    @property
    def cache_key(self):
        return (self.url, self.key, frozenset(self.types))

    @property
    def cached(self):
        return self.memory.get(self.cache_key)

    async def fetch(self):
        generation = self.generation
        async with self.lock, self.memory.downloads:
            if generation != self.generation:
                return None
            original = self.url
            if not original:
                return None
            if self.cached:
                return self.cached
            url = original
            try:
                for _ in range(3):
                    async with self.session.get(url, allow_redirects=False,
                                                timeout=aiohttp.ClientTimeout(total=8)) as response:
                        if response.status in (301, 302, 307, 308):
                            target = urljoin(url, response.headers.get("Location", ""))
                            source_host = urlsplit(url).hostname
                            # CAA sometimes returns an HTTP Archive URL; upgrade
                            # before checking the destination and never follow other hosts.
                            if source_host == "coverartarchive.org" and target.startswith("http://"):
                                target = "https://" + target[7:]
                            url = self.validator(target)
                            if not url:
                                return None
                            continue
                        kind = response.content_type
                        # Some broadcaster favicon endpoints omit Content-Type entirely.
                        # Only static, allowlisted logo downloads may infer ICO; never
                        # relax the album-art policy or accept HTML as an image.
                        infer_ico = (bool(self.types & ICO_TYPES)
                                     and urlsplit(url).path.lower().endswith(".ico")
                                     and kind in ("application/octet-stream", ""))
                        if response.status != 200 or (kind not in self.types and not infer_ico):
                            return None
                        data = bytearray()
                        async for part in response.content.iter_chunked(65536):
                            data.extend(part)
                            if len(data) > MAX_IMAGE_BYTES or self.generation != generation:
                                return None
                        if self.generation != generation or not data:
                            return None
                        if infer_ico or kind in ICO_TYPES:
                            if not valid_ico(data):
                                return None
                            kind = "image/x-icon"
                        result = (bytes(data), kind)
                        self.memory.put(self.cache_key, result)
                        return result
            except (aiohttp.ClientError, asyncio.TimeoutError, ValueError):
                return None
            return None

"""Bounded image download; only verified provider hosts, no arbitrary redirects."""
import asyncio
from urllib.parse import urlsplit, urljoin
import aiohttp

from .npo import ART_HOSTS

MAX_IMAGE_BYTES = 2 * 1024 * 1024
HOSTS = ART_HOSTS | {"cdn-metadata.mediahuisradio.nl", "cdn-radio.dpgmedia.net",
                    "img.talparad.io", "coverartarchive.org", "archive.org"}
TYPES = {"image/jpeg", "image/png", "image/webp", "image/gif"}


def safe_image_url(url):
    if not isinstance(url, str) or not url or len(url) > 2048 or any(ord(c) < 33 for c in url) or "\\" in url:
        return None
    try:
        p = urlsplit(url)
        if p.scheme == "https" and not p.username and not p.password and p.port in (None, 443) and (
            p.hostname in HOSTS or (p.hostname and p.hostname.endswith(".archive.org"))
        ):
            return url
    except ValueError:
        pass
    return None


class CoverImage:
    def __init__(self, session, validator=None, types=None):
        self.session = session
        self.validator = validator or safe_image_url
        self.types = types or TYPES
        self.url = None
        self.cached = None
        self.lock = asyncio.Lock()

    def update(self, url):
        url = self.validator(url)
        if url == self.url:
            return False
        self.url = url
        self.cached = None
        return True

    async def fetch(self):
        async with self.lock:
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
                        if response.status != 200 or response.content_type not in self.types:
                            return None
                        data = bytearray()
                        async for part in response.content.iter_chunked(65536):
                            data.extend(part)
                            if len(data) > MAX_IMAGE_BYTES or self.url != original:
                                return None
                        if self.url != original or not data:
                            return None
                        self.cached = (bytes(data), response.content_type)
                        return self.cached
            except (aiohttp.ClientError, asyncio.TimeoutError, ValueError):
                return None
            return None

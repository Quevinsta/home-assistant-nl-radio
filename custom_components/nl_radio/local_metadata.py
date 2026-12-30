"""Live track observations from the official RADIONL and Tukker FM web cards."""
import asyncio
from datetime import datetime, timedelta, timezone
from email.utils import parsedate_to_datetime
import re
from urllib.parse import urlsplit
from zoneinfo import ZoneInfo
import aiohttp

from .api import MetadataError, Track, broadcast_kind, clean_text
from .local_html import Document, node_text

NL = ZoneInfo("Europe/Amsterdam")
SOURCES = {"regional_radionl": "https://radionl.fm/programmering", "regional_tukker": "https://tukker.fm/playlist"}
EMPTY = Track(None, None, None, None, None)
MAX_HTML = 2 * 1024 * 1024


def station_art(url):
    if not isinstance(url, str) or len(url)>2048 or any(ord(c)<33 for c in url) or "\\" in url:
        return None
    try:
        p = urlsplit(url)
        if (p.scheme=="https" and p.hostname=="is1-ssl.mzstatic.com" and not p.username and not p.password
                and p.port in (None,443) and p.path.startswith("/image/thumb/Music") and re.search(r"/\d+x\d+bb\.(?:jpg|png)$",p.path)
                and not p.query and not p.fragment):
            return url
    except ValueError:
        pass
    return None


def parse_local(body, now, stamp):
    if stamp is None or stamp.tzinfo is None or abs(now-stamp)>timedelta(minutes=5):
        raise MetadataError("Missing or stale page date")
    tree = Document(body).root
    rail = next((n for n in tree.walk() if "data-live-rail" in n.attrs), None)
    if rail is None:
        raise MetadataError("Missing live track card")
    title = clean_text(node_text(next((n for n in rail.walk() if "data-np-title" in n.attrs),None)))
    artist = clean_text(node_text(next((n for n in rail.walk() if "data-np-artist" in n.attrs),None)))
    # Check the adjacent published recent-track clock; no fake start or duration.
    recent = [node_text(n) for n in rail.walk() if n.has("track__time") or n.has("recent__time")]
    local = now.astimezone(NL)
    fresh = False
    for value in recent[:3]:
        if not re.fullmatch(r"\d{2}:\d{2}",value):
            continue
        hour,minute=map(int,value.split(":"))
        if hour>23 or minute>59:
            continue
        t = local.replace(hour=hour,minute=minute,second=0,microsecond=0)
        if t > local+timedelta(minutes=1):
            t -= timedelta(days=1)
        if -timedelta(minutes=1) <= local-t <= timedelta(minutes=15):
            fresh = True
    if not fresh:
        return EMPTY
    if kind:=broadcast_kind(artist,title):
        return Track(None,None,None,None,None,observed_at=now,broadcast_kind=kind)
    if not artist or not title:
        return EMPTY
    artwork = next((url for n in rail.walk() if n.tag=="img" and ("data-np-cover" in n.attrs or n.has("cover__art"))
                    and (url:=station_art(n.attrs.get("src")))),None)
    return Track(artist,title,None,None,artwork,observed_at=now)


class LocalMetadataProvider:
    def __init__(self, session, shared):
        self.session, self.shared = session, shared

    async def _fetch(self, station):
        try:
            async with self.shared, self.session.get(SOURCES[station.id], headers={"Accept":"text/html","Cache-Control":"no-cache"},
                timeout=aiohttp.ClientTimeout(total=12),allow_redirects=False) as response:
                if response.status!=200 or response.content_type!="text/html":
                    raise MetadataError("Unexpected local station response")
                body=bytearray()
                async for part in response.content.iter_chunked(16384):
                    body.extend(part)
                    if len(body)>MAX_HTML:
                        raise MetadataError("Station page too large")
                stamp=parsedate_to_datetime(response.headers.get("Date",""))
                return station.id,parse_local(body.decode("utf-8"),datetime.now(timezone.utc),stamp)
        except (aiohttp.ClientError, asyncio.TimeoutError, MetadataError, ValueError, UnicodeError):
            return station.id,None

    async def fetch(self, brand, stations):
        return {key:track for key,track in await asyncio.gather(*(self._fetch(s) for s in stations)) if track is not None}

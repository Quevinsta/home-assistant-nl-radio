"""Public programme schedules, independent of now-playing metadata."""
from __future__ import annotations

import asyncio
from dataclasses import dataclass
from datetime import datetime, date, time, timedelta, timezone
from email.utils import parsedate_to_datetime
from html.parser import HTMLParser
import json
import re
from zoneinfo import ZoneInfo

import aiohttp

from .api import MetadataError, clean_text, parse_time
from .talpa_presenters import presenters as talpa_presenters
from .regional_programmes import regiogroei_rows

NL = ZoneInfo("Europe/Amsterdam")
REFRESH = timedelta(minutes=5)
MAX_BYTES = 2 * 1024 * 1024

# Only the exact main channels for which a programme source was verified.
SOURCES = {
    "veronica_veronica": ("mediahuis", "https://www.radioveronica.nl/api/epg.json", ""),
    "100nl_100pnl": ("mediahuis", "https://www.100p.nl/api/epg.json", ""),
    "slam_slam": ("mediahuis", "https://www.slam.nl/api/epg.json", ""),
    "sublime_sublime": ("mediahuis", "https://www.sublime.nl/api/epg.json", ""),
    "npo_radio1": ("npo", "https://www.nporadio1.nl/gids", "npo-radio-1"),
    "npo_radio2": ("npo", "https://www.nporadio2.nl/programmering", "npo-radio-2"),
    "npo_3fm": ("npo", "https://www.npo3fm.nl/programmering", "npo-3fm"),
    "npo_klassiek": ("npo", "https://www.npoklassiek.nl/gids", "npo-radio-4"),
    "npo_radio5": ("npo", "https://www.nporadio5.nl/programmering", "npo-radio-5"),
    "npo_funx": ("npo", "https://www.funx.nl/programmering", "npo-funx"),
    "radio_538": ("talpa", "https://www.538.nl/programmering", "538"),
    "radio_10": ("talpa", "https://www.radio10.nl/programmering", "radio10"),
    "radio_noordzee": ("talpa", "https://www.radionoordzee.nl/programmering", "noordzee"),
    "qmusic": ("dpg", "https://api.qmusic.nl/2.0/broadcasts", "qmusic_nl"),
    "joe": ("dpg", "https://api.joe.nl/2.0/broadcasts", "joe_nl"),
    "kink": ("kink", "https://kink.nl/programmering", ""),
    "regional_brabant": ("brabant", "https://www.omroepbrabant.nl/radio/gids", "radio"),
    "regional_utrecht": ("regiogroei", "https://www.rtvutrecht.nl/radio", "radio-m-utrecht"),
    "regional_l1": ("regiogroei", "https://www.l1.nl/radio", "l1-radio"),
    "regional_zeeland": ("regiogroei", "https://www.omroepzeeland.nl/radio", "omroep-zeeland-radio"),
    "regional_fryslan": ("regiogroei", "https://www.omropfryslan.nl/fy/radio", "omrop-fryslan-radio"),
    "regional_drenthe": ("regiogroei", "https://www.rtvdrenthe.nl/radio", "radio-drenthe"),
    "regional_gelderland": ("regiogroei", "https://www.gld.nl/radio", "radio-gelderland"),
    "regional_noord": ("regiogroei", "https://www.rtvnoord.nl/radio", "radio-noord"),
    "regional_rijnmond": ("regiogroei", "https://www.rijnmond.nl/radio", "radio-rijnmond"),
    "regional_west": ("regiogroei", "https://www.omroepwest.nl/radio", "radio-west"),
    "regional_oost": ("regiogroei", "https://www.oost.nl/radio", "radio-oost"),
}

@dataclass(frozen=True)
class Programme:
    title: str
    presenters: tuple[str, ...]
    start: datetime
    end: datetime
    description: str | None = None

    @property
    def dj(self):
        return ", ".join(self.presenters)[:255] or None


def _names(value, key):
    if not isinstance(value, list):
        return ()
    return tuple(dict.fromkeys(n for row in value[:30] if isinstance(row, dict)
                               and (n := clean_text(row.get(key)))))


def _local(day, clock):
    """Reject ambiguous/nonexistent DST times rather than invent times."""
    try:
        t = time.fromisoformat(clock)
        if t.tzinfo is not None:
            return None
        a = datetime.combine(day, t, NL)
        b = a.replace(fold=1)
        if a.utcoffset() != b.utcoffset():
            return None
        return a.astimezone(timezone.utc)
    except (ValueError, TypeError):
        return None


def _interval(day, start, end):
    a, b = _local(day, start), _local(day, end)
    if a is None or b is None:
        return None, None
    if b <= a:
        b = _local(day + timedelta(days=1), end)
    # Schedules using 23:59 for midnight should cover the final minute.
    if end in ("23:59", "23:59:00"):
        b = _local(day + timedelta(days=1), "00:00")
    return a, b


def _programme(title, names, start, end, description=None):
    title = clean_text(title)
    if title and start and end and timedelta(0) < end-start <= timedelta(hours=26):
        return Programme(title, names, start, end, clean_text(description, 500))
    return None


class _Scripts(HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=False)
        self.mode = None
        self.parts = []
        self.next = None
        self.flight = []

    def handle_starttag(self, tag, attrs):
        if tag == "script":
            self.mode = "next" if dict(attrs).get("id") == "__NEXT_DATA__" else "other"
            self.parts = []

    def handle_data(self, data):
        if self.mode:
            self.parts.append(data)

    def handle_endtag(self, tag):
        if tag == "script" and self.mode:
            content = "".join(self.parts)
            if self.mode == "next":
                self.next = content
            elif content.startswith("self.__next_f.push(") and content.endswith(")"):
                try:
                    row = json.loads(content[len("self.__next_f.push("):-1])
                    if isinstance(row, list) and len(row) == 2 and row[0] == 1 and isinstance(row[1], str):
                        self.flight.append(row[1])
                except ValueError:
                    pass
            self.mode = None


def _props(body):
    parser = _Scripts()
    parser.feed(body)
    return json.loads(parser.next or "{}")["props"]["pageProps"]


def parse_schedule(kind, body, now, channel="", response_date=None, station_name=""):
    day = now.astimezone(NL).date()
    result = []
    if kind == "mediahuis":
        # The client explicitly requests the Amsterdam calendar date. Undated EPG
        # defaults follow UTC and return yesterday's programmes just after midnight.
        # Verify response freshness before associating the local times with the requested day.
        if not response_date or response_date.astimezone(NL).date() != day or abs(now-response_date) > timedelta(minutes=15):
            raise MetadataError("EPG date is missing or stale")
        for row in json.loads(body):
            if not isinstance(row, dict):
                continue
            show = row.get("show") or {}
            names = tuple(n for n in _names(row.get("users"), "full_name") if n.casefold() != station_name.casefold())
            result.append(_programme(show.get("name"), names, *_interval(day, row.get("from"), row.get("until"))))
    elif kind == "npo":
        p = _props(body)
        if p.get("todayString") != day.strftime("%d-%m-%Y") or p.get("selectedChannel") != channel:
            raise MetadataError("Unexpected NPO programme date or channel")
        for row in p.get("programmes", []):
            parts = re.split(r"\s*[-–]\s*", row.get("fromToTime", ""))
            names = clean_text(row.get("presenters"))
            if len(parts) == 2:
                result.append(_programme(row.get("name"), (names,) if names else (), *_interval(day, *parts)))
    elif kind == "talpa":
        for block in _props(body).get("initialSchedule", []):
            for row in block.get("items", []):
                start = parse_time(row.get("broadcastDate"))
                if not start or start.astimezone(NL).strftime("%H:%M") != row.get("startTime"):
                    continue
                _, end = _interval(start.astimezone(NL).date(), row.get("startTime"), row.get("endTime"))
                result.append(_programme(row.get("title"), talpa_presenters(channel, row), start, end))
    elif kind == "dpg":
        for row in json.loads(body).get("broadcasts", []):
            result.append(_programme(row.get("title"), _names(row.get("presenters"), "name"),
                                     parse_time(row.get("start")), parse_time(row.get("stop"))))
    elif kind == "regiogroei":
        for row in regiogroei_rows(body, channel, day):
            result.append(_programme(row.get("programTitle"), (), parse_time(row.get("scheduleStart")),
                                     parse_time(row.get("scheduleEnd")), row.get("synopsis")))
    elif kind == "brabant":
        props = _props(body).get("props", {})
        if props.get("mediaType") != channel:
            raise MetadataError("Unexpected Brabant guide channel")
        slots = []
        for row in props.get("items", []):
            if not isinstance(row, dict) or type(row.get("time")) is not int:
                continue
            start = datetime.fromtimestamp(row["time"], timezone.utc)
            if start.astimezone(NL).date() in (day, day + timedelta(days=1)):
                slots.append((start, clean_text(row.get("title")), clean_text(row.get("description"), 500)))
        slots.sort(key=lambda slot: slot[0])
        for (start, title, description), (end, _, _) in zip(slots, slots[1:]):
            result.append(_programme(title, (), start, end, description))
    elif kind == "kink":
        parser = _Scripts()
        parser.feed(body)
        data = "".join(parser.flight)
        # Read only JSON data from the published schedule; never execute page scripts.
        for match in re.finditer(r'"timeslots"\s*:\s*', data):
            try:
                obj, _ = json.JSONDecoder().raw_decode(data[match.end():])
                for row in obj.get("data", []):
                    program = row.get("program", {}).get("data") or {}
                    override = clean_text(row.get("alt_dj"))
                    names = (override,) if override else _names((program.get("djs") or {}).get("data"), "name")
                    result.append(_programme(clean_text(row.get("alt_title")) or program.get("title"), names,
                                             parse_time(row.get("start")), parse_time(row.get("end"))))
            except (ValueError, AttributeError, TypeError):
                continue
    else:
        raise MetadataError("Unknown programme source")
    result = tuple(sorted(set(p for p in result if p), key=lambda p:p.start))
    if kind in ("regiogroei", "brabant"):
        merged = []
        for p in result:
            if merged and merged[-1].title == p.title and merged[-1].end == p.start:
                previous = merged[-1]
                merged[-1] = Programme(p.title, p.presenters, previous.start, p.end, previous.description or p.description)
            else:
                merged.append(p)
        result = tuple(merged)
    if not result:
        raise MetadataError("Empty programme schedule")
    return result


def current_and_next(rows, now):
    current = [p for p in rows if p.start <= now < p.end]
    # Conflicting overlapping shows are not a reliable current programme.
    active = current[0] if len(current) == 1 else None
    next_show = next((p for p in rows if p.start >= (active.end if active else now) and p.start > now), None)
    return active, next_show


class ProgrammeClient:
    def __init__(self, session, stations):
        self.session = session
        self.stations = tuple(s for s in stations if s.id in SOURCES)
        self.cache = {}
        self.lock = asyncio.Semaphore(4)

    async def _fetch(self, station, now):
        kind, url, channel = SOURCES[station.id]
        local_day = now.astimezone(NL).date()
        if (cached := self.cache.get(station.id)) and cached[0].astimezone(NL).date() == local_day and now-cached[0] < REFRESH:
            return station.id, cached[1]
        params = {"begin": local_day.isoformat(), "end": (local_day+timedelta(days=7)).isoformat(), "_station_id": channel} if kind=="dpg" else {"date": local_day.isoformat()} if kind=="mediahuis" else None
        rows = ()
        try:
            async with self.lock:
                async with self.session.get(url, params=params, timeout=aiohttp.ClientTimeout(total=12), allow_redirects=False,
                                            headers={"Accept": "application/json" if kind in ("mediahuis","dpg") else "text/html", **({"Cache-Control": "no-cache"} if kind == "mediahuis" else {})}) as response:
                    if response.status != 200:
                        raise MetadataError(f"HTTP {response.status}")
                    body = bytearray()
                    async for chunk in response.content.iter_chunked(16384):
                        body.extend(chunk)
                        if len(body) > MAX_BYTES:
                            raise MetadataError("Programme response too large")
                    stamp = None
                    if kind == "mediahuis":
                        stamp = parsedate_to_datetime(response.headers.get("Date", ""))
                    rows = parse_schedule(kind, body.decode("utf-8"), now, channel, stamp, station.name)
        except (aiohttp.ClientError, asyncio.TimeoutError, MetadataError, ValueError, UnicodeError, KeyError, TypeError, AttributeError, OverflowError):
            pass
        self.cache[station.id] = (now, rows)
        return station.id, rows

    async def fetch(self, now=None):
        now = now or datetime.now(timezone.utc)
        return dict(await asyncio.gather(*(self._fetch(s, now) for s in self.stations)))

"""Local accounting for known direct radio streams and Music Assistant radio queues."""
from collections import defaultdict
from dataclasses import dataclass
import re
import unicodedata
from urllib.parse import urlsplit

from .const import STATIONS
from .station_colors import station_color


def stream_identity(value):
    """Match exact direct URLs (including query); tolerate Sonos' radio prefix."""
    if not isinstance(value, str):
        return None
    if value.startswith("x-rincon-mp3radio://"):
        value = "https://" + value.removeprefix("x-rincon-mp3radio://")
    try:
        u = urlsplit(value)
        if u.scheme in ("http", "https") and u.hostname and not u.username and not u.password:
            return u.netloc.lower(), u.path, u.query
    except ValueError:
        pass
    return None


# Explicit, unambiguous alternative station names. No substring matching.
ALIASES = {
    "veronica_veronica": ("Veronica",),
    "veronica_dab01": (
        "Radio Veronica 80s", "Veronica 80's Hits", "Radio Veronica 80's Hits",
        "Veronica De Beste 80s", "Radio Veronica De Beste 80s",
        "Veronica Goud van Oud", "Radio Veronica Goud van Oud",
    ),
    "veronica_dab02": ("Radio Veronica Non-Stop",),
    "veronica_web07": ("Radio Veronica Rock Radio",),
    "veronica_web06": ("Radio Veronica Top 3000",),
    "npo_3fm": ("3FM",), "npo_klassiek": ("NPO Radio 4",),
    "npo_funx": ("FunX",),
    "radio_538": ("538",), "radio_538_90s_hits": ("538 90s Hits",),
    "radio_10_80s_hits": ("Radio 10 80s",), "radio_10_90s_hits": ("Radio 10 90s",),
    "radio_10_60s_en_70s_hits": ("Radio 10 60s & 70s",),
    "sky_radio_kerst": ("Sky Radio Christmas",),
    "sky_radio_80s_hits": ("Sky Radio 80s",),
    "regional_brabant": ("Omroep Brabant",), "regional_zeeland": ("Omroep Zeeland",),
    "regional_fryslan": ("Omrop Fryslân",), "regional_flevoland": ("Omroep Flevoland",),
    "regional_l1": ("L1",), "regional_rijnmond": ("Rijnmond",),
    "regional_drenthe": ("RTV Drenthe",), "regional_noord": ("RTV Noord",),
    "regional_west": ("Omroep West",), "regional_oost": ("RTV Oost",),
}
MA_PLATFORMS = {"music_assistant", "mass"}
RADIO_URI = re.compile(r"[a-zA-Z][a-zA-Z0-9_+.-]*://radio/[^\s]+\Z")


def station_name(value):
    if not isinstance(value, str) or len(value) > 255:
        return ""
    return "".join(c for c in unicodedata.normalize("NFKC", value).casefold() if c.isalnum())


@dataclass(frozen=True)
class PlayerObservation:
    entity_id: str
    state: str
    attrs: dict
    platform: str | None = None
    config_entry: str | None = None
    device: str | None = None

    @property
    def is_ma(self):
        return self.platform in MA_PLATFORMS or (
            self.attrs.get("app_id") in MA_PLATFORMS
            and isinstance(self.attrs.get("mass_player_type"), str))

    @property
    def queue(self):
        value = self.attrs.get("active_queue")
        if self.is_ma and isinstance(value, str) and value:
            return ("queue", self.config_entry or "music_assistant", value)
        return None


class StationMatcher:
    def __init__(self, stations):
        self.urls = {stream_identity(s.stream_url): s.id for s in stations}
        allowed = {s.id for s in stations}
        # Compute collisions over the complete catalogue, including unselected stations.
        names = defaultdict(set)
        for s in (*STATIONS, *stations):
            for name in (s.name, *ALIASES.get(s.id, ())):
                if key := station_name(name):
                    names[key].add(s.id)
        self.names = {name: next(iter(ids)) for name, ids in names.items()
                      if len(ids) == 1 and ids <= allowed}

    def match(self, player):
        if player.state != "playing":
            return None
        attrs = player.attrs
        content = attrs.get("media_content_id")
        if direct := self.urls.get(stream_identity(content)):
            return direct
        # HA Music Assistant exposes its queue-item URI, not necessarily a URL.
        # Only a radio-specific URI and reliable station label identify a station.
        # A normal track/album with a similar name must never be treated as radio.
        if not player.is_ma or not isinstance(content, str) or not content or len(content) > 2048:
            return None
        radio_uri = bool(RADIO_URI.fullmatch(content))
        # Some MA players expose an HTTP source instead of their library URI.
        # Only accept a non-catalogue URL if MA explicitly identifies radio media.
        radio_url = (attrs.get("media_content_type") == "radio" and stream_identity(content) is not None)
        if not (radio_uri or radio_url):
            return None
        # A channel field is more specific than the current track's album name.
        if channel := station_name(attrs.get("media_channel")):
            return self.names.get(channel)
        album = station_name(attrs.get("media_album_name"))
        if album:
            return self.names.get(album)
        if not attrs.get("media_artist"):
            return self.names.get(station_name(attrs.get("media_title")))
        return None

    def playbacks(self, players, previous=None):
        """Count a shared MA queue once, while keeping independent queues separate."""
        previous = previous or {}
        players = tuple(players)
        by_id = {p.entity_id: p for p in players}
        matches = {p.entity_id: station for p in players if (station := self.match(p))}
        queues = defaultdict(list)
        for p in players:
            if p.queue and p.entity_id in matches:
                queues[p.queue].append(p)
        result = {}
        covered = set()
        for queue, members in queues.items():
            choices = {matches[p.entity_id] for p in members}
            # During source changes, queue members can briefly disagree. Keep the
            # previous station until they converge; never count both as active.
            if len(choices) == 1:
                station = next(iter(choices))
            elif previous.get(queue) in choices:
                station = previous[queue]
            else:
                continue
            result[queue] = station
            related = {p.entity_id for p in members}
            for p in members:
                group = p.attrs.get("group_members")
                if isinstance(group, (list, tuple)):
                    related.update(x for x in group if isinstance(x, str) and x in by_id)
            devices = {by_id[e].device for e in related if by_id[e].device}
            for p in players:
                # Explicit same-device, same-station or declared group relation only.
                if matches.get(p.entity_id) == station and (p.entity_id in related or p.device and p.device in devices):
                    covered.add(p.entity_id)
            covered.update(p.entity_id for p in members)
        for p in players:
            if p.entity_id not in matches or p.entity_id in covered or p.queue:
                continue
            station = matches[p.entity_id]
            # Deduplicate two direct entities representing the same physical device,
            # but never assume that the same station on separate devices is a duplicate.
            key = ("device", p.device, station) if p.device else ("entity", p.entity_id)
            result[key] = station
        return result


class ListeningMeter:
    def __init__(self, stations, saved=None):
        stations = tuple(stations)
        self.station_catalogue = {s.id: s for s in stations}
        self.matcher = StationMatcher(stations)
        self.urls = self.matcher.urls
        self.totals = defaultdict(float)
        self.sessions = defaultdict(int)
        self.active = {}
        self.player_stations = {}
        if isinstance(saved, dict):
            for key, row in saved.items():
                if not isinstance(key, str) or not isinstance(row, dict):
                    continue
                seconds, sessions = row.get("seconds"), row.get("sessions")
                if type(seconds) in (float, int) and 0 <= seconds < 1e12 and type(sessions) is int and 0 <= sessions < 1e9:
                    self.totals[key], self.sessions[key] = seconds, sessions

    def _set(self, player, station, now):
        old = self.active.get(player)
        if old and old[0] == station:
            return False
        if old:
            self.active.pop(player)
            self.totals[old[0]] += max(0, now - old[1])
        if station:
            self.sessions[station] += 1
            self.active[player] = (station, now)
        return bool(old or station)

    def observe(self, player, state, content, now):
        station = self.urls.get(stream_identity(content)) if state == "playing" else None
        self._set(player, station, now)

    def reconcile(self, players, now):
        players = tuple(players)
        # Keep the actual entity-to-station association separately from the
        # deduplicated statistics. A selected player must never inherit a
        # station from another independent queue or from a paused member.
        matched = {p.entity_id: station for p in players if (station := self.matcher.match(p))}
        changed = matched != self.player_stations
        self.player_stations = matched
        previous = {key: value[0] for key, value in self.active.items()}
        target = self.matcher.playbacks(players, previous)
        for key in previous.keys() | target.keys():
            changed |= self._set(key, target.get(key), now)
        return changed

    def active_radio(self, tracks, now, metadata_available=True):
        """Return transient station and current metadata per recognized player."""
        result = {}
        for player, station_id in self.player_stations.items():
            station = self.station_catalogue.get(station_id)
            if station is None:
                continue
            track = tracks.get(station_id) if metadata_available else None
            current = track if track and track.is_current(now) else None
            result[player] = {"station_key": station_id, "station": station.name,
                              "station_color": station_color(station),
                              "artist": current.artist if current else None,
                              "title": current.title if current else None}
        return result

    def snapshot(self, now):
        totals = dict(self.totals)
        for station, start in self.active.values():
            totals[station] = totals.get(station, 0) + max(0, now - start)
        return {key: {"seconds": int(totals.get(key, 0)), "sessions": self.sessions[key]}
                for key in set(totals) | set(self.sessions)}

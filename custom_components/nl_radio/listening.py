"""Local accounting for known direct radio streams and Music Assistant radio queues."""
from collections import defaultdict
from dataclasses import dataclass
from datetime import datetime, timezone
import re
import unicodedata
from urllib.parse import urlsplit

from .const import STATIONS
from .station_colors import station_color
from .titles import format_station_metadata
from .stream_urls import SONOS_RADIO_PREFIX


def stream_identity(value):
    """Match exact direct URLs (including query); tolerate Sonos' radio prefix."""
    if not isinstance(value, str):
        return None
    if value.startswith(SONOS_RADIO_PREFIX):
        value = value.removeprefix(SONOS_RADIO_PREFIX)
        if "://" not in value:
            value = "https://" + value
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
    "100nl_100pnl": ("100%NL FM Stream",),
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
MA_BUILTIN_RADIO_PREFIX = "builtin://radio/"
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
        stations = tuple(stations)
        self.urls = {identity: s.id for s in stations if (identity := stream_identity(s.stream_url))}
        self.media_source_ids = {f"media-source://nl_radio/station/{s.id}": s.id for s in stations}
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
        if isinstance(content, str) and (station := self.media_source_ids.get(content)):
            return station
        # HA Music Assistant exposes its queue-item URI, not necessarily a URL.
        # Only a radio-specific URI and reliable station label identify a station.
        # A normal track/album with a similar name must never be treated as radio.
        if not player.is_ma or not isinstance(content, str) or not content or len(content) > 2048:
            return None
        # Music Assistant's built-in radio provider wraps a raw stream in a
        # radio URI, even when HA reports media_content_type="music". Its
        # embedded HTTP(S) URL identifies the actual station more reliably
        # than the album/channel labels, which can retain the previous source.
        if content.startswith(MA_BUILTIN_RADIO_PREFIX):
            embedded = content[len(MA_BUILTIN_RADIO_PREFIX):]
            if embedded.startswith(("https://", "http://")):
                return self.urls.get(stream_identity(embedded))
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

    def player_track(self, player, station):
        """Optional MA track text only for a positively identified live radio source."""
        if not player.is_ma or not station or self.match(player) != station:
            return None
        artist, title = (player.attrs.get(key) for key in ("media_artist", "media_title"))
        if not all(isinstance(value, str) and 0 < len(value.strip()) <= 255 for value in (artist, title)):
            return None
        if any(station_name(value) in {"unknown", "unavailable", "onbekend", "liveradio"} for value in (artist, title)):
            return None
        if station_name(title) in self.names:
            return None
        return artist.strip(), title.strip()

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
        self.player_tracks = {}
        self.player_track_seen = {}
        self.player_images = {}
        self._blocked_images = {}
        self._last_player_pictures = {}
        self._suppressed_tracks = {}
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

    def reconcile(self, players, now, observed_at=None):
        players = tuple(players)
        # Keep the actual entity-to-station association separately from the
        # deduplicated statistics. A selected player must never inherit a
        # station from another independent queue or from a paused member.
        matched = {p.entity_id: station for p in players if (station := self.matcher.match(p))}
        player_tracks = {p.entity_id: track for p in players
                         if (track := self.matcher.player_track(p, matched.get(p.entity_id)))}
        # MA can briefly retain the previous track text on a station switch.
        # Suppress that exact pair until the player reports different metadata.
        for entity, track in tuple(player_tracks.items()):
            old_station = self.player_stations.get(entity)
            if old_station and old_station != matched[entity] and self.player_tracks.get(entity) == track:
                player_tracks.pop(entity)
                self._suppressed_tracks[entity] = track
            elif self._suppressed_tracks.get(entity) == track:
                player_tracks.pop(entity)
            else:
                self._suppressed_tracks.pop(entity, None)
        self._suppressed_tracks = {p: track for p, track in self._suppressed_tracks.items() if p in matched}
        # The same image URL on a track switch may still contain the old cover.
        # Only accept HA's own proxy for the identified Music Assistant entity.
        from .live_metadata import player_image
        observed_at = observed_at or datetime.now(timezone.utc)
        seen = {}
        images = {}
        last_pictures = {}
        for p in players:
            entity = p.entity_id
            picture = player_image(entity, p.attrs.get("entity_picture")) if entity in matched else None
            if picture:
                last_pictures[entity] = picture
            if entity not in player_tracks:
                if picture:
                    self._blocked_images[entity] = picture
                continue
            same = (self.player_stations.get(entity) == matched[entity]
                    and self.player_tracks.get(entity) == player_tracks[entity])
            seen[entity] = self.player_track_seen.get(entity, observed_at) if same else observed_at
            if not same and picture and picture == self._last_player_pictures.get(entity):
                self._blocked_images[entity] = picture
            if picture and picture != self._blocked_images.get(entity):
                images[entity] = picture
                self._blocked_images.pop(entity, None)
        self._blocked_images = {p: image for p, image in self._blocked_images.items() if p in matched}
        changed = (matched != self.player_stations or player_tracks != self.player_tracks
                   or images != self.player_images)
        self.player_track_seen = seen
        self.player_images = images
        self._last_player_pictures = last_pictures
        self.player_stations = matched
        self.player_tracks = player_tracks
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
            track = tracks.get(station_id)
            if not metadata_available and not (track and track.live):
                track = None
            current = track if track and track.is_current(now) else None
            player_track = self.player_tracks.get(player)
            if player_track:
                player_track = format_station_metadata(station_id, *player_track)
            result[player] = {"station_key": station_id, "station": station.name,
                              "station_color": station_color(station),
                              "artist": current.artist if current else None,
                              "title": current.title if current else None,
                              "broadcast_kind": track.current_broadcast(now) if track else None,
                              "metadata_status": ("stream_only" if station.provider == "stream_only" else
                                                  "online" if track is not None else "offline"),
                              "player_artist": player_track[0] if player_track else None,
                              "player_title": player_track[1] if player_track else None}
        return result

    def snapshot(self, now):
        totals = dict(self.totals)
        for station, start in self.active.values():
            totals[station] = totals.get(station, 0) + max(0, now - start)
        return {key: {"seconds": int(totals.get(key, 0)), "sessions": self.sessions[key]}
                for key in set(totals) | set(self.sessions)}


def playback_changes(previous, current):
    """Emit semantic station transitions, not every track or volume update."""
    for player in sorted(previous.keys() | current.keys()):
        old, new = previous.get(player), current.get(player)
        if old != new:
            yield {"media_player": player, "previous_station": old, "station": new,
                   "action": "changed" if old and new else "started" if new else "stopped"}


def playback_fingerprint(state, attrs):
    """Guard sleep timers against queue or radio changes as well as URI changes."""
    if state not in ("playing", "paused", "buffering"):
        return None
    content = attrs.get("media_content_id")
    if not isinstance(content, str) or not content:
        return None
    def label(key):
        value = attrs.get(key)
        return value if isinstance(value, str) else None
    radio_uri = bool(RADIO_URI.fullmatch(content))
    radio_url = attrs.get("media_content_type") == "radio" and stream_identity(content) is not None
    # Channel/album names for radio refer to station; ordinary tracks may change
    # artwork/title while the same content is still playing.
    station = (station_name(attrs.get("media_channel")) or station_name(attrs.get("media_album_name"))) if radio_uri or radio_url else ""
    return content, label("active_queue"), station

"""Event-driven metadata for positively identified Music Assistant radio playback."""
from dataclasses import replace
from datetime import timedelta
import re
from urllib.parse import urlsplit, parse_qs
import hashlib

from .api import Track
from .artwork import normal
from .titles import format_station_metadata

# A newly observed change can bridge a slow feed. Do not retain a conflicting
# player label indefinitely (e.g. after the station stops sending ICY metadata).
BRIDGE = timedelta(seconds=90)


def player_image(entity, value):
    """Only HA's same-entity proxy; never fetch URLs supplied by a media player."""
    if not isinstance(value, str) or len(value) > 2048 or any(ord(c) < 33 for c in value) or "\\" in value:
        return None
    if not re.fullmatch(r"media_player\.[a-z0-9_]+", entity):
        return None
    try:
        parts = urlsplit(value)
        if not parts.scheme and not parts.netloc and not parts.fragment and parts.path == "/api/media_player_proxy/" + entity and parts.query:
            cache = parse_qs(parts.query, max_num_fields=16).get("cache", [])
            if len(cache) == 1 and cache[0]:
                # HA periodically rotates the access token, but the cache hash
                # identifies the image. Never place authorization tokens in keys.
                return hashlib.sha256(cache[0].encode()).hexdigest()
    except ValueError:
        pass
    return None


def player_image_identity(entity, attributes):
    # HA exposes entity_picture_local when the normal picture points directly
    # at a remotely accessible Music Assistant image.
    return (player_image(entity, attributes.get("entity_picture_local"))
            or player_image(entity, attributes.get("entity_picture")))


def pair(track):
    return (normal(track.artist), normal(track.title)) if track and track.artist and track.title else None


def merge_live_tracks(source, meter, now):
    """Preserve broadcaster breaks/timing; bridge a newly reported song immediately."""
    result = dict(source)
    if meter is None:
        return result
    by_station = {}
    for entity, station in meter.player_stations.items():
        metadata = meter.player_tracks.get(entity)
        seen = meter.player_track_seen.get(entity)
        if metadata and seen:
            artist, title = format_station_metadata(station, *metadata)
            by_station.setdefault(station, []).append((entity, artist, title, seen))
    for station, players in by_station.items():
        base = source.get(station)
        if base and base.current_broadcast(now):
            continue
        # Do not let contradictory independent streams overwrite station sensors.
        if len({(normal(a), normal(t)) for _, a, t, _ in players}) != 1:
            continue
        entity, artist, title, seen = max(players, key=lambda p: p[3])
        matching = base and base.is_current(now) and pair(base) == (normal(artist), normal(title))
        if not matching and not (seen <= now <= seen + BRIDGE):
            continue
        # An actually newer provider event beats a lingering player label.
        if not matching and base and base.is_current(now):
            timestamp = base.started_at or base.observed_at
            if timestamp and seen + timedelta(seconds=5) < timestamp <= now:
                continue
        chosen = next(((e, meter.player_images[e]) for e, *_ in players if e in meter.player_images), None)
        if matching:
            result[station] = replace(base, live=True, player_image=chosen)
        else:
            result[station] = Track(artist, title, None, None, None, observed_at=seen,
                                    live=True, player_image=chosen)
    return result

"""Bounded local playlist history for verified current tracks."""
from dataclasses import replace
from datetime import datetime, timezone, timedelta
from urllib.parse import urlsplit

from .api import Track, clean_text, parse_time
from .artwork import mediahuis_cover_path
from .titles import CAPS_ARTIST_IDS, format_station_metadata

HISTORY_LIMIT = 25
DUPLICATE_WINDOW = timedelta(seconds=5)


def _artwork(value):
    """Restore bounded HTTPS URLs, excluding unverified Mediahuis covers."""
    if not isinstance(value, str) or len(value) > 2048:
        return None
    try:
        u = urlsplit(value)
        if (u.scheme == "https" and u.hostname and not u.username and not u.password
                and not mediahuis_cover_path(value)):
            return value
    except ValueError:
        pass
    return None


def _restore_row(row):
    if not isinstance(row, dict):
        return None
    artist, title = clean_text(row.get("artist")), clean_text(row.get("title"))
    start = parse_time(row.get("started_at"))
    duration = row.get("duration")
    observed = parse_time(row.get("observed_at"))
    if artist and title and start is None and duration is None and observed is not None:
        return Track(artist, title, None, None, _artwork(row.get("album_art")), observed_at=observed)
    if not artist or not title or start is None or type(duration) is not int or not 0 < duration <= 86400:
        return None
    return Track(artist, title, start, duration, _artwork(row.get("album_art")))


def _row(track):
    return {
        "artist": track.artist, "title": track.title,
        "started_at": track.started_at.isoformat() if track.started_at else None,
        **({"observed_at": track.observed_at.isoformat()} if track.observed_at else {}),
        "duration": track.duration, "album_art": track.artwork,
    }


class PlaylistHistory:
    """Keep independent newest-first playlists, at most 25 tracks per station."""
    def __init__(self, station_ids, data=None):
        self._allowed = frozenset(station_ids)
        self._tracks: dict[str, list[Track]] = {}
        if isinstance(data, dict):
            for station in self._allowed:
                rows = data.get(station)
                if isinstance(rows, list):
                    tracks = [_restore_row(row) for row in rows[:HISTORY_LIMIT]]
                    restored = [track for track in tracks if track is not None]
                    if station in CAPS_ARTIST_IDS:
                        restored = [self._normalized(station, track) for track in restored]
                    if restored:
                        self._tracks[station] = sorted(restored, key=lambda x: x.started_at or x.observed_at, reverse=True)

    @staticmethod
    def _normalized(station, track):
        artist, title = format_station_metadata(station, track.artist, track.title)
        return replace(track, artist=artist, title=title)

    def update(self, tracks: dict[str, Track], now: datetime | None = None) -> bool:
        """Record new observed tracks; never record expired, future or incomplete tracks."""
        now = now or datetime.now(timezone.utc)
        changed = False
        for station, track in tracks.items():
            if station not in self._allowed or not track.is_current(now) or (track.started_at or track.observed_at) > now:
                continue
            if station in CAPS_ARTIST_IDS:
                track = self._normalized(station, track)
            existing = self._tracks.setdefault(station, [])
            if existing:
                last = existing[0]
                if track.observed_at and not track.started_at:
                    if last.observed_at and not last.started_at and track.artist == last.artist and track.title == last.title:
                        if track.artwork and last.artwork != track.artwork:
                            existing[0] = replace(last, artwork=track.artwork)
                            changed = True
                        continue
                    if track.observed_at <= (last.started_at or last.observed_at):
                        continue
                    existing.insert(0, track)
                    del existing[HISTORY_LIMIT:]
                    changed = True
                    continue
                if last.started_at is None:
                    if track.started_at <= last.observed_at:
                        continue
                    existing.insert(0, track)
                    del existing[HISTORY_LIMIT:]
                    changed = True
                    continue
                if (track.artist == last.artist and track.title == last.title
                        and abs(track.started_at - last.started_at) <= DUPLICATE_WINDOW
                        and track.artwork and last.artwork != track.artwork):
                    existing[0] = replace(last, artwork=track.artwork)
                    changed = True
                    continue
                # Late/repeated results must never populate the history twice.
                if track.started_at <= last.started_at:
                    continue
                if (track.artist == last.artist and track.title == last.title
                        and track.started_at - last.started_at <= DUPLICATE_WINDOW):
                    continue
            existing.insert(0, track)
            del existing[HISTORY_LIMIT:]
            changed = True
        return changed

    def rows(self, station):
        return [_row(track) for track in self._tracks.get(station, ())]

    def snapshot(self):
        return {station: self.rows(station) for station in self._tracks}


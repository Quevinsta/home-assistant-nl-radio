"""Conservative accounting: only count playing media players exposing a known stream."""
from collections import defaultdict
from urllib.parse import urlsplit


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


class ListeningMeter:
    def __init__(self, stations, saved=None):
        self.urls = {stream_identity(s.stream_url): s.id for s in stations}
        self.totals = defaultdict(float)
        self.sessions = defaultdict(int)
        self.active = {}
        if isinstance(saved, dict):
            for key, row in saved.items():
                if not isinstance(key, str) or not isinstance(row, dict):
                    continue
                seconds, sessions = row.get("seconds"), row.get("sessions")
                if type(seconds) in (float, int) and 0 <= seconds < 1e12 and type(sessions) is int and 0 <= sessions < 1e9:
                    self.totals[key], self.sessions[key] = seconds, sessions

    def observe(self, player, state, content, now):
        station = self.urls.get(stream_identity(content)) if state == "playing" else None
        old = self.active.pop(player, None)
        if old:
            self.totals[old[0]] += max(0, now - old[1])
        if station:
            if not old or old[0] != station:
                self.sessions[station] += 1
            self.active[player] = (station, now)

    def snapshot(self, now):
        totals = dict(self.totals)
        for station, start in self.active.values():
            totals[station] = totals.get(station, 0) + max(0, now - start)
        return {key: {"seconds": int(totals.get(key, 0)), "sessions": self.sessions[key]}
                for key in set(totals) | set(self.sessions)}

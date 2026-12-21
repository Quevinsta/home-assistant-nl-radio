"""Bounded local calendar statistics; no player identifiers are persisted."""
from datetime import datetime, timedelta, timezone
from math import isfinite
from zoneinfo import ZoneInfo

NL = ZoneInfo("Europe/Amsterdam")
PERIODS = {"today": 1, "week": 7, "month": 30, "year": 365}
HISTORY_LIMIT = 100


def _number(value):
    return type(value) in (int, float) and isfinite(value) and 0 <= value < 1e12


def _valid(row):
    return (isinstance(row, dict) and _number(row.get("seconds"))
            and type(row.get("sessions")) is int and 0 <= row["sessions"] < 1e9)


class CalendarListening:
    def __init__(self, saved=None):
        saved = saved if isinstance(saved, dict) else {}
        self.days = {}
        for day, rows in (saved.get("days") or {}).items() if isinstance(saved.get("days"), dict) else ():
            try:
                datetime.strptime(day, "%Y-%m-%d")
            except (TypeError, ValueError):
                continue
            if isinstance(rows, dict):
                self.days[day] = {k: dict(v) for k, v in rows.items() if isinstance(k, str) and _valid(v)}
        self.history = []
        for row in (saved.get("history") or []) if isinstance(saved.get("history"), list) else ():
            if (isinstance(row, dict) and isinstance(row.get("station"), str)
                    and isinstance(row.get("started"), str) and _number(row.get("seconds"))):
                try:
                    if datetime.fromisoformat(row["started"]).tzinfo is None:
                        continue
                except ValueError:
                    continue
                self.history.append({k: row[k] for k in ("station", "started", "seconds")})
        self.history = self.history[:HISTORY_LIMIT]
        self.active = {}
        self.last = None

    def _row(self, day, station):
        return self.days.setdefault(day.isoformat(), {}).setdefault(station, {"seconds": 0.0, "sessions": 0})

    def update(self, active, monotonic, wall):
        wall = wall.astimezone(timezone.utc)
        if self.last is not None:
            seconds = max(0, monotonic - self.last)
            # Cap the calendar horizon, preserving exact elapsed time over normal clock/DST changes.
            cursor = wall - timedelta(seconds=min(seconds, 366 * 86400))
            while cursor < wall and self.active:
                day = cursor.astimezone(NL).date()
                midnight = datetime.combine(day + timedelta(days=1), datetime.min.time(), NL).astimezone(timezone.utc)
                end = min(wall, midnight)
                elapsed = (end - cursor).total_seconds()
                for row in self.active.values():
                    self._row(day, row["station"])["seconds"] += elapsed
                    row["seconds"] += elapsed
                cursor = end
        self.last = monotonic
        for key, row in tuple(self.active.items()):
            if active.get(key, (None,))[0] != row["station"]:
                self.history.insert(0, self.active.pop(key))
        for key, (station, _) in active.items():
            if key not in self.active:
                self.active[key] = {"station": station, "started": wall.isoformat(), "seconds": 0.0}
                self._row(wall.astimezone(NL).date(), station)["sessions"] += 1
        self.history = self.history[:HISTORY_LIMIT]
        cutoff = (wall.astimezone(NL).date() - timedelta(days=365)).isoformat()
        self.days = {day: rows for day, rows in self.days.items() if cutoff <= day <= wall.astimezone(NL).date().isoformat()}

    def periods(self, wall):
        today = wall.astimezone(NL).date()
        result = {}
        for key, n in PERIODS.items():
            cutoff = (today - timedelta(days=n-1)).isoformat()
            rows = {}
            for day, stations in self.days.items():
                if cutoff <= day <= today.isoformat():
                    for station, row in stations.items():
                        total = rows.setdefault(station, {"seconds": 0.0, "sessions": 0})
                        total["seconds"] += row["seconds"]
                        total["sessions"] += row["sessions"]
            result[key] = {s: {**v, "seconds": int(v["seconds"])} for s, v in rows.items()}
        return result

    def recent(self):
        return sorted([*self.history, *self.active.values()], key=lambda r: r["started"], reverse=True)[:HISTORY_LIMIT]

    def dump(self):
        return {"days": self.days, "history": self.recent()}

"""Home Assistant event-driven statistics and guarded sleep timers."""
from datetime import datetime, timedelta, timezone
import time
from homeassistant.core import callback
from homeassistant.helpers.event import async_track_time_interval, async_call_later, async_track_state_change_event
from homeassistant.helpers.storage import Store
from homeassistant.helpers import entity_registry as er
from homeassistant.exceptions import ServiceValidationError
from .const import DOMAIN
from .listening_periods import CalendarListening
from .listening import ListeningMeter, PlayerObservation, playback_changes, playback_fingerprint


def stats_store(hass, entry_id):
    return Store(hass, 1, f"{DOMAIN}.{entry_id}.listening")


def fingerprint(state):
    return playback_fingerprint(state.state, state.attributes) if state is not None else None


class ListeningTracker:
    def __init__(self, hass, entry, stations):
        self.hass = hass
        self.store = stats_store(hass, entry.entry_id)
        self.stations = stations
        self.listeners = set()
        self.timers = {}
        self.meter = ListeningMeter(stations)
        self.calendar = CalendarListening()
        self.unsub = []
        self.pending_save = False

    async def start(self):
        saved = await self.store.async_load()
        saved = saved if isinstance(saved, dict) else {}
        self.meter = ListeningMeter(self.stations, saved.get("totals", saved))
        self.calendar = CalendarListening(saved.get("calendar"))
        self._refresh(emit_events=False)
        self.unsub = [
            self.hass.bus.async_listen("state_changed", self._change),
            async_track_time_interval(self.hass, self._tick, timedelta(seconds=30)),
        ]

    @callback
    def _refresh(self, emit_events=True):
        registry = er.async_get(self.hass)
        players = []
        for state in self.hass.states.async_all("media_player"):
            entry = registry.async_get(state.entity_id)
            players.append(PlayerObservation(state.entity_id, state.state, state.attributes,
                entry.platform if entry else None, entry.config_entry_id if entry else None,
                entry.device_id if entry else None))
        previous = self.meter.player_stations
        now = time.monotonic()
        changed = self.meter.reconcile(players, now)
        self.calendar.update(self.meter.active, now, datetime.now(timezone.utc))
        if emit_events:
            for transition in playback_changes(previous, self.meter.player_stations):
                self.hass.bus.async_fire("nl_radio_playback_changed", transition)
        return changed

    @callback
    def _change(self, event):
        entity_id = event.data.get("entity_id", "")
        if entity_id.startswith("media_player.") and self._refresh():
            self._notify()

    @callback
    def _tick(self, _now):
        changed = self._refresh()
        if changed or self.meter.active:
            self._notify()

    @callback
    def snapshot(self):
        return self.meter.snapshot(time.monotonic())

    @callback
    def _notify(self):
        if not self.pending_save:
            self.pending_save = True
            self.store.async_delay_save(self._save_snapshot, 60)
        for listener in tuple(self.listeners):
            listener()

    @callback
    def _save_snapshot(self):
        self.pending_save = False
        self.calendar.update(self.meter.active, time.monotonic(), datetime.now(timezone.utc))
        return {"totals": self.snapshot(), "calendar": self.calendar.dump()}

    @callback
    def cancel_timer(self, player):
        timer = self.timers.pop(player, None)
        if timer:
            timer[1]()
            timer[2]()
            self._notify()

    @callback
    def set_timer(self, player, minutes, context):
        state = self.hass.states.get(player)
        content = fingerprint(state)
        if not content or state.state != "playing":
            raise ServiceValidationError("Start playback on a player exposing media_content_id before setting the timer.")
        self.cancel_timer(player)

        token = object()

        async def expire(_now):
            if player not in self.timers or self.timers[player][3] is not token:
                return
            self.cancel_timer(player)
            if fingerprint(self.hass.states.get(player)) == content:
                await self.hass.services.async_call("media_player", "media_stop",
                    {"entity_id": player}, blocking=True, context=context)

        @callback
        def watch(event):
            if player in self.timers and self.timers[player][3] is token and fingerprint(event.data.get("new_state")) != content:
                self.cancel_timer(player)

        remove_watch = async_track_state_change_event(self.hass, [player], watch)
        remove_alarm = async_call_later(self.hass, minutes * 60, expire)
        self.timers[player] = (datetime.now(timezone.utc) + timedelta(minutes=minutes), remove_alarm, remove_watch, token)
        self._notify()

    async def close(self):
        for cancel in self.unsub:
            cancel()
        for player in list(self.timers):
            self.cancel_timer(player)
        await self.store.async_save(self._save_snapshot())

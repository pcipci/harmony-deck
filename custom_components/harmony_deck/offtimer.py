"""Switch-off timer: switches a room off after some minutes (runs in Home Assistant, also without an open card).

One countdown per hub (countdown.py), kept in its own store. Independent of the lock: both can run at the same time.
"""

from __future__ import annotations

from datetime import datetime, timedelta
import logging
from typing import Any, Callable

import voluptuous as vol

from homeassistant.core import HomeAssistant, ServiceCall, callback
from homeassistant.exceptions import ServiceValidationError
from homeassistant.helpers import config_validation as cv
from homeassistant.helpers.event import async_track_time_interval
from homeassistant.helpers.storage import Store
from homeassistant.util import dt as dt_util

from . import countdown, lock, switchoff
from .const import DOMAIN

_LOGGER = logging.getLogger(__name__)
STORAGE_KEY = f"{DOMAIN}.off_timer"
KEY = "off_at"
CHECK_EVERY = timedelta(seconds=2)
IDLE_SECONDS = 20       # the room is off for this long: the timer has nothing left to do
LATE = timedelta(minutes=15)    # hub not reachable at the end, or Home Assistant was down: still switched off within this time

SERVICE_START = "start_off_timer"
SERVICE_CANCEL = "cancel_off_timer"


class OffTimer:
    """The switch-off timers of all hubs."""

    def __init__(self, hass: HomeAssistant) -> None:
        self.hass = hass
        self._store: Store[dict] = Store(hass, 1, STORAGE_KEY)
        self.data: dict[str, dict[str, Any]] = {}
        self._idle: dict[str, datetime] = {}
        self._listeners: list[Callable[[], None]] = []
        self._unsub: Callable[[], None] | None = None

    async def async_load(self) -> None:
        stored = await self._store.async_load()
        raw = stored.get("hubs") if isinstance(stored, dict) else None
        self.data = {str(k): {KEY: v.get(KEY)} for k, v in (raw or {}).items() if isinstance(v, dict) and countdown.end_of(v, KEY)}

    @callback
    def async_start(self) -> None:
        self._unsub = async_track_time_interval(self.hass, self._tick, CHECK_EVERY)

    @callback
    def async_stop(self) -> None:
        if self._unsub:
            self._unsub()
            self._unsub = None

    # ---- state and changes ----------------------------------------------------------------
    def until(self, hub_id: str) -> datetime | None:
        return countdown.running_until(self.data.get(hub_id) or {}, KEY, dt_util.utcnow())

    def remote(self, hub_id: str) -> str | None:
        return lock.lock_hubs(self.hass).get(hub_id, {}).get("remote")

    async def async_begin(self, hub_id: str, minutes: Any, *, extend: bool = False) -> None:
        """Start (or restart) the timer; ``extend`` adds the minutes to the running one."""
        countdown.start(self.data.setdefault(hub_id, {}), KEY, minutes, dt_util.utcnow(), extend=extend)
        self._idle.pop(hub_id, None)
        await self._changed()

    async def async_cancel(self, hub_id: str) -> None:
        if self.data.pop(hub_id, None) is not None:
            self._idle.pop(hub_id, None)
            await self._changed()

    async def _changed(self) -> None:
        await self._store.async_save({"hubs": self.data})
        for listener in list(self._listeners):
            listener()

    @callback
    def async_add_listener(self, listener: Callable[[], None]) -> Callable[[], None]:
        self._listeners.append(listener)

        def remove() -> None:
            if listener in self._listeners:
                self._listeners.remove(listener)

        return remove

    # ---- running --------------------------------------------------------------------------
    async def _tick(self, _now: datetime) -> None:
        now = dt_util.utcnow()
        for hub_id in list(self.data):
            try:
                await self._check(hub_id, now)
            except Exception:  # noqa: BLE001 - one hub must not stop the others
                _LOGGER.exception("Off timer failed for %s", hub_id)

    async def _check(self, hub_id: str, now: datetime) -> None:
        entry = self.data.get(hub_id) or {}
        remote = self.remote(hub_id)
        there = switchoff.reachable(self.hass, remote)
        if not countdown.expired(entry, KEY, now):
            self._watch_idle(hub_id, remote, there, now)
            if (since := self._idle.get(hub_id)) and (now - since).total_seconds() >= IDLE_SECONDS:
                await self.async_cancel(hub_id)     # switched off by hand meanwhile
            return
        late = now - countdown.end_of(entry, KEY) > LATE
        if not there and not late:
            return      # try again with the next tick
        await self.async_cancel(hub_id)     # first, so that a failing command is not repeated for ever
        if late:
            _LOGGER.warning("Off timer %s: its end was missed (hub not reachable or Home Assistant not running), nothing switched off", hub_id)
        elif switchoff.is_on(self.hass, remote):
            _LOGGER.info("Off timer %s: switching off", hub_id)
            await switchoff.room_off(self.hass, f"Off timer {hub_id}", remote)

    def _watch_idle(self, hub_id: str, remote: str | None, there: bool, now: datetime) -> None:
        """Note since when the room is off (a change of the activity or a lost connection does not count)."""
        if there and not switchoff.is_on(self.hass, remote):
            self._idle.setdefault(hub_id, now)
        else:
            self._idle.pop(hub_id, None)


def manager(hass: HomeAssistant) -> OffTimer | None:
    return (hass.data.get(DOMAIN) or {}).get("off_timer")


@callback
def async_register_services(hass: HomeAssistant) -> None:
    """Services for the card and for automations, once."""
    if hass.services.has_service(DOMAIN, SERVICE_START):
        return

    def find(call: ServiceCall) -> tuple[OffTimer, str, str]:
        timer, remote = manager(hass), call.data["hub"]
        hub_id = next((k for k, v in lock.lock_hubs(hass).items() if v["remote"] == remote), None)
        if timer is None or hub_id is None:
            raise ServiceValidationError(f"Harmony Deck: unknown hub {remote}")
        return timer, hub_id, remote

    async def begin(call: ServiceCall) -> None:
        timer, hub_id, remote = find(call)
        if switchoff.reachable(hass, remote) and not switchoff.is_on(hass, remote):
            raise ServiceValidationError(f"Harmony Deck: nothing runs on {remote}")
        await timer.async_begin(hub_id, call.data["minutes"], extend=call.data["extend"])

    async def cancel(call: ServiceCall) -> None:
        timer, hub_id, _remote = find(call)
        await timer.async_cancel(hub_id)

    hub = {vol.Required("hub"): cv.entity_id}
    minutes = vol.All(vol.Coerce(int), vol.Range(min=countdown.MIN_MINUTES, max=countdown.MAX_MINUTES))
    hass.services.async_register(DOMAIN, SERVICE_START, begin, vol.Schema({**hub, vol.Required("minutes"): minutes, vol.Optional("extend", default=False): cv.boolean}))
    hass.services.async_register(DOMAIN, SERVICE_CANCEL, cancel, vol.Schema(hub))

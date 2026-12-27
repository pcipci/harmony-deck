"""Switching a room off: what runs there and the commands for it, shared by the lock and the switch-off timer."""

from __future__ import annotations

import asyncio
import logging
from typing import Any, Iterable

from homeassistant.core import HomeAssistant

from .const import DOMAIN
from .lockrules import activity_running

_LOGGER = logging.getLogger(__name__)
_UNKNOWN = ("unavailable", "unknown")
_FIRE_OFF = ("off", "standby", *_UNKNOWN, "")


def linked_fires(hass: HomeAssistant, remote: str | None) -> list[str]:
    """Every Fire TV linked to the hub, the one the card shows first."""
    from .direct import fire_players

    try:
        return fire_players(hass, remote) if remote else []
    except (AttributeError, KeyError):  # registries not loaded (early start, tests)
        return []


def current_activity(hass: HomeAssistant, remote: str | None) -> Any:
    """The activity that runs or is just starting (as the hub reports it); None while the remote is off or not reachable."""
    state = hass.states.get(remote) if remote else None
    if state is None or state.state in ("off", *_UNKNOWN):
        return None
    # "PowerOff" can stay in activity_starting after a switch-off; only a real activity counts as starting.
    starting = state.attributes.get("activity_starting")
    return starting if activity_running(starting) else state.attributes.get("current_activity")


def reachable(hass: HomeAssistant, remote: str | None) -> bool:
    state = hass.states.get(remote) if remote else None
    return state is not None and state.state not in _UNKNOWN


def live_fires(hass: HomeAssistant, remote: str | None) -> list[str]:
    """The linked Fire TVs that are on."""
    found = [(entity, hass.states.get(entity)) for entity in linked_fires(hass, remote)]
    return [entity for entity, state in found if state is not None and str(state.state).lower() not in _FIRE_OFF]


def is_on(hass: HomeAssistant, remote: str | None) -> bool:
    """Something runs in the room: a Harmony activity or a Fire TV."""
    return activity_running(current_activity(hass, remote)) or bool(live_fires(hass, remote))


async def send(hass: HomeAssistant, what: str, domain: str, service: str, data: dict[str, Any], *, blocking: bool = False) -> bool:
    """One service call; a failure (e.g. a missing service) must not keep the caller from its next step."""
    try:
        await hass.services.async_call(domain, service, data, blocking=blocking)
    except Exception as err:  # noqa: BLE001
        _LOGGER.warning("%s: %s.%s failed: %s", what, domain, service, err)
        return False
    return True


async def fire_standby(hass: HomeAssistant, what: str, player: str) -> bool:
    return await send(hass, what, "androidtv", "adb_command", {"entity_id": player, "command": "input keyevent 223"})


async def hub_off(hass: HomeAssistant, what: str, remote: str) -> bool:
    return await send(hass, what, "remote", "turn_off", {"entity_id": remote})


async def power_off_devices(hass: HomeAssistant, what: str, remote: str, devices: Iterable[str]) -> None:
    """The own PowerOff command of some devices, one after the other."""
    for device in list(devices):
        await send(hass, what, "remote", "send_command", {"entity_id": remote, "device": device, "command": "PowerOff"}, blocking=True)
        await asyncio.sleep(0.5)


def related_devices(hass: HomeAssistant, remote: str) -> list[str]:
    """Setting "also turn off related devices": what the Fire TV activity switches on, without the Fire TV itself (as the card does)."""
    settings = (hass.data.get(DOMAIN) or {}).get("settings") or {}
    if not (settings.get("offRelated") or {}).get(remote):
        return []
    from .collect import collect_hubs
    from .direct import fire_all

    try:
        info = collect_hubs(hass)[0].get(remote) or {}
        cfg = fire_all(hass).get(remote) or {}
    except (AttributeError, KeyError):
        return []
    fire, setup, devices = cfg.get("device") or "", info.get("setup") or {}, info.get("devices") or {}

    def is_fire(name: str) -> bool:
        return name == fire if fire else "fire" in name.lower()

    names = {act: [str(it.get("device")) for it in items if not it.get("manual")] for act, items in setup.items() if isinstance(items, list)}
    act = next((a for a, found in names.items() if any(is_fire(d) for d in found)), None) or next((a for a in names if "fire" in a.lower()), None)
    if act is None:
        return []
    hidden = set(((settings.get("helpHide") or {}).get(remote) or {}).get(act) or [])
    return [d for d in dict.fromkeys(names[act]) if not is_fire(d) and d not in hidden and "PowerOff" in (devices.get(d) or [])]


async def room_off(hass: HomeAssistant, what: str, remote: str) -> bool:
    """The same as "Off" on the card: the running activity, else the Fire TV (with the related devices, if set)."""
    fires = live_fires(hass, remote)
    if activity_running(current_activity(hass, remote)) or not fires:
        return await hub_off(hass, what, remote)
    done = [await fire_standby(hass, what, player) for player in fires]
    if related := related_devices(hass, remote):
        hass.async_create_task(power_off_devices(hass, what, remote, related))
    return any(done)

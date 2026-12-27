"""Switch-off timer with a real Home Assistant core (skipped when homeassistant is not installed)."""

import asyncio
import sys
import tempfile
from datetime import timedelta
from pathlib import Path

import pytest

pytest.importorskip("homeassistant")
sys.path.insert(0, str(Path(__file__).parents[1] / "custom_components"))

from homeassistant.core import HomeAssistant  # noqa: E402
from homeassistant.exceptions import ServiceValidationError  # noqa: E402
from homeassistant.util import dt as dt_util  # noqa: E402

HUB = "entry_wz"
REMOTE = "remote.wz"
FIRE = "media_player.fire"


def _run(test):
    async def run():
        with tempfile.TemporaryDirectory() as folder:
            from harmony_deck import lock, offtimer, switchoff
            from harmony_deck.const import DOMAIN

            hass = HomeAssistant(folder)
            calls = []

            async def svc(call):
                calls.append((call.service, call.data.get("device") or call.data["entity_id"]))

            for domain, name in (("remote", "turn_off"), ("remote", "send_command"), ("androidtv", "adb_command")):
                hass.services.async_register(domain, name, svc)
            hass.data[DOMAIN] = {"settings": {}}
            with pytest.MonkeyPatch.context() as patch:
                patch.setattr(lock, "lock_hubs", lambda _hass: {HUB: {"remote": REMOTE, "title": "Living room"}})
                patch.setattr(switchoff, "linked_fires", lambda _hass, _remote: [FIRE])
                timer = offtimer.OffTimer(hass)
                await timer.async_load()
                hass.data[DOMAIN]["off_timer"] = timer
                offtimer.async_register_services(hass)
                await test(hass, timer, calls, patch)
            await hass.async_stop(force=True)

    loop = asyncio.new_event_loop()
    try:
        loop.run_until_complete(run())
    finally:
        loop.close()


async def _service(hass, name, **data):
    await hass.services.async_call("harmony_deck", name, {"hub": REMOTE, **data}, blocking=True)


def test_switches_the_activity_off_once_at_the_end():
    async def test(hass, timer, calls, _patch):
        hass.states.async_set(REMOTE, "on", {"current_activity": "Movie"})
        hass.states.async_set(FIRE, "playing")
        seen = []
        timer.async_add_listener(lambda: seen.append(1))
        await _service(hass, "start_off_timer", minutes=30)
        await _service(hass, "start_off_timer", minutes=30, extend=True)
        end = timer.until(HUB)
        assert timedelta(minutes=59) < end - dt_util.utcnow() <= timedelta(minutes=60) and len(seen) == 2
        hass.states.async_set(REMOTE, "on", {"current_activity": "Music"})     # another activity: the timer goes on
        await timer._check(HUB, end - timedelta(seconds=1))
        assert not calls and timer.until(HUB) == end
        await timer._check(HUB, end + timedelta(seconds=1))
        await hass.async_block_till_done()
        assert calls == [("turn_off", REMOTE)] and timer.until(HUB) is None and len(seen) == 3

    _run(test)


def test_fire_tv_without_activity_and_related_devices():
    async def test(hass, timer, calls, patch):
        from harmony_deck import switchoff

        patch.setattr(switchoff, "related_devices", lambda _hass, _remote: ["TV"])
        hass.states.async_set(REMOTE, "off", {"current_activity": "PowerOff"})
        hass.states.async_set(FIRE, "idle")
        await _service(hass, "start_off_timer", minutes=15)
        await timer._check(HUB, timer.until(HUB) + timedelta(seconds=1))
        await hass.async_block_till_done()
        assert calls == [("adb_command", FIRE), ("send_command", "TV")]

    _run(test)


def test_ends_by_itself_when_the_room_is_off():
    async def test(hass, timer, calls, _patch):
        hass.states.async_set(REMOTE, "on", {"current_activity": "Movie"})
        await _service(hass, "start_off_timer", minutes=30)
        now = dt_util.utcnow()
        hass.states.async_set(REMOTE, "off", {"current_activity": "PowerOff"})
        await timer._check(HUB, now)
        hass.states.async_set(REMOTE, "unavailable")                            # a lost connection is not "off"
        await timer._check(HUB, now + timedelta(seconds=30))
        assert timer.until(HUB) is not None
        hass.states.async_set(REMOTE, "off", {"current_activity": "PowerOff"})
        await timer._check(HUB, now + timedelta(seconds=40))
        await timer._check(HUB, now + timedelta(seconds=61))
        assert timer.until(HUB) is None and not calls

    _run(test)


def test_unreachable_hub_is_tried_again_then_given_up():
    async def test(hass, timer, calls, _patch):
        hass.states.async_set(REMOTE, "on", {"current_activity": "Movie"})
        await timer.async_begin(HUB, 15)
        end = timer.until(HUB)
        hass.states.async_set(REMOTE, "unavailable")
        await timer._check(HUB, end + timedelta(minutes=1))
        assert HUB in timer.data
        hass.states.async_set(REMOTE, "on", {"current_activity": "Movie"})
        await timer._check(HUB, end + timedelta(minutes=16))                    # much too late: somebody watches again
        await hass.async_block_till_done()
        assert HUB not in timer.data and not calls

    _run(test)


def test_restart_cancel_and_refusals():
    async def test(hass, timer, calls, _patch):
        from harmony_deck.offtimer import OffTimer

        hass.states.async_set(REMOTE, "off", {})
        with pytest.raises(ServiceValidationError):
            await _service(hass, "start_off_timer", minutes=30)                 # nothing runs
        with pytest.raises(ServiceValidationError):
            await hass.services.async_call("harmony_deck", "start_off_timer", {"hub": "remote.other", "minutes": 30}, blocking=True)
        hass.states.async_set(REMOTE, "on", {"current_activity": "Movie"})
        await _service(hass, "start_off_timer", minutes=30)
        again = OffTimer(hass)
        await again.async_load()
        assert again.until(HUB) == timer.until(HUB)
        await _service(hass, "cancel_off_timer")
        await again.async_load()
        assert timer.until(HUB) is None and not again.data and not calls

    _run(test)


def test_related_devices_follow_the_setting(monkeypatch):
    from harmony_deck import collect, direct, switchoff
    from harmony_deck.const import DOMAIN

    class Hass:
        data = {DOMAIN: {"settings": {"offRelated": {REMOTE: True}, "helpHide": {REMOTE: {"Fire": ["Light"]}}}}}

    info = {REMOTE: {"setup": {"Movie": [{"device": "TV"}], "Fire": [{"device": "Fire Stick"}, {"device": "TV"}, {"device": "Light"}, {"device": "Lamp"}]},
                     "devices": {"TV": ["PowerOff"], "Light": ["PowerOff"], "Lamp": ["PowerToggle"], "Fire Stick": ["PowerOff"]}}}
    monkeypatch.setattr(collect, "collect_hubs", lambda _hass: (info, None))
    monkeypatch.setattr(direct, "fire_all", lambda _hass: {REMOTE: {"entity": FIRE, "device": "Fire Stick"}})
    assert switchoff.related_devices(Hass, REMOTE) == ["TV"]
    Hass.data[DOMAIN]["settings"]["offRelated"] = {}
    assert switchoff.related_devices(Hass, REMOTE) == []

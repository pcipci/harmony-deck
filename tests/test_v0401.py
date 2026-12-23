"""0.40.1: saving only what changed, renamed entities, the lock (several Fire TVs, actions), addresses, NG hiccups."""

import asyncio
from datetime import datetime, timedelta, timezone
import logging

import pytest
from homeassistant.core import HomeAssistant
from homeassistant.helpers import entity_registry as er

from custom_components.harmony_deck.hubs import hub_of
from custom_components.harmony_deck import direct, lock as L, ngwire, profiles as prof, traffic
from custom_components.harmony_deck.const import SETTING_KEYS

from test_integration_ha import DOMAIN, FIRE, REMOTE, _setup
from test_ng_wiring import HEALTH_NG, HOST_A, REMOTE_A, _setup as ng_setup, ng_routes, url


@pytest.fixture(autouse=True)
def _custom(enable_custom_integrations):
    yield


async def _caller(hass, hass_ws_client, token=None):
    client = await (hass_ws_client(hass, token) if token else hass_ws_client(hass))

    async def call(**msg):
        await client.send_json_auto_id(msg)
        return await client.receive_json()

    return call, client


# --- settings ---------------------------------------------------------------------------------------------------------

def test_save_touches_only_the_changed_keys():
    data = {"global": {"names": {"r": "WZ"}, "fireLinked": True}, "profiles": {"Standard": {"skin": "glass", "glow": "soft"}}, "assign": {}}
    prof.save(data, "Standard", {"skin": "dark", "bogus": 1}, SETTING_KEYS, ["glow", "fireLinked", "names"])
    assert data["global"] == {"fireLinked": True}, "marks of the migration cannot be removed by a card"
    assert data["profiles"]["Standard"] == {"skin": "dark"}
    with pytest.raises(ValueError):
        prof.save(data, "Gone", {"skin": "x"}, SETTING_KEYS)


async def test_old_or_empty_card_cannot_wipe_settings(hass: HomeAssistant, hass_ws_client):
    await _setup(hass)
    call, _ = await _caller(hass, hass_ws_client)
    await call(type="harmony_deck/save_settings", settings={"routing": {REMOTE: {"SAT": {"volume": "TV"}}}, "names": {REMOTE: "WZ"}, "skin": "glass"})
    res = (await call(type="harmony_deck/save_settings", settings={"helpNames": False}))["result"]
    assert res["settings"]["skin"] == "glass" and res["settings"]["names"] == {REMOTE: "WZ"} and "routing" in res["settings"]
    await call(type="harmony_deck/save_settings", settings={})
    glob = hass.data[DOMAIN]["settings"]
    assert glob["fireLinked"] is True and glob["fireMoved"] is True and glob["names"] == {REMOTE: "WZ"}
    res = (await call(type="harmony_deck/save_settings", settings={}, remove=["skin"]))["result"]
    assert "skin" not in res["settings"] and res["settings"]["helpNames"] is False


async def test_save_into_a_gone_profile_is_refused(hass: HomeAssistant, hass_ws_client):
    await _setup(hass)
    call, _ = await _caller(hass, hass_ws_client)
    await call(type="harmony_deck/save_settings", settings={"skin": "glass"})
    await call(type="harmony_deck/profiles", action="create", name="Papa")
    await call(type="harmony_deck/profiles", action="rename", name="Papa", new_name="Vater")
    res = await call(type="harmony_deck/save_settings", settings={"skin": "dark"}, profile="Papa")
    assert not res["success"] and res["error"]["code"] == "unknown_profile"
    assert hass.data[DOMAIN]["profiles"]["Standard"] == {"skin": "glass"}


async def test_open_cards_hear_about_changes(hass: HomeAssistant, hass_ws_client):
    await _setup(hass)
    call, _ = await _caller(hass, hass_ws_client)
    other_call, other = await _caller(hass, hass_ws_client)
    assert (await other_call(type="harmony_deck/subscribe"))["success"]
    rev = (await call(type="harmony_deck/save_settings", settings={"skin": "glass"}))["result"]["rev"]
    event = (await asyncio.wait_for(other.receive_json(), 2))["event"]
    assert event == {"what": "settings", "rev": rev}
    assert (await call(type="harmony_deck/info"))["result"]["rev"] == rev


async def test_settings_follow_a_renamed_remote_and_player(hass: HomeAssistant):
    await _setup(hass)
    d = hass.data[DOMAIN]
    reg = er.async_get(hass)
    reg.async_get_or_create("media_player", "androidtv", "f1", suggested_object_id="fire_tv")
    d["settings"]["directDevices"] = {REMOTE: {"Fire": {"entity": FIRE, "volumeDirect": False, "fire": {}}}}
    d["settings"]["names"] = {REMOTE: "WZ"}
    d["profiles"]["Standard"] = {"hiddenHubs": [REMOTE], "favorites": {REMOTE: {"TV": ["Mute"]}}}
    hub = next(iter(L.lock_hubs(hass)))
    reg.async_update_entity(REMOTE, new_entity_id="remote.wz")
    reg.async_update_entity(FIRE, new_entity_id="media_player.cube")
    await hass.async_block_till_done()
    assert d["lock"].fire_entity(hub) == "media_player.cube"
    assert d["settings"]["names"] == {"remote.wz": "WZ"}
    assert d["profiles"]["Standard"] == {"hiddenHubs": ["remote.wz"], "favorites": {"remote.wz": {"TV": ["Mute"]}}}


# --- lock -------------------------------------------------------------------------------------------------------------

async def _two_fire(hass):
    _, harmony, calls = await _setup(hass)
    for i in "12":
        er.async_get(hass).async_get_or_create("media_player", "androidtv", f"f{i}", suggested_object_id=f"cube{i}")
    d = hass.data[DOMAIN]
    d["settings"]["directDevices"] = {REMOTE: {f"Fire {i}": {"entity": f"media_player.cube{i}", "volumeDirect": False, "fire": {}} for i in "12"}}
    await d["lock"].async_set_mode(harmony.entry_id, "always")
    hass.states.async_set("media_player.cube1", "off", {})
    hass.states.async_set("media_player.cube2", "playing", {"app_id": "com.netflix.ninja"})
    return d["lock"], harmony.entry_id, calls


async def _act(manager, hub):
    now = datetime.now(timezone.utc)
    await manager._check(hub, now)
    await manager._check(hub, now + timedelta(seconds=5))


async def test_every_fire_tv_of_a_hub_is_watched(hass: HomeAssistant):
    manager, hub, calls = await _two_fire(hass)
    res = manager.check_now(hub)
    assert res["fire_blocked"] is True and res["fire_app"] == "com.netflix.ninja"
    assert manager._note_seen(hub) and "com.netflix.ninja" in manager.hub(hub)["seen"]
    await _act(manager, hub)
    await hass.async_block_till_done()
    assert [c[2]["entity_id"] for c in calls if c[1] == "adb_command"] == ["media_player.cube2"]


async def test_hub_is_switched_off_without_the_adb_service(hass: HomeAssistant):
    manager, hub, calls = await _two_fire(hass)
    hass.services.async_remove("androidtv", "adb_command")
    hass.states.async_set(REMOTE, "on", {"activity_list": ["PowerOff", "SAT"], "current_activity": "SAT"})
    await _act(manager, hub)
    await hass.async_block_till_done()
    assert ("remote", "turn_off", {"entity_id": REMOTE}) in calls


async def test_actions_are_refused_while_locked(hass: HomeAssistant, hass_ws_client):
    _, harmony, _ = await _setup(hass)
    call, _ = await _caller(hass, hass_ws_client)
    await call(type="harmony_deck/save_settings", settings={"actions": {REMOTE: [{"id": "a1", "name": "Los", "steps": [{"type": "pause", "secs": 0.1}]}]}})
    await hass.data[DOMAIN]["lock"].async_set_mode(harmony.entry_id, "always")
    res = await call(type="harmony_deck/action/run", hub=REMOTE, action_id="a1")
    assert not res["success"] and res["error"]["code"] == "locked"
    from homeassistant.exceptions import ServiceValidationError

    with pytest.raises(ServiceValidationError):
        await hass.services.async_call(DOMAIN, "run_action", {"hub": REMOTE, "action": "a1"}, blocking=True)
    await hass.data[DOMAIN]["lock"].async_set_mode(harmony.entry_id, "off")
    assert (await call(type="harmony_deck/action/run", hub=REMOTE, action_id="a1"))["success"]
    await hass.async_block_till_done()


# --- privacy ----------------------------------------------------------------------------------------------------------

async def test_addresses_only_for_administrators(hass: HomeAssistant, hass_ws_client, hass_read_only_access_token, tmp_path, monkeypatch):
    await ng_setup(hass, tmp_path, monkeypatch, ng_routes(HOST_A))
    admin, _ = await _caller(hass, hass_ws_client)
    user, _ = await _caller(hass, hass_ws_client, hass_read_only_access_token)
    assert (await admin(type="harmony_deck/info"))["result"]["hubs"][REMOTE_A]["meta"]["host"] == HOST_A
    info, ng = (await user(type="harmony_deck/info"))["result"], (await user(type="harmony_deck/ng_get"))["result"]
    assert HOST_A not in str(info) and HOST_A not in str(ng)
    assert "macs" not in info["hubs"][REMOTE_A]["meta"] and info["hubs"][REMOTE_A]["meta"]["entry_id"]


async def test_typed_text_is_not_logged(hass: HomeAssistant, caplog):
    await _setup(hass)
    d = hass.data[DOMAIN]
    d["settings"]["direct"] = {REMOTE: {"entity": FIRE}}
    d["settings"]["trafficLog"] = True
    traffic.setup(hass)
    caplog.set_level(logging.INFO)
    for command in ("input text 'geheim wort'", "input keyevent 66"):
        await hass.services.async_call("androidtv", "adb_command", {"entity_id": FIRE, "command": command}, blocking=True)
    await hass.async_block_till_done()
    lines = " ".join(r.getMessage() for r in caplog.records if r.name.endswith("traffic"))
    assert "geheim" not in lines and "wort" not in lines and "input text ***" in lines and "input keyevent 66" in lines


# --- NG hub -----------------------------------------------------------------------------------------------------------

async def test_info_does_not_wait_when_data_is_known_and_tells_later(hass: HomeAssistant, hass_ws_client, tmp_path, monkeypatch):
    _, (entry,), _, _ = await ng_setup(hass, tmp_path, monkeypatch, ng_routes(HOST_A))
    await ngwire.async_refresh(hass)
    gate = asyncio.Event()

    async def slow(hass, **_kw):
        await gate.wait()
        ngwire.state_of(hass, entry.entry_id).status = "stale"

    monkeypatch.setattr(ngwire, "async_refresh", slow)
    call, client = await _caller(hass, hass_ws_client)
    await call(type="harmony_deck/subscribe")
    start = hass.loop.time()
    assert (await call(type="harmony_deck/info"))["success"]
    assert hass.loop.time() - start < 1.5
    gate.set()
    assert (await asyncio.wait_for(client.receive_json(), 2))["event"]["what"] == "hubs"


async def test_hub_that_was_off_at_start_is_asked_again_soon(hass: HomeAssistant, tmp_path, monkeypatch):
    routes = ng_routes(HOST_A)
    routes[url(HOST_A, "/health")] = asyncio.TimeoutError()
    _, (entry,), session, clock = await ng_setup(hass, tmp_path, monkeypatch, routes)
    await ngwire.async_refresh(hass)
    view = ngwire.hub_view(hass, hub_of(hass, entry.entry_id))
    assert view["status"] == "unreachable" and view["kind"] == "unknown"
    session.routes[url(HOST_A, "/health")] = (200, HEALTH_NG)
    clock.now += ngwire.RETRY_INTERVAL + 1
    await ngwire.async_refresh(hass)
    assert ngwire.hub_view(hass, hub_of(hass, entry.entry_id))["status"] == "ok"


# --- network devices --------------------------------------------------------------------------------------------------

async def test_volume_only_the_newest_value_is_sent(hass: HomeAssistant, hass_ws_client, monkeypatch):
    from custom_components.harmony_deck import directws

    await _setup(hass)
    hass.states.async_set("media_player.tv", "on", {"supported_features": 4, "volume_level": 0.3})
    hass.data[DOMAIN]["settings"]["directDevices"] = {REMOTE: {"TV": {"entity": "media_player.tv", "volumeDirect": True}}}
    sent, waits = [], [0.3, 0]

    async def slow(_hass):
        await asyncio.sleep(waits.pop(0))
        return {}

    async def run(_hass, _entity, _op, value, _ctx=None):
        sent.append(value)

    monkeypatch.setattr(directws, "load_confs", slow)
    monkeypatch.setattr(direct, "run", run)
    _, client = await _caller(hass, hass_ws_client)
    for value in (60, 20):
        await client.send_json_auto_id({"type": "harmony_deck/direct/volume", "hub": REMOTE, "device": "TV", "value": value})
    for _ in range(2):
        assert (await client.receive_json())["success"]
    assert sent == [20]


async def test_unload_ends_volume_steps_and_listeners(hass: HomeAssistant):
    entry, *_ = await _setup(hass)
    task = hass.async_create_background_task(asyncio.sleep(60), "steps")
    hass.data[DOMAIN]["_volume_steps"] = {"media_player.tv": task}
    assert await hass.config_entries.async_unload(entry.entry_id)
    await asyncio.sleep(0)
    assert task.cancelled() and "renames" not in hass.data[DOMAIN]

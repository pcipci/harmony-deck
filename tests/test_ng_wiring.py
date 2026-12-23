"""Source rework, step 2: the built-in NG layer wired into the hub info, NG settings per hub, websocket, diagnostics.

Only invented data: hosts from 192.0.2.0/24 (TEST-NET-1), fake ids, the fake token ``pat_TESTTOKEN123``. HTTP is a
small fake session; nothing leaves the test.
"""

from __future__ import annotations

import asyncio
import json
import logging
from pathlib import Path
import re

import aiohttp
import pytest
from homeassistant.core import HomeAssistant
from homeassistant.helpers import entity_registry as er
from homeassistant.setup import async_setup_component
from pytest_homeassistant_custom_component.common import MockConfigEntry

from custom_components.harmony_deck import hub, hubsettings, ngwire, sources
from custom_components.harmony_deck.diagnostics import async_get_config_entry_diagnostics
from custom_components.harmony_deck.ng.cache import NgCache
from custom_components.harmony_deck.ng.models import NgData, parse_activities, parse_inventory
from custom_components.harmony_deck.ng_layer import ng_layer
from custom_components.harmony_deck.hubs import hub_of
from custom_components.harmony_deck.providers.ng import DATA_KEY
from custom_components.harmony_deck.collect import collect_hubs
from custom_components.harmony_deck.public import load_confs

DOMAIN = "harmony_deck"
PACKAGE = Path(__file__).parents[1] / "custom_components" / "harmony_deck"

HOST_A = "192.0.2.10"
HOST_B = "192.0.2.20"
HOST_C = "192.0.2.30"
TOKEN = "pat_TESTTOKEN123"
REMOTE_A = "remote.hub_a"
REMOTE_B = "remote.hub_b"

TV = ["PowerOn", "PowerOff", "VolumeUp", "VolumeDown", "DirectionUp", "DirectionDown", "DirectionLeft", "DirectionRight", "OK", "ChannelUp", "ChannelDown", "InputHdmi1", "InputHdmi2"]
RX = ["PowerOn", "PowerOff", "VolumeUp", "VolumeDown", "Mute", "InputSat"]
CONSOLE = ["PowerToggle", "DirectionUp", "DirectionDown", "DirectionLeft", "DirectionRight", "OK", "Play", "Pause"]
ACTS = ["Watch TV", "Play Game", "Listen Music"]
CONF_A = {
    "Activities": {"PowerOff": "-1", "Watch TV": "100", "Play Game": "101", "Listen Music": "102"},
    "Devices": {"TV": {"commands": TV, "id": "1"}, "Receiver": {"commands": RX, "id": "2"}, "Console": {"commands": CONSOLE, "id": "3"}},
}

HEALTH_NG = {"status": "ok", "service": "hub_daemon", "version": "9.9.9"}
ACTIVITIES_A = {
    "currentId": "100",
    "activities": [
        {"id": "100", "name": "Watch TV", "deviceIds": ["1", "2"], "startSequence": [
            {"type": "Command", "deviceId": "1", "command": "PowerOn"},
            {"type": "Command", "deviceId": "1", "command": "InputHdmi1"},
            {"type": "Command", "deviceId": "2", "command": "InputSat"},
        ]},
        {"id": "101", "name": "Play Game", "deviceIds": ["1", "3"], "startSequence": [{"type": "Command", "deviceId": "1", "command": "InputHdmi2"}]},
        {"id": "102", "name": "Listen Music", "deviceIds": ["2"], "startSequence": []},
    ],
}
INVENTORY_A = {"devices": [
    {"id": "1", "name": "TV", "manufacturer": "ExampleCo", "model": "T-1", "commands": TV},
    {"id": "2", "name": "Receiver", "manufacturer": "ExampleCo", "model": "R-2", "type": "AudioVideoReceiver", "commands": RX},
    {"id": "3", "name": "Console", "commands": CONSOLE},
]}
ACTIVITIES_OTHER = {"activities": [
    {"id": "900", "name": "Movie Night", "deviceIds": ["7"], "startSequence": []},
    {"id": "901", "name": "Radio", "deviceIds": ["7"], "startSequence": []},
]}
INVENTORY_OTHER = {"devices": [{"id": "7", "name": "Projector"}]}


@pytest.fixture(autouse=True)
def _custom(enable_custom_integrations):
    yield


# --- fake HTTP and clock ----------------------------------------------------------------------------------------------

class _Response:
    def __init__(self, status, body):
        self.status, self._body = status, body

    async def read(self):
        return self._body


class _Request:
    def __init__(self, session, url, headers):
        self.session, self.url, self.headers = session, url, headers

    async def __aenter__(self):
        await asyncio.sleep(0)
        route = self.session.routes.get(self.url)
        if callable(route):
            route = route(self.headers)
        if route is None:
            raise ConnectionRefusedError(111, "refused")
        if isinstance(route, BaseException):
            raise route
        status, payload = route
        return _Response(status, json.dumps(payload).encode())

    async def __aexit__(self, *exc):
        return None


class FakeSession:
    def __init__(self, routes=None):
        self.routes = dict(routes or {})
        self.calls = []

    def get(self, url, *, headers=None, timeout=None, allow_redirects=True):
        assert allow_redirects is False and isinstance(timeout, aiohttp.ClientTimeout)
        self.calls.append((url, dict(headers or {})))
        return _Request(self, url, dict(headers or {}))

    def urls(self):
        return [u for u, _ in self.calls]


class Clock:
    def __init__(self):
        self.now = 1000.0

    def __call__(self):
        return self.now


def url(host, path):
    return f"http://{host}:8089{path}"


def ng_routes(host, activities=ACTIVITIES_A, inventory=INVENTORY_A, *, login=False):
    def guarded(payload):
        def answer(headers):
            if not login or headers.get("Authorization") == f"Bearer {TOKEN}":
                return 200, payload
            return 401, {"error": "unauthorized"}
        return answer

    return {url(host, "/health"): (200, HEALTH_NG), url(host, "/api/activities"): guarded(activities), url(host, "/api/inventory"): guarded(inventory)}


def _data(acts=ACTIVITIES_A, inv=INVENTORY_A):
    return NgData(activities=parse_activities(acts), devices=parse_inventory(inv))


# --- the pure layer -----------------------------------------------------------------------------------------------------

def test_ng_layer_inputs_roles_and_meta():
    public = hub.public_hub_info(hub.conf_commands(CONF_A), [*ACTS, "Party"])
    layer = ng_layer(public, _data())
    assert layer["fixit"]["Watch TV"] == {"TV": {"Power": "On", "Input": "Hdmi1"}, "Receiver": {"Power": "On", "Input": "Sat"}}
    assert layer["fixit"]["Play Game"] == {"TV": {"Power": "On", "Input": "Hdmi2"}, "Console": {"Power": "On", "Input": ""}}
    assert layer["setup"]["Watch TV"] == [{"device": "TV", "power": True, "input": "Hdmi1"}, {"device": "Receiver", "power": True, "input": "Sat"}]
    # roles per activity from the devices of that activity (public: one guess for all)
    assert public["activities"]["Watch TV"] == {"volume": "Receiver", "nav": "Console", "channel": "TV", "transport": "Console"}
    assert layer["activities"]["Watch TV"] == {"volume": "Receiver", "nav": "TV", "channel": "TV"}
    assert layer["activities"]["Play Game"] == {"volume": "TV", "nav": "Console", "channel": "TV", "transport": "Console"}
    assert layer["activities"]["Listen Music"] == {"volume": "Receiver"}
    assert layer["activities"]["Party"] == public["activities"]["Party"] and "Party" not in layer["fixit"]   # unknown to NG
    assert layer["deviceMeta"]["Receiver"] == {"manufacturer": "ExampleCo", "model": "R-2", "type": "AudioVideoReceiver"}
    assert "Console" not in layer["deviceMeta"] and layer["devices"] == public["devices"]
    # without public devices the inventory fills them; names are matched without regard to case
    bare = ng_layer(hub.public_hub_info(None, ["watch tv"]), _data())
    assert set(bare["devices"]) == {"TV", "Receiver", "Console"} and bare["fixit"]["watch tv"]["TV"]["Input"] == "Hdmi1"


def test_combine_keeps_user_first_and_marks_ng():
    public = hub.public_hub_info(hub.conf_commands(CONF_A), ACTS)
    layer = ng_layer(public, _data())
    info = hub.combine_hub_info(layer, public, {"Watch TV": {"nav": "Console"}}, {"Play Game": []}, source_kind="ng")
    assert info["routingSource"] == "ng" and info["activitiesAuto"]["Watch TV"]["nav"] == "TV"
    assert info["activities"]["Watch TV"]["nav"] == "Console" and info["setup"]["Play Game"] == []
    assert info["setupAuto"]["Play Game"][0] == {"device": "TV", "power": True, "input": "Hdmi2"}


# --- inside Home Assistant -------------------------------------------------------------------------------------------

async def _setup(hass, tmp_path, monkeypatch, routes, *, hosts=(HOST_A,), clock=None):
    monkeypatch.setattr(hass.config, "config_dir", str(tmp_path))
    (tmp_path / "harmony_hubA.conf").write_text(json.dumps(CONF_A), encoding="utf-8")
    session = FakeSession(routes)
    monkeypatch.setattr(ngwire, "_session", lambda _hass: session)
    clock = clock or Clock()
    monkeypatch.setattr(ngwire, "_now", clock)
    hass.data[DATA_KEY] = {"cache": NgCache(clock=clock), "providers": {}}
    registry = er.async_get(hass)
    harmonies = []
    for n, (host, remote) in enumerate(zip(hosts, (REMOTE_A, REMOTE_B))):
        uid = "hubA" if n == 0 else f"hub{n}"
        entry = MockConfigEntry(domain="harmony", title=f"Hub {n}", unique_id=uid, data={"host": host, "name": f"Hub {n}"})
        entry.add_to_hass(hass)
        registry.async_get_or_create("remote", "harmony", uid, config_entry=entry, suggested_object_id=remote.split(".")[1])
        hass.states.async_set(remote, "off", {"activity_list": ["PowerOff", *ACTS], "current_activity": "PowerOff"})
        harmonies.append(entry)
    assert await async_setup_component(hass, "http", {})
    deck = MockConfigEntry(domain=DOMAIN, title="Harmony Deck")
    deck.add_to_hass(hass)
    assert await hass.config_entries.async_setup(deck.entry_id)
    await hass.async_block_till_done()
    await load_confs(hass)
    return deck, harmonies, session, clock


async def _ws(hass, hass_ws_client, token=None):
    client = await hass_ws_client(hass, token) if token else await hass_ws_client(hass)

    async def call(**msg):
        await client.send_json_auto_id(msg)
        return await client.receive_json()

    return call


def _status(hass, entry):
    return ngwire.hub_view(hass, hub_of(hass, entry.entry_id))["status"]


async def test_enrichment_fills_inputs_and_roles_user_wins(hass: HomeAssistant, hass_ws_client, tmp_path, monkeypatch):
    _, (entry,), session, _ = await _setup(hass, tmp_path, monkeypatch, ng_routes(HOST_A))
    call = await _ws(hass, hass_ws_client)
    res = await call(type="harmony_deck/info")
    assert res["success"], res
    info = res["result"]["hubs"][REMOTE_A]
    assert info["routingSource"] == "ng" and info["sourceName"] is None and info["commandSource"] == "harmony_hubA.conf"
    assert info["fixit"]["Watch TV"]["TV"]["Input"] == "Hdmi1" and info["fixit"]["Watch TV"]["Receiver"]["Input"] == "Sat"
    assert info["activities"]["Watch TV"]["nav"] == "TV" and info["activities"]["Play Game"]["nav"] == "Console"
    assert info["deviceMeta"]["TV"] == {"manufacturer": "ExampleCo", "model": "T-1"}
    assert res["result"]["diagnostics"]["ng"] == 1 and _status(hass, entry) == "ok"
    assert url(HOST_A, "/health") in session.urls()
    # the user's routing and setup lists still win
    res = await call(type="harmony_deck/save_settings", settings={
        "routing": {REMOTE_A: {"Watch TV": {"nav": "Console", "volume": "-"}}},
        "setupEdit": {REMOTE_A: {"Watch TV": [{"device": "TV", "input": "InputHdmi2"}]}},
    })
    assert res["success"]
    calls = len(session.calls)
    info = (await call(type="harmony_deck/info"))["result"]["hubs"][REMOTE_A]
    assert info["activities"]["Watch TV"] == {"nav": "Console", "channel": "TV"}
    assert info["activitiesAuto"]["Watch TV"] == {"volume": "Receiver", "nav": "TV", "channel": "TV"}
    assert info["setup"]["Watch TV"] == [{"device": "TV", "power": True, "input": "InputHdmi2", "manual": False}]
    assert info["setupAuto"]["Watch TV"][1] == {"device": "Receiver", "power": True, "input": "Sat"}
    assert len(session.calls) == calls, "a second info call within the cache time asks the hub nothing"


async def test_registered_source_skipped_for_ng_hub(hass: HomeAssistant, tmp_path, monkeypatch):
    """Step 5 (plan 6.1): registered sources are asked only for hubs that are not NG hubs; before, the source won."""
    from test_hub import CONFIG

    _, (entry,), _, _ = await _setup(hass, tmp_path, monkeypatch, ng_routes(HOST_A))
    await ngwire.async_refresh(hass)
    assert _status(hass, entry) == "ok"

    class Src:
        name = "extras"

        def hub_config(self, _entry):
            return CONFIG

    src = Src()
    sources.register_source(hass, src)
    try:
        hubs, diag = collect_hubs(hass)
        assert hubs[REMOTE_A]["routingSource"] == "ng" and hubs[REMOTE_A]["sourceName"] is None and diag["ng"] == 1
        assert diag["sourcesSkipped"] == 1
        # with the NG layer switched off for this hub the source is asked again
        hubsettings.async_set_hub(hass, entry.entry_id, enabled=False)
        hubs, diag = collect_hubs(hass)
        assert hubs[REMOTE_A]["routingSource"] == "core" and hubs[REMOTE_A]["sourceName"] == "extras" and diag["sourcesSkipped"] == 0
    finally:
        sources.unregister_source(hass, src)


async def test_mismatch_and_same_host(hass: HomeAssistant, tmp_path, monkeypatch):
    routes = {**ng_routes(HOST_A, ACTIVITIES_OTHER, INVENTORY_OTHER), **ng_routes(HOST_C)}
    _, (a, b), session, _ = await _setup(hass, tmp_path, monkeypatch, routes, hosts=(HOST_A, HOST_A))
    await ngwire.async_refresh(hass)
    assert _status(hass, a) == "same_host" and _status(hass, b) == "same_host"
    assert ngwire.hub_view(hass, hub_of(hass, a.entry_id))["same_host_as"] == ["Hub 1"] and session.calls == [], "same address: nobody is asked"
    # the second hub gets its own address; the first one has the data of another hub there
    hubsettings.async_set_hub(hass, b.entry_id, host=HOST_C)
    await ngwire.async_refresh(hass)
    assert _status(hass, a) == "mismatch" and ngwire.layer_data(hass, a.entry_id) is None
    assert ngwire.hub_view(hass, hub_of(hass, a.entry_id))["match"]["reason"] == "activities"
    hubs, _ = collect_hubs(hass)
    assert hubs[REMOTE_A]["routingSource"] == "public" and hubs[REMOTE_A]["fixit"] == {}
    assert _status(hass, b) == "ok" and hubs[REMOTE_B]["routingSource"] == "ng"


async def test_needs_token_token_and_rejected(hass: HomeAssistant, tmp_path, monkeypatch):
    _, (entry,), session, _ = await _setup(hass, tmp_path, monkeypatch, ng_routes(HOST_A, login=True))
    await ngwire.async_refresh(hass)
    view = ngwire.hub_view(hass, hub_of(hass, entry.entry_id))
    assert view["status"] == "needs_token" and view["login_required"] is True and view["has_token"] is False
    assert url(HOST_A, "/api/inventory") not in session.urls(), "no data request without a token"
    hubsettings.async_set_hub(hass, entry.entry_id, token="pat_WRONG000")
    ngwire.forget(hass, entry.entry_id)
    await ngwire.async_refresh(hass)
    assert _status(hass, entry) == "token_rejected"
    hubsettings.async_set_hub(hass, entry.entry_id, token=TOKEN)
    ngwire.forget(hass, entry.entry_id)
    await ngwire.async_refresh(hass)
    assert _status(hass, entry) == "ok" and collect_hubs(hass)[0][REMOTE_A]["routingSource"] == "ng"
    assert all(h.get("Authorization") is None for u, h in session.calls if u.endswith("/health"))


async def test_stale_unreachable_and_original_hub(hass: HomeAssistant, tmp_path, monkeypatch):
    routes = ng_routes(HOST_A)
    _, (a, b), session, clock = await _setup(hass, tmp_path, monkeypatch, routes, hosts=(HOST_A, HOST_B))
    await ngwire.async_refresh(hass)
    assert _status(hass, a) == "ok"
    view_b = ngwire.hub_view(hass, hub_of(hass, b.entry_id))
    assert view_b["status"] == "none" and view_b["kind"] == "original"       # port closed: an original hub
    health_b = session.urls().count(url(HOST_B, "/health"))
    # the NG hub goes away: after the cache time its old data stays in use, marked stale
    for path in ("/health", "/api/activities", "/api/inventory"):
        routes[url(HOST_A, path)] = asyncio.TimeoutError()
    session.routes = routes
    clock.now += 400
    await ngwire.async_refresh(hass)
    view = ngwire.hub_view(hass, hub_of(hass, a.entry_id))
    assert view["status"] == "stale" and view["last_error"] == "timeout" and view["kind"] == "ng"
    assert collect_hubs(hass)[0][REMOTE_A]["fixit"]["Watch TV"]["TV"]["Input"] == "Hdmi1"
    # the original hub is not asked again before the detection interval
    assert session.urls().count(url(HOST_B, "/health")) == health_b
    clock.now += ngwire.DETECT_INTERVAL
    await ngwire.async_refresh(hass)
    assert session.urls().count(url(HOST_B, "/health")) == health_b + 1
    # without any cached data an unreachable hub is not enriched
    ngwire.forget(hass, a.entry_id)
    hass.data[DATA_KEY]["cache"].invalidate()
    routes[url(HOST_A, "/health")] = (200, HEALTH_NG)
    routes[url(HOST_A, "/api/activities")] = (200, ACTIVITIES_A)
    clock.now += 1000
    await ngwire.async_refresh(hass)
    assert _status(hass, a) == "unreachable" and ngwire.layer_data(hass, a.entry_id) is None
    assert collect_hubs(hass)[0][REMOTE_A]["routingSource"] == "public"


async def test_no_host_disabled_and_info_survives_errors(hass: HomeAssistant, hass_ws_client, tmp_path, monkeypatch):
    _, (entry,), session, _ = await _setup(hass, tmp_path, monkeypatch, ng_routes(HOST_A))
    hubsettings.async_set_hub(hass, entry.entry_id, enabled=False)
    await ngwire.async_refresh(hass)
    assert _status(hass, entry) == "disabled" and session.calls == []

    async def boom(*_a, **_k):
        raise RuntimeError("broken")

    monkeypatch.setattr(ngwire, "_refresh_hub", boom)
    hubsettings.async_set_hub(hass, entry.entry_id, enabled=True)
    call = await _ws(hass, hass_ws_client)
    res = await call(type="harmony_deck/info")
    assert res["success"] and res["result"]["hubs"][REMOTE_A]["routingSource"] == "public"

    async def slow(*_a, **_k):
        await asyncio.sleep(30)

    monkeypatch.setattr(ngwire, "_refresh_hub", slow)
    monkeypatch.setattr(ngwire, "DEFAULT_TIMEOUT", 0.05)
    await asyncio.wait_for(ngwire.async_ensure_fresh(hass, wait=0.05), 1)      # never waits longer than allowed
    ngwire.stop(hass)


async def test_websocket_settings_token_never_returned(hass: HomeAssistant, hass_ws_client, hass_read_only_access_token, tmp_path, monkeypatch, caplog):
    caplog.set_level(logging.DEBUG)
    deck, (entry,), _, _ = await _setup(hass, tmp_path, monkeypatch, ng_routes(HOST_A, login=True))
    call = await _ws(hass, hass_ws_client)
    res = await call(type="harmony_deck/ng_get")
    assert res["success"] and res["result"]["hubs"][entry.entry_id]["has_token"] is False
    res = await call(type="harmony_deck/ng_check", entry_id=entry.entry_id)
    hub_view = res["result"]["hubs"][entry.entry_id]
    assert hub_view["status"] == "needs_token" and hub_view["kind"] == "ng" and hub_view["login_required"] is True
    assert hub_view["host"] == HOST_A

    res = await call(type="harmony_deck/ng_set", entry_id=entry.entry_id, token=TOKEN)
    assert res["success"] and res["result"]["hubs"][entry.entry_id]["has_token"] is True
    assert deck.options["ng_hubs"][entry.entry_id]["token"] == TOKEN           # stored in Home Assistant's storage only
    res = await call(type="harmony_deck/ng_check", entry_id=entry.entry_id)
    assert res["result"]["hubs"][entry.entry_id]["status"] == "ok"
    seen = [res]
    seen.append(await call(type="harmony_deck/ng_get"))
    seen.append(await call(type="harmony_deck/ng_get", entry_id=entry.entry_id))
    seen.append(await call(type="harmony_deck/info"))
    assert seen[-1]["result"]["hubs"][REMOTE_A]["routingSource"] == "ng"
    diag = await async_get_config_entry_diagnostics(hass, deck)
    ng = diag["ng"][entry.entry_id]
    assert ng["token"] == "***" and ng["status"] == "ok" and ng["host"] == HOST_A and "has_token" not in ng
    assert ng["counts"]["inputs"] == 3 and ng["counts"]["enrichedRemotes"] == 1
    for item in [*seen, diag]:
        assert TOKEN not in json.dumps(item, default=str)

    # errors and checks
    assert (await call(type="harmony_deck/ng_set", entry_id=entry.entry_id, host="http://192.0.2.10/x"))["error"]["code"] == "invalid_host"
    assert (await call(type="harmony_deck/ng_set", entry_id="nope", token="x"))["error"]["code"] == "not_found"
    assert (await call(type="harmony_deck/ng_check", entry_id=deck.entry_id))["error"]["code"] == "not_found"
    res = await call(type="harmony_deck/ng_set", entry_id=entry.entry_id, host=HOST_C, enabled=False)
    view = res["result"]["hubs"][entry.entry_id]
    assert view["host_override"] == HOST_C and view["host"] == HOST_C and view["enabled"] is False and view["status"] == "disabled"
    res = await call(type="harmony_deck/ng_set", entry_id=entry.entry_id, host="", enabled=True)
    assert res["result"]["hubs"][entry.entry_id]["host_override"] is None
    # empty token text deletes the token
    res = await call(type="harmony_deck/ng_set", entry_id=entry.entry_id, token="")
    assert res["result"]["hubs"][entry.entry_id]["has_token"] is False and "ng_hubs" not in deck.options
    diag = await async_get_config_entry_diagnostics(hass, deck)
    assert diag["ng"][entry.entry_id]["token"] == "not set"

    # administrators only for changes and checks; reading works for everyone (without the token)
    other = await _ws(hass, hass_ws_client, hass_read_only_access_token)
    for msg in ({"type": "harmony_deck/ng_set", "entry_id": entry.entry_id, "token": "pat_X"}, {"type": "harmony_deck/ng_check", "entry_id": entry.entry_id}):
        res = await other(**msg)
        assert not res["success"] and res["error"]["code"] == "unauthorized"
    res = await other(type="harmony_deck/ng_get")
    assert res["success"] and res["result"]["admin"] is False
    assert "ng_hubs" not in deck.options
    # Home Assistant's own websocket debug log prints every received message (outside Harmony Deck's control);
    # every other log record, Harmony Deck's included, must not hold the token
    others = [r for r in caplog.records if not r.name.startswith("homeassistant.components.websocket_api")]
    assert others and not any(TOKEN in r.getMessage() for r in others)


def test_new_modules_never_log_or_format_the_token():
    log_call = re.compile(r"(_LOGGER|logging|logger|log)\.\w+\(|print\(")
    found = []
    for name in ("ngwire.py", "ngws.py", "hubsettings.py", "ng_layer.py", "diagnostics.py"):
        for n, line in enumerate((PACKAGE / name).read_text(encoding="utf-8").splitlines(), 1):
            if log_call.search(line) and re.search(r"token|secret|settings|authorization", line, re.IGNORECASE):
                found.append(f"{name}:{n}")
            if ".reveal()" in line or "runtime_data" in line and name != "diagnostics.py":
                found.append(f"{name}:{n}")
    assert found == []

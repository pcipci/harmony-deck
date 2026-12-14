"""0.32: hub data without the internals of the Harmony integration (public source, source registry, routing editor)."""

import json
import re
from pathlib import Path

import pytest
from homeassistant.core import HomeAssistant

from custom_components.harmony_deck import hub, sources
from custom_components.harmony_deck.providers import HarmonyProvider
from custom_components.harmony_deck.status import collect_status
from custom_components.harmony_deck.websocket import collect_hubs

from test_hub import CONFIG
from test_integration_ha import DOMAIN, REMOTE, _setup

PACKAGE = Path(__file__).parents[1] / "custom_components" / "harmony_deck"

CONF = {
    "Activities": {"PowerOff": "-1", "SAT": "11", "XBOX": "12"},
    "Devices": {
        "Receiver": {"commands": ["PowerOff", "VolumeUp", "VolumeDown", "Mute", "InputSat"], "id": "1"},
        "TV": {"commands": ["PowerOn", "PowerOff", "DirectionUp", "DirectionDown", "DirectionLeft", "DirectionRight", "OK", "ChannelUp", "ChannelDown"], "id": "2"},
        "SAT box": {"commands": ["PowerToggle", "ChannelUp", "ChannelDown", "Play", "Pause", "Stop"], "id": "3"},
    },
}


@pytest.fixture(autouse=True)
def _custom(enable_custom_integrations):
    yield


class _Source:
    def __init__(self, name, result):
        self.name, self.result, self.asked = name, result, 0

    def hub_config(self, entry):
        self.asked += 1
        if isinstance(self.result, Exception):
            raise self.result
        return self.result


class _Hass:
    def __init__(self):
        self.data = {}


# --- no internals of another integration --------------------------------------------------------------------------

# "_client" as a name of its own (``._client``, ``"_client"``, ``getattr(x, "_client")``); the public helper names of
# Home Assistant (``aiohttp_client``, ``async_get_clientsession``) are not matched.
_PRIVATE_CLIENT = re.compile(r"(?<![A-Za-z0-9])_client(?![A-Za-z0-9_])")


def test_no_access_to_the_client_of_another_integration():
    allowed: list[str] = []      # deliberately empty: the Extras integration is the only place for this
    found = [f"{p.relative_to(PACKAGE)}:{n}" for p in PACKAGE.rglob("*.py") if "__pycache__" not in p.parts
             for n, line in enumerate(p.read_text(encoding="utf-8").splitlines(), 1) if _PRIVATE_CLIENT.search(line)]
    assert found == allowed


def test_guard_pattern_and_no_foreign_runtime_data():
    for bad in ("entry.runtime_data._client", 'getattr(data, "_client")', "x._client.send()"):
        assert _PRIVATE_CLIENT.search(bad), bad
    for good in ("from homeassistant.helpers.aiohttp_client import async_get_clientsession", "NgClient(session)", "self._clients"):
        assert not _PRIVATE_CLIENT.search(good), good
    # runtime_data is only read from Harmony Deck's own entry (never from harmony / harmony_ng entries)
    for path in [*(PACKAGE / "ng").rglob("*.py"), PACKAGE / "detect.py", *(PACKAGE / "providers").rglob("*.py")]:
        assert "runtime_data" not in path.read_text(encoding="utf-8"), path.name


# --- registry ------------------------------------------------------------------------------------------------------

def test_registry_order_errors_and_removal():
    hass = _Hass()
    broken, empty, first, second = _Source("broken", RuntimeError("changed")), _Source("empty", None), _Source("a", {"device": []}), _Source("b", {"x": 1})
    assert sources.hub_config_from_sources(hass, object()) is None            # nothing registered
    for src in (broken, empty, first, second):
        sources.register_source(hass, src)
    sources.register_source(hass, first)                                       # twice: once
    assert sources.registered_sources(hass) == ["broken", "empty", "a", "b"]
    assert sources.hub_config_with_source(hass, object()) == ({"device": []}, "a")
    assert broken.asked == 1 and empty.asked == 1 and second.asked == 0       # the error was swallowed, order kept
    sources.unregister_source(hass, first)
    sources.unregister_source(hass, first)                                     # unknown: ignored
    assert sources.hub_config_from_sources(hass, object()) == {"x": 1}
    assert "harmony_deck_sources" in hass.data and DOMAIN not in hass.data    # independent of the integration's data


# --- public source -------------------------------------------------------------------------------------------------

def test_auto_roles_unique_and_ambiguous():
    devices = hub.conf_commands(CONF)
    # volume: only the receiver; nav: only the TV; channel: TV and SAT box (the box, since 0.35); transport: SAT box
    assert hub.auto_roles(devices) == {"volume": "Receiver", "nav": "TV", "channel": "SAT box", "transport": "SAT box"}
    assert hub.auto_roles({"A": ["VolumeUp"], "B": ["VolumeDown"]}) == {}            # nobody has both
    assert hub.auto_roles({"TV": ["volumeup", "volumedown"]}) == {"volume": "TV"}     # case does not matter
    assert hub.auto_roles({"Box": ["DirectionUp", "DirectionDown", "DirectionLeft", "DirectionRight", "Select"]}) == {"nav": "Box"}


def test_public_hub_info():
    acts = hub.activity_names(["PowerOff", "SAT", "XBOX"], "PowerOff")
    info = hub.public_hub_info(hub.conf_commands(CONF), acts)
    assert info["devices"]["TV"][0] == "PowerOn" and info["deviceMeta"] == {} and info["setup"] == {} and info["fixit"] == {}
    guess = {"volume": "Receiver", "nav": "TV", "channel": "SAT box", "transport": "SAT box"}
    assert info["activities"] == {"SAT": guess, "XBOX": guess}
    # no conf file: activities without routing, no devices
    assert hub.public_hub_info(None, ["SAT"]) == {"devices": {}, "deviceMeta": {}, "activities": {"SAT": {}}, "setup": {}, "fixit": {}}
    # empty activity list: the conf file's activities, the running one is never lost
    assert hub.activity_names([], None, hub.conf_activities(CONF)) == ["SAT", "XBOX"]
    assert hub.activity_names(None, "Radio") == ["Radio"]
    assert hub.activity_names(["PowerOff"], "PowerOff") == []
    assert hub.conf_activities({"Activities": "bad"}) == [] and hub.conf_activities(None) == []


# --- routing of the user -------------------------------------------------------------------------------------------

def test_clean_routing():
    raw = {
        REMOTE: {"SAT": {"volume": "Receiver", "nav": "", "bogus": "TV", "channel": 3, "transport": "-"}, "Empty": {"nav": ""}, "": {"nav": "TV"}, "Bad": "x"},
        "remote.empty": {},
        5: {"SAT": {"nav": "TV"}},
        "remote.long": {"A" * 200: {"nav": "B" * 200}},
    }
    assert hub.clean_routing(raw) == {
        REMOTE: {"SAT": {"volume": "Receiver", "transport": "-"}},
        "remote.long": {"A" * 80: {"nav": "B" * 80}},
    }
    assert hub.clean_routing(None) == {} and hub.clean_routing([]) == {}
    many = {f"remote.r{n}": {"A": {"nav": "TV"}} for n in range(50)}
    assert len(hub.clean_routing(many)) == hub.MAX_ROUTING_HUBS


def test_merge_order_user_then_source_then_public():
    public = hub.public_hub_info(hub.conf_commands(CONF), ["SAT", "XBOX"])
    core = hub.hub_info(CONFIG)
    user = {"SAT": {"volume": "TV", "transport": "-"}, "Movie": {"channel": "Player"}}
    # with a hub source: its routing is the automatic one, setup and device details come from it
    both = hub.combine_hub_info(core, public, user)
    assert both["routingSource"] == "core" and both["activitiesAuto"] == core["activities"]
    assert both["activities"]["Movie"] == {"volume": "Amplifier", "nav": "Player", "transport": "Player", "channel": "Player"}
    assert both["activities"]["SAT"] == {"volume": "TV"}                       # "-": the role on purpose without a device
    assert both["devices"] == core["devices"] and both["setup"] == core["setup"]
    # without: the public guess, overridden by the user
    alone = hub.combine_hub_info(None, public, user)
    assert alone["routingSource"] == "public" and alone["activitiesAuto"]["SAT"]["volume"] == "Receiver"
    assert alone["activities"]["SAT"] == {"volume": "TV", "nav": "TV", "channel": "SAT box"}
    assert alone["activities"]["XBOX"] == {"volume": "Receiver", "nav": "TV", "channel": "SAT box", "transport": "SAT box"}
    assert alone["setup"] == {} and alone["deviceMeta"] == {}


# --- inside Home Assistant -----------------------------------------------------------------------------------------

def _write_conf(hass, unique_id="hub1"):
    Path(hass.config.path(f"harmony_{unique_id}.conf")).write_text(json.dumps(CONF), encoding="utf-8")


async def _ws(hass, hass_ws_client):
    client = await hass_ws_client(hass)

    async def call(**msg):
        await client.send_json_auto_id(msg)
        return await client.receive_json()

    return call


async def test_hub_shown_without_any_source(hass: HomeAssistant, hass_ws_client, tmp_path, monkeypatch):
    monkeypatch.setattr(hass.config, "config_dir", str(tmp_path))
    await _setup(hass)
    hubs, diag = collect_hubs(hass, {})
    assert REMOTE in hubs and diag["readable"] == 1 and diag["core"] == 0 and diag["errors"] == []
    assert hubs[REMOTE]["activities"] == {"SAT": {}, "XBOX": {}} and hubs[REMOTE]["devices"] == {}
    assert hubs[REMOTE]["commandSource"] == "none" and hubs[REMOTE]["routingSource"] == "public"
    status = collect_status(hass)
    assert status["readable"] == 1 and list(status["hubs"].values())[0]["activity_names"] == ["SAT", "XBOX"]

    await hass.async_add_executor_job(_write_conf, hass)
    call = await _ws(hass, hass_ws_client)
    res = await call(type="harmony_deck/info")
    assert res["success"], res
    info = res["result"]["hubs"][REMOTE]
    assert info["commandSource"] == "harmony_hub1.conf" and info["routingSource"] == "public"
    assert info["activities"]["SAT"] == {"volume": "Receiver", "nav": "TV", "channel": "SAT box", "transport": "SAT box"}
    assert info["activitiesAuto"] == info["activities"] and info["setup"] == {} and info["fixit"] == {}
    assert res["result"]["diagnostics"]["provider"] == "harmony"

    # the user's routing: saved cleaned, laid over the automatic one, global for every profile
    res = await call(type="harmony_deck/save_settings", settings={"routing": {REMOTE: {"SAT": {"channel": "TV", "volume": "-", "x": "y"}}}})
    assert res["success"] and res["result"]["settings"]["routing"] == {REMOTE: {"SAT": {"channel": "TV", "volume": "-"}}}
    assert hass.data[DOMAIN]["settings"]["routing"] == {REMOTE: {"SAT": {"channel": "TV", "volume": "-"}}}
    res = await call(type="harmony_deck/info")
    info = res["result"]["hubs"][REMOTE]
    assert info["activities"]["SAT"] == {"nav": "TV", "transport": "SAT box", "channel": "TV"}
    assert info["activitiesAuto"]["SAT"] == {"volume": "Receiver", "nav": "TV", "channel": "SAT box", "transport": "SAT box"}
    # the lock offers the devices with their own PowerOff from the conf file
    res = await call(type="harmony_deck/lock/get")
    assert res["result"]["hubs"][REMOTE]["power_devices"] == ["Receiver", "TV"]


async def test_registered_source_wins_and_may_fail(hass: HomeAssistant, tmp_path, monkeypatch):
    monkeypatch.setattr(hass.config, "config_dir", str(tmp_path))
    await _setup(hass)
    core = _Source("core", CONFIG)
    sources.register_source(hass, _Source("broken", RuntimeError("layout changed")))
    sources.register_source(hass, core)
    hubs, diag = collect_hubs(hass, {}, {REMOTE: {"Movie": {"volume": "Player"}}})
    info = hubs[REMOTE]
    assert info["routingSource"] == "core" and info["commandSource"] == "live" and diag["core"] == 1
    assert info["activitiesAuto"]["Movie"]["volume"] == "Amplifier" and info["activities"]["Movie"]["volume"] == "Player"
    assert set(info["devices"]) == {"Amplifier", "Player"} and diag["sources"] == ["broken", "core"]
    assert list(collect_status(hass)["hubs"].values())[0]["devices"] == 2
    # a source that returns something unusable: the hub stays, from the public data
    core.result = {"device": "nonsense"}
    hubs, diag = collect_hubs(hass, {})
    assert REMOTE in hubs and hubs[REMOTE]["routingSource"] == "public" and diag["errors"]


async def test_provider_actions(hass: HomeAssistant):
    calls = []

    async def svc(call):
        calls.append((call.service, dict(call.data)))

    for name in ("turn_on", "turn_off", "send_command"):
        hass.services.async_register("remote", name, svc)
    provider = HarmonyProvider(hass)
    assert provider.id == "harmony" and provider.capabilities["owns_activities"] and provider.hubs() == {}
    await provider.start_activity(REMOTE, "SAT")
    await provider.stop_activity(REMOTE)
    await provider.send_command(REMOTE, "TV", "OK")
    await provider.send_command(REMOTE, "TV", "OK", hold=1.5)
    assert calls == [
        ("turn_on", {"entity_id": REMOTE, "activity": "SAT"}),
        ("turn_off", {"entity_id": REMOTE}),
        ("send_command", {"entity_id": REMOTE, "device": "TV", "command": "OK"}),
        ("send_command", {"entity_id": REMOTE, "device": "TV", "command": "OK", "hold_secs": 1.5}),
    ]

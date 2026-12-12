"""0.33: the user's setup lists (which devices an activity switches on, with which input) over the hub sources."""

import json
from pathlib import Path

import pytest
from homeassistant.core import HomeAssistant

from custom_components.harmony_deck import hub, sources
from custom_components.harmony_deck.const import SETTING_KEYS
from custom_components.harmony_deck.profiles import GLOBAL_KEYS
from custom_components.harmony_deck.websocket import collect_hubs

from test_integration_ha import DOMAIN, REMOTE, _setup
from test_v032 import CONF, _Source, _ws

# A hub configuration with target states (fixit): Movie switches on the TV (input HDMI1) and the player.
CONFIG = {
    "device": [
        {"id": "1", "label": "TV", "controlGroup": []},
        {"id": "2", "label": "Player", "controlGroup": []},
        {"id": "3", "label": "Lamp", "controlGroup": []},
    ],
    "activity": [
        {"id": "10", "label": "Movie", "controlGroup": [], "fixit": {
            "1": {"id": "1", "Power": "On", "Input": "HDMI1"},
            "2": {"id": "2", "Power": "On"},
            "3": {"id": "3", "isManualPower": True},
        }},
        {"id": "11", "label": "Radio", "controlGroup": [], "fixit": {"2": {"id": "2", "Power": "On"}}},
    ],
}


@pytest.fixture(autouse=True)
def _custom(enable_custom_integrations):
    yield


def test_setup_edit_is_a_global_setting():
    assert "setupEdit" in SETTING_KEYS and "setupEdit" in GLOBAL_KEYS


def test_clean_setup_edit():
    raw = {
        REMOTE: {
            "Movie": [
                {"device": "TV", "input": "InputHdmi1"},
                {"device": "TV", "input": "InputHdmi2"},       # duplicate device: the first one stays
                {"device": "Player"},                           # input optional
                {"device": "Amp", "input": 5},                  # not a text: no input
                {"device": "", "input": "InputX"},              # no device: dropped
                "junk",
            ],
            "Quiet": [],                                        # on purpose nothing: kept
            "Bad": {"device": "TV"},                            # not a list: dropped
            "": [{"device": "TV"}],
        },
        "remote.empty": {},
        7: {"Movie": []},
        "remote.long": {"A" * 200: [{"device": "B" * 200, "input": "C" * 200}]},
    }
    assert hub.clean_setup_edit(raw) == {
        REMOTE: {
            "Movie": [{"device": "TV", "input": "InputHdmi1"}, {"device": "Player", "input": ""}, {"device": "Amp", "input": ""}],
            "Quiet": [],
        },
        "remote.long": {"A" * 80: [{"device": "B" * 80, "input": "C" * 80}]},
    }
    assert hub.clean_setup_edit(None) == {} and hub.clean_setup_edit([]) == {}


def test_clean_setup_edit_limits():
    many_hubs = {f"remote.r{n}": {"A": []} for n in range(50)}
    assert len(hub.clean_setup_edit(many_hubs)) == hub.MAX_ROUTING_HUBS
    many_acts = {REMOTE: {f"A{n}": [] for n in range(150)}}
    assert len(hub.clean_setup_edit(many_acts)[REMOTE]) == hub.MAX_ROUTING_ACTIVITIES
    many_devs = {REMOTE: {"A": [{"device": f"D{n}"} for n in range(50)]}}
    assert len(hub.clean_setup_edit(many_devs)[REMOTE]["A"]) == hub.MAX_SETUP_DEVICES


def test_merge_setup_replaces_instead_of_mixing():
    auto = hub.activity_setup(CONFIG)
    assert auto["Movie"] == [
        {"device": "TV", "power": True, "input": "HDMI1"},
        {"device": "Player", "power": True, "input": None},
        {"device": "Lamp", "power": False, "manual": True, "input": None},
    ]
    user = {"Movie": [{"device": "Player", "input": "InputHdmi2"}], "Quiet": []}
    merged = hub.merge_setup(auto, user)
    # the user's list replaces the whole automatic list of that activity (TV and Lamp are gone)
    assert merged["Movie"] == [{"device": "Player", "power": True, "input": "InputHdmi2", "manual": False}]
    assert merged["Radio"] == auto["Radio"]                       # no entry: automatic
    assert merged["Quiet"] == []                                  # empty list: switches nothing on
    assert hub.merge_setup(None, None) == {} and hub.merge_setup(auto, None) == auto
    # the automatic lists are not changed
    assert auto["Movie"][0]["device"] == "TV"
    # an empty input becomes None like in the hub's own lists
    assert hub.merge_setup({}, {"X": [{"device": "TV", "input": ""}]})["X"][0]["input"] is None


def test_combine_order_user_then_source_then_public():
    public = hub.public_hub_info(hub.conf_commands(CONF), ["SAT", "Movie"])
    core = hub.hub_info(CONFIG)
    user = {"Movie": [{"device": "TV", "input": "InputHdmi2"}], "SAT": [{"device": "Receiver", "input": "InputSat"}]}
    both = hub.combine_hub_info(core, public, None, user)
    assert both["setupAuto"] == core["setup"]
    assert both["setup"]["Movie"] == [{"device": "TV", "power": True, "input": "InputHdmi2", "manual": False}]
    assert both["setup"]["Radio"] == core["setup"]["Radio"]
    assert both["setup"]["SAT"][0]["device"] == "Receiver"
    # without a source: public data has no setup, only the user's lists appear
    alone = hub.combine_hub_info(None, public, None, user)
    assert alone["setupAuto"] == {} and set(alone["setup"]) == {"Movie", "SAT"}
    # without user lists the effective setup is the automatic one
    plain = hub.combine_hub_info(core, public)
    assert plain["setup"] == plain["setupAuto"] == core["setup"]


def _write_conf(hass, unique_id="hub1"):
    Path(hass.config.path(f"harmony_{unique_id}.conf")).write_text(json.dumps(CONF), encoding="utf-8")


async def test_ws_info_delivers_setup_and_save_cleans(hass: HomeAssistant, hass_ws_client, tmp_path, monkeypatch):
    monkeypatch.setattr(hass.config, "config_dir", str(tmp_path))
    await _setup(hass)
    await hass.async_add_executor_job(_write_conf, hass)
    call = await _ws(hass, hass_ws_client)
    res = await call(type="harmony_deck/info")
    info = res["result"]["hubs"][REMOTE]
    assert info["setup"] == {} and info["setupAuto"] == {} and info["sourceName"] is None
    assert res["result"]["diagnostics"]["sources"] == []

    raw = {REMOTE: {"SAT": [{"device": "Receiver", "input": "InputSat"}, {"device": "Receiver"}, {"device": "TV", "input": 3}], "XBOX": [], "Bad": "x"}}
    res = await call(type="harmony_deck/save_settings", settings={"setupEdit": raw})
    cleaned = {REMOTE: {"SAT": [{"device": "Receiver", "input": "InputSat"}, {"device": "TV", "input": ""}], "XBOX": []}}
    assert res["success"] and res["result"]["settings"]["setupEdit"] == cleaned
    assert hass.data[DOMAIN]["settings"]["setupEdit"] == cleaned            # global, not in a profile

    res = await call(type="harmony_deck/info")
    info = res["result"]["hubs"][REMOTE]
    assert info["setupAuto"] == {}
    assert info["setup"] == {
        "SAT": [{"device": "Receiver", "power": True, "input": "InputSat", "manual": False}, {"device": "TV", "power": True, "input": None, "manual": False}],
        "XBOX": [],
    }
    assert info["devices"]["Receiver"][-1] == "InputSat"                     # the command lists stay in devices


async def test_user_setup_wins_over_registered_source(hass: HomeAssistant, hass_ws_client, tmp_path, monkeypatch):
    monkeypatch.setattr(hass.config, "config_dir", str(tmp_path))
    await _setup(hass)
    src = _Source("extras", CONFIG)
    sources.register_source(hass, src)
    hubs, diag = collect_hubs(hass, {}, None, {REMOTE: {"Movie": [{"device": "Player", "input": ""}]}})
    info = hubs[REMOTE]
    assert info["sourceName"] == "extras" and diag["sources"] == ["extras"]
    assert info["setupAuto"]["Movie"][0] == {"device": "TV", "power": True, "input": "HDMI1"}
    assert info["setup"]["Movie"] == [{"device": "Player", "power": True, "input": None, "manual": False}]
    assert info["setup"]["Radio"] == info["setupAuto"]["Radio"]
    # the stored setting is the default
    hass.data[DOMAIN]["settings"]["setupEdit"] = {REMOTE: {"Radio": []}}
    hubs, _ = collect_hubs(hass, {})
    assert hubs[REMOTE]["setup"]["Radio"] == [] and hubs[REMOTE]["setup"]["Movie"] == hubs[REMOTE]["setupAuto"]["Movie"]
    # through the websocket: the active profile's merged settings carry the global setupEdit
    call = await _ws(hass, hass_ws_client)
    res = await call(type="harmony_deck/info")
    assert res["result"]["hubs"][REMOTE]["setup"]["Radio"] == []
    assert res["result"]["diagnostics"]["sources"] == ["extras"]
    sources.unregister_source(hass, src)

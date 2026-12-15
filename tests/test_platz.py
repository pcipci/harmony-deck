"""0.40: the four "Platz" values (size, smallest size, compact bar, swipe rows) are stored in the profile."""

import pytest
from homeassistant.core import HomeAssistant

from custom_components.harmony_deck import profiles as prof
from custom_components.harmony_deck.const import SETTING_KEYS

from test_integration_ha import _setup

PLATZ = ("fitMode", "fitMin", "compactBar", "swipeRows")


@pytest.fixture(autouse=True)
def _custom(enable_custom_integrations):
    yield


def test_keys_are_stored_per_profile():
    assert set(PLATZ) <= set(SETTING_KEYS)
    assert not set(PLATZ) & set(prof.GLOBAL_KEYS), "Platz belongs to the profile, not to the installation"
    assert set(prof.PLATZ_DEFAULTS) == set(PLATZ)
    # Defaults = the behaviour before 0.40 (no value in the browser).
    assert prof.PLATZ_DEFAULTS == {"fitMode": "100", "fitMin": 70, "compactBar": False, "swipeRows": False}


def test_clean_platz():
    good = {"fitMode": "auto", "fitMin": 60, "compactBar": True, "swipeRows": False, "skin": "glass"}
    assert prof.clean_platz(good) == good
    bad = {"fitMode": "55", "fitMin": True, "compactBar": "1", "swipeRows": 1, "skin": "glass"}
    assert prof.clean_platz(bad) == {"skin": "glass"}
    assert prof.clean_platz({"fitMin": 65}) == {}


def test_old_profile_without_keys_loads_unchanged():
    old = {"global": {"names": {"r": "WZ"}}, "profiles": {"Standard": {"skin": "pebble"}, "Tablet": {"glow": "soft"}}, "assign": {}}
    data = prof.migrate(old, SETTING_KEYS)
    assert data["profiles"] == {"Standard": {"skin": "pebble"}, "Tablet": {"glow": "soft"}}
    assert prof.merged(data, "Tablet") == {"names": {"r": "WZ"}, "glow": "soft"}      # no default is filled in


async def test_save_and_load_per_profile(hass: HomeAssistant, hass_ws_client):
    await _setup(hass)
    client = await hass_ws_client(hass)

    async def call(**msg):
        await client.send_json_auto_id(msg)
        res = await client.receive_json()
        assert res["success"], res
        return res["result"]

    before = (await call(type="harmony_deck/info"))["settings"]
    assert not set(PLATZ) & set(before)
    await call(type="harmony_deck/profiles", action="create", name="Handy")
    res = await call(type="harmony_deck/save_settings", profile="Handy", settings={**before, "fitMode": "auto", "fitMin": 60, "compactBar": True, "swipeRows": "x"})
    assert res["settings"]["fitMode"] == "auto" and res["settings"]["compactBar"] is True and "swipeRows" not in res["settings"]
    handy = (await call(type="harmony_deck/info", profile="Handy"))["settings"]
    assert handy["fitMin"] == 60 and handy["compactBar"] is True
    std = (await call(type="harmony_deck/info", profile="Standard"))["settings"]
    assert not set(PLATZ) & set(std), "the other profile keeps its defaults"

"""0.28: own key adaptations (names, symbols, elements, section titles, order) are cleaned and stored per profile; Glass colours."""

import pytest
from homeassistant.core import HomeAssistant

from custom_components.harmony_deck.keyedit import MARK, clean_key_edit

from test_integration_ha import DOMAIN, REMOTE, _setup


@pytest.fixture(autouse=True)
def _custom(enable_custom_integrations):
    yield


def test_clean_key_edit_shapes():
    raw = {REMOTE: {"Yamaha": {
        "names": {"Dsp-Movie": "Film", "Mute": "   ", "X": 5, "": "no"},
        "icons": {"Dsp-Movie": "mdi:movie-open", "Mute": "javascript:alert(1)", "Up": "no icon"},
        "sections": {"sound": "Raumklang", "menus": "", "bad": 7},
        "items": {"a1": {"type": "linetitle", "text": "Analog"}, "a2": {"type": "weird"}, "x y": {"type": "line"}, "a3": {"type": "gap"}, "lost": {"type": "line"}},
        "layout": {"inputs": ["B", MARK + "a1", "A", "B", MARK + "a2", MARK + "nope", MARK + "a3"], "sound": [], "x": "no"},
    }, "Empty": {"names": {}}}, "remote.none": "x", 5: {"A": {}}}
    got = clean_key_edit(raw)
    assert list(got) == [REMOTE] and list(got[REMOTE]) == ["Yamaha"]
    edit = got[REMOTE]["Yamaha"]
    assert edit["names"] == {"Dsp-Movie": "Film"}
    assert edit["icons"] == {"Dsp-Movie": "mdi:movie-open"}
    assert edit["sections"] == {"sound": "Raumklang", "menus": ""}            # an empty section name hides the title
    assert edit["layout"] == {"inputs": ["B", MARK + "a1", "A", MARK + "a3"]}       # unknown / duplicate entries dropped
    assert edit["items"] == {"a1": {"type": "linetitle", "text": "Analog"}, "a3": {"type": "gap", "text": ""}}   # unplaced and wrong ones dropped
    assert clean_key_edit("x") == {} and clean_key_edit({REMOTE: {"A": {"layout": {"s": [MARK + "z"]}}}}) == {}


async def test_save_key_edit_and_glass(hass: HomeAssistant, hass_ws_client):
    await _setup(hass)
    client = await hass_ws_client(hass)
    await client.send_json_auto_id({"type": "harmony_deck/save_settings", "settings": {
        "keyEdit": {REMOTE: {"Yamaha": {"names": {"Mute": "Stumm"}, "layout": {"inputs": ["A", MARK + "q"]}, "items": {"q": {"type": "line"}}}}},
        "glassAccent": "cyan", "glassPress": "disco"}})
    res = await client.receive_json()
    assert res["success"]
    got = res["result"]["settings"]
    assert got["keyEdit"][REMOTE]["Yamaha"]["items"] == {"q": {"type": "line", "text": ""}}
    assert got["glassAccent"] == "cyan" and "glassPress" not in got        # a wrong value is dropped
    # a profile key: it follows the profile, not the global part
    assert "keyEdit" not in hass.data[DOMAIN]["settings"]

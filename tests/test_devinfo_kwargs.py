"""info_kwargs turns a DeviceInfo into plain keywords (no ** unpacking of the DeviceInfo itself)."""

from homeassistant.helpers.device_registry import DeviceInfo

from custom_components.harmony_deck.devinfo import info_kwargs


def test_info_kwargs_plain_dict():
    info = DeviceInfo(identifiers={("harmony_deck", "x")}, name="Test", manufacturer="Harmony Deck")
    out = info_kwargs(info)
    assert type(out) is dict
    assert out["name"] == "Test" and out["identifiers"] == {("harmony_deck", "x")}


def test_info_kwargs_accepts_dict():
    assert info_kwargs({"name": "A"}) == {"name": "A"}

"""The central hub list (hubs.py) and the ids built from it.

Written against 0.40 and unchanged since: entity unique ids, device identifiers, lock storage and NG options of an
existing installation must stay byte-identical, else Home Assistant makes new entities and automations break.
"""

from pathlib import Path
import re

import pytest
from homeassistant.core import HomeAssistant
from homeassistant.helpers import device_registry as dr, entity_registry as er
from homeassistant.setup import async_setup_component
from pytest_homeassistant_custom_component.common import MockConfigEntry

from custom_components.harmony_deck import hubs, hubsettings, ngwire
from custom_components.harmony_deck.lock import lock_hubs
from custom_components.harmony_deck.collect import collect_hubs

DOMAIN = "harmony_deck"
HUB = "01HUBENTRY"
REMOTE = "remote.living"
PACKAGE = Path(__file__).parents[1] / "custom_components" / "harmony_deck"


@pytest.fixture(autouse=True)
def _custom(enable_custom_integrations):
    yield


async def _setup(hass: HomeAssistant):
    """One hub with a remote, one without, and a hub of the harmony_ng integration (not supported yet)."""
    registry = er.async_get(hass)
    for domain, entry_id, title, remote in (
        ("harmony", HUB, "Living", "living"),
        ("harmony", "02NOREMOTE", "Empty", None),
        ("harmony_ng", "03NG", "NG", "ng"),
    ):
        entry = MockConfigEntry(domain=domain, title=title, unique_id=entry_id.lower(), entry_id=entry_id)
        entry.add_to_hass(hass)
        if remote:
            registry.async_get_or_create("remote", domain, entry_id, config_entry=entry, suggested_object_id=remote)
            hass.states.async_set(f"remote.{remote}", "off", {"activity_list": ["PowerOff", "TV"], "current_activity": "PowerOff"})
    assert await async_setup_component(hass, "http", {})
    deck = MockConfigEntry(domain=DOMAIN, title="Harmony Deck", entry_id="00DECK")
    deck.add_to_hass(hass)
    assert await hass.config_entries.async_setup(deck.entry_id)
    await hass.async_block_till_done()
    return deck


async def test_ids_stay_as_they_are(hass: HomeAssistant, hass_storage):
    deck = await _setup(hass)
    entities = sorted(e.unique_id for e in er.async_entries_for_config_entry(er.async_get(hass), deck.entry_id))
    devices = sorted(i for d in dr.async_entries_for_config_entry(dr.async_get(hass), deck.entry_id) for i in d.identifiers)
    await hass.data[DOMAIN]["lock"].async_set_mode(HUB, "always")
    hubsettings.async_set_hub(hass, HUB, host="192.0.2.10")
    await ngwire.async_refresh(hass, only=HUB, session=object())
    assert entities == sorted(
        [f"00DECK_{HUB}_{k}" for k in ("actions", "differences", "hub_activities", "hub_devices", "hub_readable", "intervention",
                                       "interventions_today", "last_action", "lock", "lock_active", "lock_mode", "release",
                                       "release_minutes", "released_until", "sequence", "switch_off_at")]
        + [f"00DECK_02NOREMOTE_{k}" for k in ("differences", "hub_activities", "hub_devices", "hub_readable")]
        + ["00DECK_adb_found", "00DECK_hubs_found", "00DECK_network_control", "00DECK_ready"]
    )
    assert devices == [(DOMAIN, "00DECK"), (DOMAIN, f"00DECK_{HUB}"), (DOMAIN, "00DECK_02NOREMOTE")]
    assert list(hass_storage["harmony_deck.lock"]["data"]["hubs"]) == [HUB]
    assert dict(deck.options) == {"ng_hubs": {HUB: {"host": "192.0.2.10"}}}
    assert list(hass.data["harmony_deck_ng"]["hubs"]) == [HUB]
    found, diag = collect_hubs(hass)
    assert list(found) == [REMOTE] and (diag["entries"], diag["readable"]) == (2, 1)


async def test_hub_list(hass: HomeAssistant):
    await _setup(hass)
    found = hubs.hubs(hass)
    assert [(h.hub_id, h.kind, h.title, h.origin) for h in found] == [
        (HUB, "harmony", "Living", f"harmony:{HUB}"),
        ("02NOREMOTE", "harmony", "Empty", "harmony:02NOREMOTE"),
    ]
    assert [[r.entity_id for r in hubs.remotes(hass, h)] for h in found] == [[REMOTE], []]
    assert hubs.hub_of(hass, HUB) == found[0] and hubs.hub_of(hass, "03NG") is None and hubs.hub_of(hass, REMOTE) is None
    assert lock_hubs(hass) == {HUB: {"remote": REMOTE, "title": "Living"}}


def test_hub_ids():
    assert hubs.hub_id_of("harmony", "abc") == "abc", "the ids of existing hubs never get a prefix"
    assert hubs.hub_id_of("harmony_ng", "abc") == "harmony_ng:abc"


def test_only_hubs_py_goes_through_the_harmony_entries():
    loop = re.compile(r"async_entries\(\s*(HARMONY_DOMAIN|[\"']harmony[\"'])")
    users = [p.name for p in PACKAGE.rglob("*.py") if loop.search(p.read_text(encoding="utf-8"))]
    assert users == ["hubs.py"]

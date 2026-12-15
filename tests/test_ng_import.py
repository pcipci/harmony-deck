"""Source rework, step 5: ``hubsettings.async_import_ng`` (hand-over from Harmony Deck Extras 0.3) and registered
sources asked only for hubs that are not Harmony NG hubs.

Only invented data: hosts from 192.0.2.0/24 (TEST-NET-1), fake entry ids, the fake token ``pat_TESTTOKEN123``.
"""

from __future__ import annotations

import json
import logging

from homeassistant.core import HomeAssistant
from pytest_homeassistant_custom_component.common import MockConfigEntry

from custom_components.harmony_deck import hubsettings, ngwire, sources
from custom_components.harmony_deck.diagnostics import async_get_config_entry_diagnostics
from custom_components.harmony_deck.websocket import collect_hubs

from test_ng_wiring import HOST_A, HOST_B, REMOTE_A, REMOTE_B, TOKEN, _custom, _setup, ng_routes  # noqa: F401 (_custom: autouse fixture)

OTHER_TOKEN = "pat_TESTOTHER456"
HOST_X = "192.0.2.99"


def _stored(deck):
    return deck.options.get("ng_hubs", {})


def _no_token_in_logs(caplog, *tokens):
    text = "\n".join(r.getMessage() for r in caplog.records)
    assert not any(t in text for t in tokens)


async def test_import_adds_and_returns_count(hass: HomeAssistant, tmp_path, monkeypatch, caplog):
    caplog.set_level(logging.DEBUG)
    deck, (a, b), _, _ = await _setup(hass, tmp_path, monkeypatch, {}, hosts=(HOST_A, HOST_B))
    result = hubsettings.async_import_ng(hass, {
        a.entry_id: {"token": f" {TOKEN} ", "host": HOST_X},
        b.entry_id: {"token": "", "host": ""},                  # nothing to take
    })
    assert result == 1 and isinstance(result, int)
    assert _stored(deck) == {a.entry_id: {"token": TOKEN, "host": HOST_X}}
    assert b.entry_id not in _stored(deck)
    view = ngwire.hub_view(hass, a)
    assert view["has_token"] is True and view["host_override"] == HOST_X and TOKEN not in json.dumps(view)
    # the hub is detected again with the new settings
    assert ngwire.state_of(hass, a.entry_id) is None
    _no_token_in_logs(caplog, TOKEN)


async def test_import_never_overwrites(hass: HomeAssistant, tmp_path, monkeypatch, caplog):
    caplog.set_level(logging.DEBUG)
    deck, (a, b), _, _ = await _setup(hass, tmp_path, monkeypatch, {}, hosts=(HOST_A, HOST_B))
    hubsettings.async_set_hub(hass, a.entry_id, token=TOKEN)
    hubsettings.async_set_hub(hass, b.entry_id, host=HOST_X, enabled=False)
    before = json.loads(json.dumps(_stored(deck)))
    # same keys again: nothing new
    assert hubsettings.async_import_ng(hass, {a.entry_id: {"token": OTHER_TOKEN}, b.entry_id: {"host": "192.0.2.98"}}) == 0
    assert _stored(deck) == before
    # only the missing parts are added, the rest stays
    assert hubsettings.async_import_ng(hass, {
        a.entry_id: {"token": OTHER_TOKEN, "host": "192.0.2.97"},
        b.entry_id: {"token": OTHER_TOKEN, "host": "192.0.2.98"},
    }) == 2
    assert _stored(deck)[a.entry_id] == {"token": TOKEN, "host": "192.0.2.97"}
    assert _stored(deck)[b.entry_id] == {"host": HOST_X, "enabled": False, "token": OTHER_TOKEN}
    _no_token_in_logs(caplog, TOKEN, OTHER_TOKEN)


async def test_import_skips_invalid_and_unknown(hass: HomeAssistant, tmp_path, monkeypatch):
    deck, (a,), _, _ = await _setup(hass, tmp_path, monkeypatch, {})
    other = MockConfigEntry(domain="other_domain", title="Not a hub", entry_id="fake_other_0001")
    other.add_to_hass(hass)
    assert hubsettings.async_import_ng(hass, {
        "fake_missing_0001": {"token": TOKEN},                  # no such Harmony entry
        other.entry_id: {"token": TOKEN},                       # not a Harmony entry
        a.entry_id: {"host": "http://192.0.2.10/x"},            # invalid address
    }) == 0
    assert "ng_hubs" not in deck.options
    assert hubsettings.async_import_ng(hass, {a.entry_id: "not a mapping"}) == 0
    assert hubsettings.async_import_ng(hass, None) == 0
    assert hubsettings.async_import_ng(hass, {a.entry_id: {"token": TOKEN, "host": "bad host/"}}) == 1
    assert _stored(deck) == {a.entry_id: {"token": TOKEN}}


async def test_import_without_deck_entry(hass: HomeAssistant):
    harmony = MockConfigEntry(domain="harmony", title="Hub", entry_id="fake_harmony_0001", data={"host": HOST_A})
    harmony.add_to_hass(hass)
    assert hubsettings.async_import_ng(hass, {harmony.entry_id: {"token": TOKEN}}) == 0


async def test_sources_skipped_for_ng_hubs_asked_for_logitech(hass: HomeAssistant, tmp_path, monkeypatch, caplog):
    from test_hub import CONFIG

    caplog.set_level(logging.DEBUG)
    # hub A answers as an NG hub with sign-in, hub B does not answer on the NG port (an original Logitech hub)
    deck, (a, b), _, _ = await _setup(hass, tmp_path, monkeypatch, ng_routes(HOST_A, login=True), hosts=(HOST_A, HOST_B))
    asked: list[str] = []

    class Src:
        name = "core"

        def hub_config(self, entry):
            asked.append(entry.entry_id)
            return CONFIG

    src = Src()
    sources.register_source(hass, src)
    try:
        # not detected yet: unknown kind, both are asked
        hubs, diag = collect_hubs(hass)
        assert set(asked) == {a.entry_id, b.entry_id} and diag["sourcesSkipped"] == 0
        assert hubs[REMOTE_A]["routingSource"] == "core"

        assert hubsettings.async_import_ng(hass, {a.entry_id: {"token": TOKEN}}) == 1
        await ngwire.async_refresh(hass)
        assert ngwire.state_of(hass, a.entry_id).kind == "ng" and ngwire.state_of(hass, b.entry_id).kind != "ng"
        assert ngwire.hub_view(hass, a)["status"] == "ok"

        asked.clear()
        caplog.clear()
        hubs, diag = collect_hubs(hass)
        assert a.entry_id not in asked and b.entry_id in asked
        assert diag["sourcesSkipped"] == 1
        assert hubs[REMOTE_A]["routingSource"] == "ng" and hubs[REMOTE_A]["sourceName"] is None
        assert hubs[REMOTE_B]["routingSource"] == "core" and hubs[REMOTE_B]["sourceName"] == "core"
        assert any("source skipped: NG hub" in r.getMessage() and r.levelno == logging.DEBUG for r in caplog.records)
        # the other readers of the sources skip it as well
        assert sources.hub_config_from_sources(hass, a) is None and sources.hub_config_from_sources(hass, b) is CONFIG

        diag = await async_get_config_entry_diagnostics(hass, deck)
        assert diag["ng"][a.entry_id]["sources"] == "source skipped: NG hub"
        assert diag["ng"][b.entry_id]["sources"] == "asked"
        assert diag["ng"][a.entry_id]["token"] == "***"
        assert TOKEN not in json.dumps(diag, default=str)
    finally:
        sources.unregister_source(hass, src)
    diag = await async_get_config_entry_diagnostics(hass, deck)
    assert diag["ng"][a.entry_id]["sources"] == "none registered"
    _no_token_in_logs(caplog, TOKEN)

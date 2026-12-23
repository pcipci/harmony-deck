"""Download diagnostics for Harmony Deck (Settings > Devices & services > Harmony Deck)."""

from __future__ import annotations

from typing import Any

from homeassistant.components.diagnostics import async_redact_data
from homeassistant.config_entries import ConfigEntry
from homeassistant.core import HomeAssistant

from . import direct, ngwire
from .collect import collect_hubs
from .const import DOMAIN
from .hubs import hubs as all_hubs
from .ng.inputs import activity_inputs, device_meta
from .providers.ng import _store
from .sources import registered_sources, source_skipped
from .public import load_confs

TO_REDACT = {"host", "macs", "token"}


def ng_section(hass: HomeAssistant, hubs: dict[str, Any]) -> dict[str, Any]:
    """NG state per hub: status, kind, address (the user's own LAN host, kept as is), counts, cache age.

    The token only as ``***`` or ``not set``. ``sources``: whether the registered hub sources (Harmony Deck Extras)
    are asked for this hub ("asked"), skipped because it is an NG hub ("source skipped: NG hub") or "none registered".
    """
    cache = _store(hass)["cache"]
    out: dict[str, Any] = {}
    for hub in all_hubs(hass):
        view = ngwire.hub_view(hass, hub)
        has_token = view.pop("has_token")
        item: dict[str, Any] = {**view, "token": "***" if has_token else "not set"}
        if not registered_sources(hass):
            item["sources"] = "none registered"
        else:
            item["sources"] = "source skipped: NG hub" if source_skipped(hass, hub.entry) else "asked"
        st = ngwire.state_of(hass, hub.hub_id)
        if st is not None and st.data is not None:
            inputs = activity_inputs(st.data)
            item["counts"] = {
                "activities": len(st.data.activities.activities),
                "devices": len(st.data.devices),
                "activitiesWithInputs": sum(1 for found in inputs.values() if found),
                "inputs": sum(len(found) for found in inputs.values()),
                "deviceMeta": len(device_meta(st.data.devices)),
                "enrichedRemotes": sum(1 for h in hubs.values() if h.get("routingSource") == "ng" and (h.get("meta") or {}).get("name") == hub.title),
            }
        if view["host"]:
            item["cache"] = cache.info(f"{hub.origin}@{view['host']}")
        out[hub.hub_id] = item
    return out


async def async_get_config_entry_diagnostics(hass: HomeAssistant, entry: ConfigEntry) -> dict[str, Any]:
    hubs, diag = collect_hubs(hass, await load_confs(hass))
    coordinator = getattr(entry, "runtime_data", None)
    result = async_redact_data(
        {
            "status": getattr(coordinator, "data", None),
            "diagnostics": diag,
            "hubs": hubs,
            "settings": hass.data.get(DOMAIN, {}).get("settings", {}),
            "network_control": direct.summary(hass),
            "profiles": {n: sorted(p) for n, p in hass.data.get(DOMAIN, {}).get("profiles", {}).items()},
        },
        TO_REDACT,
    )
    try:
        result["ng"] = ng_section(hass, hubs)
    except Exception as err:  # noqa: BLE001 - diagnostics must not fail because of NG
        result["ng"] = {"error": type(err).__name__}
    return result

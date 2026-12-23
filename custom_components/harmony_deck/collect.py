"""What Harmony Deck knows about every hub (devices, commands, routing, setup, room), put together from its layers.

Reads memory and registries only, never the network. Used by the websocket API, the network devices, the actions and
the diagnostics.
"""

from __future__ import annotations

from typing import Any

from homeassistant.core import HomeAssistant
from homeassistant.helpers import device_registry as dr

from . import ngwire
from .const import DOMAIN
from .hub import combine_hub_info, hub_info, merge_conf_commands
from .hubs import hubs as all_hubs, remotes
from .ng_layer import ng_layer
from .providers import HubInfo
from .public import cached_commands, conf_key, public_info
from .sources import hub_config_with_source, registered_sources, source_skipped


def _hub_meta(hass: HomeAssistant, entry: Any) -> dict[str, Any]:
    """Technical details of the hub for the info panel (all optional)."""
    meta: dict[str, Any] = {"host": entry.data.get("host"), "name": entry.title, "entry_id": entry.entry_id}
    devices = dr.async_entries_for_config_entry(dr.async_get(hass), entry.entry_id)
    if devices:
        device = devices[0]
        meta["firmware"] = device.sw_version
        meta["model"] = device.model
        meta["manufacturer"] = device.manufacturer
        meta["macs"] = sorted(mac for kind, mac in device.connections if kind == dr.CONNECTION_NETWORK_MAC)
    return meta


def _area_info(hass: HomeAssistant, ent: Any) -> dict[str, Any] | None:
    """Area (room) of a hub entity, with its icon and floor: {name, icon, floor, level}. The entity's own area wins over the device's."""
    try:
        from homeassistant.helpers import area_registry as ar, floor_registry as fr
    except ImportError:  # old Home Assistant without floors
        return None
    area_id = ent.area_id
    if not area_id and ent.device_id:
        device = dr.async_get(hass).async_get(ent.device_id)
        area_id = device.area_id if device else None
    area = ar.async_get(hass).async_get_area(area_id) if area_id else None
    if not area:
        return None
    info: dict[str, Any] = {"name": area.name, "icon": area.icon}
    floor_id = getattr(area, "floor_id", None)
    floor = fr.async_get(hass).async_get_floor(floor_id) if floor_id else None
    if floor:
        info["floor"] = floor.name
        info["level"] = floor.level
    return info


def collect_hubs(
    hass: HomeAssistant,
    confs: dict[str, dict[str, list[str]]] | None = None,
    routing: dict[str, Any] | None = None,
    setup_edit: dict[str, Any] | None = None,
) -> tuple[dict[str, HubInfo], dict[str, Any]]:
    """Return ({remote entity id: hub info}, diagnostics).

    ``confs`` = result of load_confs (default: the last one read); ``routing`` = the user's routing (setting
    ``routing``, default: the stored one); ``setup_edit`` = the user's setup lists (setting ``setupEdit``, default:
    the stored one). Every hub with a remote appears, also without a registered hub source.

    Layers, first hit wins per field: user ``routing`` / ``setupEdit`` > registered hub source (sources.py; asked
    only for hubs that are not Harmony NG hubs) > built-in NG layer (ng_layer.py, only when no registered source
    answered and the NG data of the hub matched; it is read from memory, see ngwire.py) > public data.
    """
    if confs is None:
        confs = cached_commands(hass)
    stored = hass.data.get(DOMAIN, {}).get("settings") or {}
    if routing is None:
        routing = stored.get("routing")
    routing = routing if isinstance(routing, dict) else {}
    if setup_edit is None:
        setup_edit = stored.get("setupEdit")
    setup_edit = setup_edit if isinstance(setup_edit, dict) else {}
    hubs: dict[str, HubInfo] = {}
    diag: dict[str, Any] = {"entries": 0, "readable": 0, "core": 0, "errors": [], "confFiles": len(confs or {}), "sources": registered_sources(hass), "sourcesSkipped": 0, "ng": 0}
    for hub in all_hubs(hass):
        entry = hub.entry
        diag["entries"] += 1
        source = None
        source_name = None
        if diag["sources"] and source_skipped(hass, entry):
            diag["sourcesSkipped"] += 1         # an NG hub: the NG layer fills it, no double enrichment
        try:
            config, source_name = hub_config_with_source(hass, entry)
            source = hub_info(config) if config is not None else None
        except Exception as err:  # noqa: BLE001 - a broken source must not hide the hub
            diag["errors"].append(f"{entry.title}: {err!r}")
            source = None
        if source is None:
            source_name = None
        if source is not None:
            diag["core"] += 1
        ng_data = ngwire.layer_data(hass, hub.hub_id) if source is None else None
        readable = False
        for ent in remotes(hass, hub):
            try:
                key = conf_key(hass, entry, ent.entity_id, confs, set(source["devices"]) if source else None)
                src = {**source, "devices": merge_conf_commands(source["devices"], confs[key])} if source is not None and key else source
                public = public_info(hass, entry, ent.entity_id, confs, key)
                layer = _ng_layer(public, ng_data, diag, entry.title) if ng_data is not None else None
                if layer is not None:
                    info = combine_hub_info(layer, public, routing.get(ent.entity_id), setup_edit.get(ent.entity_id), source_kind="ng")
                else:
                    info = combine_hub_info(src, public, routing.get(ent.entity_id), setup_edit.get(ent.entity_id))
                live = source is not None or (layer is not None and not public["devices"] and bool(layer["devices"]))
                info["commandSource"] = key.rsplit("/", 1)[-1] if key else ("live" if live else "none")
                info["sourceName"] = source_name
                info["meta"] = _hub_meta(hass, entry)
            except Exception as err:  # noqa: BLE001 - diagnostics must not break the card
                diag["errors"].append(f"{entry.title}: {err!r}")
                continue
            readable = True
            area = _area_info(hass, ent)
            hubs[ent.entity_id] = {**info, "area": area} if area else info
        if readable:
            diag["readable"] += 1
    return hubs, diag


def _ng_layer(public: dict[str, Any], data: Any, diag: dict[str, Any], title: str) -> dict[str, Any] | None:
    """The NG layer of one hub, or None when it cannot be built (the public data then applies)."""
    try:
        layer = ng_layer(public, data)
    except Exception as err:  # noqa: BLE001 - the NG layer must never hide the hub
        diag["errors"].append(f"{title}: NG layer {type(err).__name__}")
        return None
    diag["ng"] += 1
    return layer

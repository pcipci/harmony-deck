"""Websocket API used by the card."""

from __future__ import annotations

from typing import Any

import voluptuous as vol

from homeassistant.components import websocket_api
from homeassistant.core import HomeAssistant, callback
from homeassistant.helpers import device_registry as dr, entity_registry as er
from homeassistant.helpers.dispatcher import async_dispatcher_connect, async_dispatcher_send

from .actionsmodel import clean_actions
from .irvolume import clean_config
from .directdev import clean_config as clean_direct, clean_suggest
from .const import DOMAIN, HARMONY_DOMAIN, SETTING_KEYS, SIGNAL_ACTIONS, SIGNAL_CHANGED
from . import profiles as prof, traffic
from .hub import clean_routing, clean_setup_edit, combine_hub_info, hub_info, merge_conf_commands
from .lockws import lock_overview
from .public import cached_commands, conf_key, load_confs, public_info
from .sources import hub_config_with_source, registered_sources, source_skipped
from . import ngwire
from .ng_layer import ng_layer

__all__ = ["collect_hubs", "load_confs"]

_REGISTERED = "ws_registered"


@callback
def async_register_websocket(hass: HomeAssistant) -> None:
    """Register the commands once."""
    data = hass.data[DOMAIN]
    if data.get(_REGISTERED):
        return
    websocket_api.async_register_command(hass, ws_info)
    websocket_api.async_register_command(hass, ws_save_settings)
    websocket_api.async_register_command(hass, ws_profiles)
    websocket_api.async_register_command(hass, ws_subscribe)
    from .ngws import async_register_ng_websocket

    async_register_ng_websocket(hass)
    data[_REGISTERED] = True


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
) -> tuple[dict[str, Any], dict[str, Any]]:
    """Return ({remote entity id: hub info}, diagnostics).

    ``confs`` = result of load_confs (default: the last one read); ``routing`` = the user's routing (setting
    ``routing``, default: the stored one); ``setup_edit`` = the user's setup lists (setting ``setupEdit``, default:
    the stored one). Every hub with a remote appears, also without a registered hub source.

    Layers, first hit wins per field: user ``routing`` / ``setupEdit`` > registered hub source (sources.py; asked
    only for hubs that are not Harmony NG hubs) > built-in NG layer (ng_layer.py, only when no registered source
    answered and the NG data of the hub matched; it is read from memory, see ngwire.py) > public data.
    """
    registry = er.async_get(hass)
    if confs is None:
        confs = cached_commands(hass)
    stored = hass.data.get(DOMAIN, {}).get("settings") or {}
    if routing is None:
        routing = stored.get("routing")
    routing = routing if isinstance(routing, dict) else {}
    if setup_edit is None:
        setup_edit = stored.get("setupEdit")
    setup_edit = setup_edit if isinstance(setup_edit, dict) else {}
    hubs: dict[str, Any] = {}
    diag: dict[str, Any] = {"entries": 0, "readable": 0, "core": 0, "errors": [], "confFiles": len(confs or {}), "sources": registered_sources(hass), "sourcesSkipped": 0, "ng": 0}
    for entry in hass.config_entries.async_entries(HARMONY_DOMAIN):
        diag["entries"] += 1
        remotes = [ent for ent in er.async_entries_for_config_entry(registry, entry.entry_id) if ent.domain == "remote"]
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
        ng_data = ngwire.layer_data(hass, entry.entry_id) if source is None else None
        readable = False
        for ent in remotes:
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


def _data(hass: HomeAssistant) -> dict[str, Any]:
    """Stored data in the profile layout (global part lives in hass.data[DOMAIN]["settings"])."""
    d = hass.data[DOMAIN]
    return {"global": d["settings"], "profiles": d["profiles"], "assign": d["assign"]}


async def _commit(hass: HomeAssistant, data: dict[str, Any]) -> None:
    """Keep the changed data (profiles.py may replace whole parts) and write it to the store."""
    d = hass.data[DOMAIN]
    d["settings"], d["profiles"], d["assign"] = data["global"], data["profiles"], data["assign"]
    d["rev"] = d.get("rev", 0) + 1
    async_dispatcher_send(hass, SIGNAL_CHANGED, "settings")
    await d["store"].async_save(data)


async def async_entity_renamed(hass: HomeAssistant, old: str, new: str) -> None:
    """An entity got a new id: the settings follow (a hub's remote is the key of nearly all of them)."""
    data = _data(hass)
    moved = prof.rename_entity(data, old, new)
    if moved == data:
        return
    await _commit(hass, moved)
    if watch := hass.data[DOMAIN].get("direct_watch"):
        watch.refresh()
    async_dispatcher_send(hass, SIGNAL_ACTIONS)


@websocket_api.websocket_command({vol.Required("type"): f"{DOMAIN}/subscribe"})
@callback
def ws_subscribe(hass: HomeAssistant, connection: websocket_api.ActiveConnection, msg: dict[str, Any]) -> None:
    """Tell an open card when settings or hub data changed ({"what", "rev"}, no contents): it then asks for info again."""

    @callback
    def changed(what: str) -> None:
        connection.send_message(websocket_api.event_message(msg["id"], {"what": what, "rev": hass.data[DOMAIN].get("rev", 0)}))

    connection.subscriptions[msg["id"]] = async_dispatcher_connect(hass, SIGNAL_CHANGED, changed)
    connection.send_result(msg["id"])


async def _users(hass: HomeAssistant) -> tuple[list[dict[str, str]], list[dict[str, str]]]:
    """Active, non-system users: (those linked to a person, all). For assigning profiles; administrators only."""
    users = await hass.auth.async_get_users()
    everyone = sorted(
        ({"id": u.id, "name": u.name or u.id} for u in users if u.is_active and not u.system_generated),
        key=lambda u: u["name"].casefold(),
    )
    person_ids = {s.attributes.get("user_id") for s in hass.states.async_all("person") if s.attributes.get("user_id")}
    shown = prof.visible_users(everyone, person_ids, set(_data(hass)["assign"]))
    return shown, everyone


def _overview(hass: HomeAssistant, user_id: str | None, requested: str | None) -> dict[str, Any]:
    data = _data(hass)
    active = prof.resolve(data, user_id, requested)
    return {
        "active": active,
        "names": prof.names(data),
        "assigned": data["assign"].get(user_id or ""),
        "usersOf": {n: prof.users_of(data, n) for n in data["profiles"]},
    }


@websocket_api.websocket_command({vol.Required("type"): f"{DOMAIN}/info", vol.Optional("profile"): str})
@websocket_api.async_response
async def ws_info(hass: HomeAssistant, connection: websocket_api.ActiveConnection, msg: dict[str, Any]) -> None:
    """Hubs (devices, commands, key routing per activity), the settings of the active profile and the profile list."""
    user_id = connection.user.id if connection.user else None
    overview = _overview(hass, user_id, msg.get("profile"))
    settings = prof.merged(_data(hass), overview["active"])
    from .providers import HarmonyProvider

    confs = await load_confs(hass)
    try:
        await ngwire.async_ensure_fresh(hass)       # waits only while nothing is known yet, bounded by the NG client timeout
    except Exception:  # noqa: BLE001 - NG must never break the info call
        pass
    hubs, diag = HarmonyProvider(hass).hubs_with_diagnostics(confs, settings.get("routing"), settings.get("setupEdit"))
    admin = bool(connection.user and connection.user.is_admin)
    if not admin:
        for hub in hubs.values():       # addresses only for administrators
            for key in ("host", "macs"):
                hub["meta"].pop(key, None)
    fire_apps = hass.data[DOMAIN].get("fire_apps")
    result = {
        "hubs": hubs,
        # Lock: only what the main card shows (the lock symbol); everything else is in the security card.
        "lock": {remote: {"entities": hub["entities"]} for remote, hub in lock_overview(hass).items()},
        "packages": {entity: item["list"] for entity, item in fire_apps.cached().items()} if fire_apps else {},
        "settings": settings,
        "rev": hass.data[DOMAIN].get("rev", 0),
        "profile": overview,
        "diagnostics": diag,
        "version": hass.data[DOMAIN].get("version"),
    }
    if admin:
        result["users"], result["usersAll"] = await _users(hass)
        result["assign"] = dict(hass.data[DOMAIN]["assign"])
    connection.send_result(msg["id"], result)


def _keep_tech(hass: HomeAssistant, links: dict[str, Any]) -> dict[str, Any]:
    """The technical values of a TV belong to its entities in Home Assistant (0.27, techent.py): a card never changes
    them (an open card may still hold old ones), so each link keeps what is stored for its player."""
    from .direct import config

    stored = {l["entity"]: l["tech"] for devs in config(hass).values() for l in devs.values() if "tech" in l}
    out: dict[str, Any] = {}
    for hub, devices in links.items():
        out[hub] = {}
        for label, link in devices.items():
            link = {k: v for k, v in link.items() if k != "tech"}
            if link.get("entity") in stored:
                link["tech"] = stored[link["entity"]]
            out[hub][label] = link
    return out


@websocket_api.websocket_command(
    {vol.Required("type"): f"{DOMAIN}/save_settings", vol.Required("settings"): dict, vol.Optional("remove"): [str],
     vol.Optional("profile"): str}
)
@websocket_api.require_admin
@websocket_api.async_response
async def ws_save_settings(hass: HomeAssistant, connection: websocket_api.ActiveConnection, msg: dict[str, Any]) -> None:
    """Store changed settings into the given profile (administrators only).

    ``settings`` holds only the changed keys, ``remove`` the keys that go back to their default; all others stay.
    A named profile that no longer exists is refused (else the values would land in another profile).
    """
    data = _data(hass)
    if msg.get("profile") and msg["profile"] not in data["profiles"]:
        connection.send_error(msg["id"], "unknown_profile", "This profile no longer exists")
        return
    name = prof.resolve(data, connection.user.id if connection.user else None, msg.get("profile"))
    settings = {k: v for k, v in msg["settings"].items() if k in SETTING_KEYS}
    if "actions" in settings:
        settings["actions"] = clean_actions(settings["actions"])
    if "irVolume" in settings:
        settings["irVolume"] = clean_config(settings["irVolume"])
    if "directDevices" in settings:
        settings["directDevices"] = _keep_tech(hass, clean_direct(settings["directDevices"]))
    if "directSuggest" in settings:
        settings["directSuggest"] = clean_suggest(settings["directSuggest"])
    if "activityPlayers" in settings:
        from .media import clean_players

        settings["activityPlayers"] = clean_players(settings["activityPlayers"])
    if "keyEdit" in settings:
        from .keyedit import clean_key_edit

        settings["keyEdit"] = clean_key_edit(settings["keyEdit"])
    for key, allowed in (("glassAccent", ("violet", "cyan", "pink", "amber")), ("glassPress", ("blue", "white", "warm"))):
        if key in settings and settings[key] not in allowed:
            settings.pop(key)
    if "routing" in settings:
        settings["routing"] = clean_routing(settings["routing"])
    if "setupEdit" in settings:
        settings["setupEdit"] = clean_setup_edit(settings["setupEdit"])
    if "roomSkins" in settings:
        raw = settings["roomSkins"] if isinstance(settings["roomSkins"], dict) else {}
        settings["roomSkins"] = {k[:80]: v[:40] for k, v in raw.items() if isinstance(k, str) and isinstance(v, str) and v}
    if "volumeCap" in settings:
        try:
            settings["volumeCap"] = min(max(int(settings["volumeCap"]), 10), 100)
        except (TypeError, ValueError):
            settings.pop("volumeCap")
    settings = prof.clean_platz(settings)
    remove = msg.get("remove") or []
    prof.save(data, name, settings, SETTING_KEYS, remove)
    touched = {*settings, *remove}
    await _commit(hass, data)
    if "directDevices" in touched and (watch := hass.data[DOMAIN].get("direct_watch")):
        watch.refresh()
    if "actions" in touched:
        async_dispatcher_send(hass, SIGNAL_ACTIONS)
    if "trafficLog" in touched:
        traffic.setup(hass)
    connection.send_result(msg["id"], {"settings": prof.merged(data, name), "profile": name, "rev": hass.data[DOMAIN]["rev"]})


@websocket_api.websocket_command(
    {
        vol.Required("type"): f"{DOMAIN}/profiles",
        vol.Required("action"): vol.In(["list", "create", "rename", "delete", "assign"]),
        vol.Optional("name"): str,
        vol.Optional("new_name"): str,
        vol.Optional("copy_from"): str,
        vol.Optional("user_id"): str,
        vol.Optional("profile"): vol.Any(str, None),
    }
)
@websocket_api.async_response
async def ws_profiles(hass: HomeAssistant, connection: websocket_api.ActiveConnection, msg: dict[str, Any]) -> None:
    """List profile names (everyone) or change profiles (administrators only)."""
    user_id = connection.user.id if connection.user else None
    action = msg["action"]
    if action != "list" and not (connection.user and connection.user.is_admin):
        connection.send_error(msg["id"], "unauthorized", "Administrator required")
        return
    data = _data(hass)
    try:
        affected: list[str] = []
        created = None
        if action == "create":
            created = prof.create(data, msg.get("name"), msg.get("copy_from"))
        elif action == "rename":
            created = prof.rename(data, msg.get("name", ""), msg.get("new_name"))
        elif action == "delete":
            affected = prof.delete(data, msg.get("name", ""))
        elif action == "assign":
            prof.assign(data, msg.get("user_id", ""), msg.get("profile"))
    except ValueError as err:
        connection.send_error(msg["id"], str(err), str(err))
        return
    if action != "list":
        await _commit(hass, data)
    connection.send_result(msg["id"], {**_overview(hass, user_id, None), "name": created, "affected": affected})

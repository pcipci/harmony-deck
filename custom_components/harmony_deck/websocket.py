"""Websocket API used by the card."""

from __future__ import annotations

from typing import Any

import voluptuous as vol

from homeassistant.components import websocket_api
from homeassistant.core import HomeAssistant, callback
from homeassistant.helpers.dispatcher import async_dispatcher_connect, async_dispatcher_send

from .actionsmodel import clean_actions
from .irvolume import clean_config
from .directdev import clean_config as clean_direct, clean_suggest
from .const import DOMAIN, SETTING_KEYS, SIGNAL_ACTIONS, SIGNAL_CHANGED
from . import profiles as prof, traffic
from .collect import collect_hubs
from .hub import clean_routing, clean_setup_edit
from .lockws import lock_overview
from .public import load_confs
from . import ngwire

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
    confs = await load_confs(hass)
    try:
        await ngwire.async_ensure_fresh(hass)       # waits only while nothing is known yet, bounded by the NG client timeout
    except Exception:  # noqa: BLE001 - NG must never break the info call
        pass
    hubs, diag = collect_hubs(hass, confs, settings.get("routing"), settings.get("setupEdit"))
    diag["provider"] = "harmony"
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

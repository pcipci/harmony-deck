"""Activities, devices and key routing of a Harmony hub (pure functions, no Home Assistant imports).

Two inputs are understood:

* the full hub configuration, as an optional hub source provides it (see sources.py). For every activity it lists
  control groups ("Volume", "NavigationBasic", ...) whose functions point to the device that receives the key;
* public data: the ``harmony_<unique id>.conf`` file (devices, commands, activities) and the attributes of the remote
  entity. The key routing is then guessed from the command names (see ``suggest_roles``).

User choices from the routing and setup editors of the card are laid over both (``combine_hub_info``).
"""

from __future__ import annotations

from collections.abc import Mapping
import json
import re
from typing import Any

# control group name (hub config) -> role used by the card
GROUP_ROLES: dict[str, str] = {
    "Volume": "volume",
    "NavigationBasic": "nav",
    "NavigationDvd": "nav",
    "NavigationDVD": "nav",
    "Channel": "channel",
    "TransportBasic": "transport",
    "TransportExtended": "transport",
}

ACTIVITY_POWER_OFF = "PowerOff"


def _device_id(function: Mapping[str, Any]) -> str | None:
    """Return the device a hub function sends to (its action is a JSON string)."""
    action = function.get("action")
    if isinstance(action, str):
        try:
            action = json.loads(action)
        except ValueError:
            return None
    if isinstance(action, Mapping):
        device_id = action.get("deviceId")
        return str(device_id) if device_id is not None else None
    return None


def device_commands(config: Mapping[str, Any]) -> dict[str, list[str]]:
    """Return {device label: [command names]} from the hub configuration."""
    result: dict[str, list[str]] = {}
    for device in config.get("device", []) or []:
        label = device.get("label")
        if not label:
            continue
        commands: list[str] = []
        for group in device.get("controlGroup", []) or []:
            for function in group.get("function", []) or []:
                name = function.get("name")
                if name and name not in commands:
                    commands.append(name)
        result[label] = commands
    return result


def conf_commands(raw: Any) -> dict[str, list[str]]:
    """Command names per device from a ``harmony_*.conf`` file of the Harmony integration.

    These are the names ``remote.send_command`` accepts. They can differ from the function names in the live hub
    configuration (for example the OK key of a TV is ``OK`` here but ``Select`` there).
    """
    result: dict[str, list[str]] = {}
    devices = raw.get("Devices") if isinstance(raw, Mapping) else None
    if not isinstance(devices, Mapping):
        return result
    for label, device in devices.items():
        commands = device.get("commands") if isinstance(device, Mapping) else None
        if isinstance(commands, list):
            result[str(label)] = [str(c) for c in commands if isinstance(c, str)]
    return result


def match_conf(labels: set[str], confs: Mapping[str, Mapping[str, list[str]]], unique_id: str | None = None) -> str | None:
    """Key of the conf file that belongs to a hub: ``harmony_<unique id>.conf`` or the best overlap of device names."""
    if unique_id:
        for key in confs:
            if key.rsplit("/", 1)[-1] == f"harmony_{unique_id}.conf":
                return key
    best, score = None, 0
    for key, devices in confs.items():
        common = len(labels & set(devices))
        if common > score and common * 2 >= len(labels):
            best, score = key, common
    return best


def merge_conf_commands(live: Mapping[str, list[str]], conf: Mapping[str, list[str]]) -> dict[str, list[str]]:
    """Command names from the conf file where it knows the device, else the live names; devices only in the file are added."""
    result = {label: list(conf[label]) if conf.get(label) else list(commands) for label, commands in live.items()}
    for label, commands in conf.items():
        result.setdefault(label, list(commands))
    return result


def activity_roles(config: Mapping[str, Any]) -> dict[str, dict[str, str]]:
    """Return {activity label: {role: device label}} from the hub configuration."""
    labels = {str(d.get("id")): d.get("label") for d in config.get("device", []) or []}
    result: dict[str, dict[str, str]] = {}
    for activity in config.get("activity", []) or []:
        label = activity.get("label")
        if not label or label == ACTIVITY_POWER_OFF:
            continue
        roles: dict[str, str] = {}
        for group in activity.get("controlGroup", []) or []:
            role = GROUP_ROLES.get(group.get("name", ""))
            if not role or role in roles:
                continue
            for function in group.get("function", []) or []:
                device = labels.get(_device_id(function) or "")
                if device:
                    roles[role] = device
                    break
        result[label] = roles
    return result


def activity_setup(config: Mapping[str, Any]) -> dict[str, list[dict[str, Any]]]:
    """Return {activity label: [{device, power, input}]}: what each activity needs.

    Read from the hub's ``fixit`` section (target state per device). Entries
    without that section are simply left out; the card then falls back to the
    devices the activity uses.
    """
    labels = {str(d.get("id")): d.get("label") for d in config.get("device", []) or []}
    result: dict[str, list[dict[str, Any]]] = {}
    for activity in config.get("activity", []) or []:
        label = activity.get("label")
        fixit = activity.get("fixit")
        if not label or label == ACTIVITY_POWER_OFF or not isinstance(fixit, Mapping):
            continue
        items: list[dict[str, Any]] = []
        for device_id, state in fixit.items():
            device = labels.get(str(device_id))
            if not device or not isinstance(state, Mapping):
                continue
            if str(state.get("Power", "")).lower() != "on":
                # Devices without an explicit "On" are not switched by the activity; "isManualPower" ones are switched by hand.
                if state.get("isManualPower") and "Power" not in state:
                    items.append({"device": device, "power": False, "manual": True, "input": None})
                continue
            value = state.get("Input")
            items.append({"device": device, "power": True, "input": str(value) if value else None})
        result[label] = items
    return result


def fixit_raw(config: Mapping[str, Any]) -> dict[str, Any]:
    """Raw target states per activity (device ids replaced by labels), for diagnostics in the card."""
    labels = {str(d.get("id")): d.get("label") for d in config.get("device", []) or []}
    result: dict[str, Any] = {}
    for activity in config.get("activity", []) or []:
        label = activity.get("label")
        fixit = activity.get("fixit")
        if not label or not isinstance(fixit, Mapping):
            continue
        result[label] = {labels.get(str(k), str(k)): v for k, v in fixit.items()}
    return result


def device_meta(config: Mapping[str, Any]) -> dict[str, dict[str, str]]:
    """{device label: {"manufacturer", "model", "type"}} as the hub knows them (to suggest a matching direct device)."""
    result: dict[str, dict[str, str]] = {}
    for device in config.get("device", []) or []:
        label = device.get("label")
        if not label:
            continue
        meta = {k: str(device[k])[:80] for k in ("manufacturer", "model", "type") if device.get(k)}
        if meta:
            result[label] = meta
    return result


def hub_info(config: Mapping[str, Any]) -> dict[str, Any]:
    """Everything the card needs to know about one hub."""
    return {
        "devices": device_commands(config),
        "deviceMeta": device_meta(config),
        "activities": activity_roles(config),
        "setup": activity_setup(config),
        "fixit": fixit_raw(config),
    }


# --- public source -------------------------------------------------------------------------------------------------

ROUTING_ROLES = ("volume", "nav", "channel", "transport")

# Commands a device needs to take a role by itself: each inner tuple must be matched by one of its names.
# Mute and Stop are welcome but not required (some devices lack them).
ROLE_COMMANDS: dict[str, tuple[tuple[str, ...], ...]] = {
    "volume": (("VolumeUp",), ("VolumeDown",)),
    "nav": (("DirectionUp",), ("DirectionDown",), ("DirectionLeft",), ("DirectionRight",), ("OK", "Select")),
    "channel": (("ChannelUp",), ("ChannelDown",)),
    "transport": (("Play",), ("Pause",)),
}


def conf_activities(raw: Any) -> list[str]:
    """Activity names from a ``harmony_*.conf`` file ("Activities": {name: id}), without PowerOff."""
    acts = raw.get("Activities") if isinstance(raw, Mapping) else None
    if not isinstance(acts, Mapping):
        return []
    return [str(name) for name in acts if name and str(name) != ACTIVITY_POWER_OFF]


def activity_names(activity_list: Any, current_activity: Any = None, fallback: list[str] | None = None) -> list[str]:
    """Activities of a hub from the remote attributes (``activity_list``, ``current_activity``), else ``fallback``."""
    names = [str(a) for a in activity_list if isinstance(a, str) and a and a != ACTIVITY_POWER_OFF] if isinstance(activity_list, list) else []
    if not names:
        names = [a for a in fallback or [] if a != ACTIVITY_POWER_OFF]
    if isinstance(current_activity, str) and current_activity and current_activity != ACTIVITY_POWER_OFF and current_activity not in names:
        names.append(current_activity)
    return names


def _has_role(commands: list[str], needed: tuple[tuple[str, ...], ...]) -> bool:
    have = {c.casefold() for c in commands if isinstance(c, str)}
    return all(any(name.casefold() in have for name in choice) for choice in needed)


# Name hints for amplifiers, soundbars and the like, compared case-insensitively with the name and the hub's
# maker/model/type of a device: whole words, and phrases that may appear anywhere.
AUDIO_WORDS = frozenset({
    "amp", "amplifier", "verstaerker", "verstärker", "receiver", "avr", "soundbar", "hifi", "stereo", "audio",
    "yamaha", "denon", "marantz", "onkyo", "pioneer", "sonos", "bose",
})
AUDIO_PHRASES = ("sound bar", "mini-system", "mini system", "minisystem", "mini-anlage", "minianlage", "hi-fi", "hifi")
INPUT_PREFIXES = ("input", "hdmi")
_DIRECTIONS = (("DirectionUp",), ("DirectionDown",), ("DirectionLeft",), ("DirectionRight",))


def _audio_hint(label: str, meta: Mapping[str, Any] | None) -> bool:
    text = " ".join([label, *(str(v) for v in (meta or {}).values())]).casefold()
    return bool(AUDIO_WORDS & set(re.findall(r"\w+", text))) or any(phrase in text for phrase in AUDIO_PHRASES)


def _has_inputs(commands: list[str]) -> bool:
    return any(isinstance(c, str) and c.casefold().startswith(INPUT_PREFIXES) for c in commands)


def _kind(label: str, commands: list[str], meta: Mapping[str, Any] | None) -> str:
    """"tv", "audio", "player" or "other" from the commands (and name hints) of one device."""
    volume = _has_role(commands, ROLE_COMMANDS["volume"])
    directions = _has_role(commands, _DIRECTIONS)
    channel = _has_role(commands, ROLE_COMMANDS["channel"])
    if volume and not channel and _audio_hint(label, meta):
        return "audio"          # an AV receiver has inputs and a menu, but it is still the amplifier
    if volume and directions and (channel or _has_inputs(commands)):
        return "tv"
    if volume and not directions:
        return "audio"
    if directions and _has_role(commands, ROLE_COMMANDS["transport"]):
        return "player"
    return "other"


# Preferred kinds per role, best first; devices of other kinds come last (in the given order).
_ROLE_PREFERENCE: dict[str, tuple[str, ...]] = {
    "volume": ("audio", "tv"),
    "nav": ("player", "other", "tv"),
    "channel": ("other", "player", "tv"),
    "transport": ("player",),
}


def suggest_roles(devices: Mapping[str, list[str]], meta: Mapping[str, Mapping[str, Any]] | None = None) -> dict[str, str]:
    """{role: device} for the devices of one activity (or of a hub whose activities are unknown).

    Every device is classified from its commands: *tv* (volume, direction keys and channel keys or inputs such as
    ``InputHdmi1``), *audio* (volume without direction keys, or volume without channel keys and a name hint such as
    "receiver" or "soundbar"),
    *player* (direction keys and Play/Pause) or *other*. Volume goes to an audio device, else the TV; navigation to a
    player or another device that is not the TV, else the TV; channels to a device that is not the TV (a SAT or cable
    box, one with Play/Pause first), else the TV; playback to a player. Ties go to the first device in the given
    order. A role is left out only when no device has its commands. ``meta`` is ``{device: {manufacturer, model,
    type}}`` (optional, used for name hints only).
    """
    labels = [str(label) for label in devices]
    commands = {str(label): [c for c in (cmds or []) if isinstance(c, str)] for label, cmds in devices.items()}
    kinds = {label: _kind(label, commands[label], (meta or {}).get(label)) for label in labels}
    roles: dict[str, str] = {}
    for role, needed in ROLE_COMMANDS.items():
        able = [label for label in labels if _has_role(commands[label], needed)]
        if not able:
            continue
        order = _ROLE_PREFERENCE[role]
        rank = {label: order.index(kinds[label]) if kinds[label] in order else len(order) for label in able}
        if role == "channel":
            # Within a kind: a box with playback keys (SAT receiver, recorder) first, then one without inputs; a TV
            # that was not recognised as such comes last.
            rank = {label: (rank[label], not _has_role(commands[label], ROLE_COMMANDS["transport"]), _has_inputs(commands[label])) for label in able}
        elif role == "volume":
            # Two TV-like devices (a SAT box with volume keys and the TV): the one with inputs is the TV.
            rank = {label: (rank[label], not _has_inputs(commands[label])) for label in able}
        else:
            # Two TV-like devices: navigation and playback go to the one without inputs (the box).
            rank = {label: (rank[label], _has_inputs(commands[label])) for label in able}
        roles[role] = min(able, key=lambda label: (rank[label], able.index(label)))
    return roles


def auto_roles(devices: Mapping[str, list[str]], meta: Mapping[str, Mapping[str, Any]] | None = None) -> dict[str, str]:
    """{role: device} guessed from command names (see ``suggest_roles``); with several candidates the heuristic decides."""
    return suggest_roles(devices, meta)


def public_hub_info(devices: Mapping[str, list[str]] | None, activities: list[str]) -> dict[str, Any]:
    """Hub info from public data only: devices and commands (conf file), activities (remote attributes).

    Without the hub configuration the routing per activity is unknown, so every activity gets the same guess.
    ``deviceMeta``, ``setup`` and ``fixit`` stay empty; the card falls back to the devices of the routing.
    """
    devs = {str(label): [str(c) for c in commands] for label, commands in (devices or {}).items()}
    roles = auto_roles(devs)
    return {
        "devices": devs,
        "deviceMeta": {},
        "activities": {name: dict(roles) for name in activities},
        "setup": {},
        "fixit": {},
    }


# --- routing chosen by the user -------------------------------------------------------------------------------------

ROUTING_NONE = "-"      # user choice: this role on purpose without a device
MAX_ROUTING_HUBS = 20
MAX_ROUTING_ACTIVITIES = 100


def clean_routing(raw: Any) -> dict[str, dict[str, dict[str, str]]]:
    """Stored form of the routing editor: {remote entity id: {activity: {role: device}}}.

    A role holds a device name or ``ROUTING_NONE`` ("-"); no entry means automatic.
    Unknown roles, non-text values and empty entries are dropped; texts and counts are limited.
    """
    out: dict[str, dict[str, dict[str, str]]] = {}
    if not isinstance(raw, Mapping):
        return out
    for remote, acts in raw.items():
        if len(out) >= MAX_ROUTING_HUBS:
            break
        if not isinstance(remote, str) or not remote or not isinstance(acts, Mapping):
            continue
        hub: dict[str, dict[str, str]] = {}
        for act, roles in acts.items():
            if len(hub) >= MAX_ROUTING_ACTIVITIES:
                break
            if not isinstance(act, str) or not act or not isinstance(roles, Mapping):
                continue
            kept = {r: d[:80] for r, d in roles.items() if r in ROUTING_ROLES and isinstance(d, str) and d.strip()}
            if kept:
                hub[act[:80]] = kept
        if hub:
            out[remote[:255]] = hub
    return out


def merge_routing(auto: Mapping[str, Mapping[str, str]], user: Mapping[str, Mapping[str, str]] | None) -> dict[str, dict[str, str]]:
    """Routing that applies: per activity and role the user's choice, else the automatic one.

    The choice ``ROUTING_NONE`` ("-") removes the role (on purpose no device).
    """
    result = {act: dict(roles) for act, roles in auto.items()}
    for act, roles in (user or {}).items():
        merged = {**result.get(act, {}), **roles}
        result[act] = {role: device for role, device in merged.items() if device != ROUTING_NONE}
    return result


# --- setup chosen by the user (what an activity switches on, with which input) ---------------------------------------

MAX_SETUP_DEVICES = 30


def clean_setup_edit(raw: Any) -> dict[str, dict[str, list[dict[str, str]]]]:
    """Stored form of the setup editor: {remote entity id: {activity: [{"device": name, "input": command or ""}]}}.

    An activity with an entry replaces the automatic setup of that activity completely; an empty list means
    "switches nothing on" (on purpose) and is kept. No entry means automatic. A device appears at most once;
    entries without a device name are dropped; texts and counts are limited.
    """
    out: dict[str, dict[str, list[dict[str, str]]]] = {}
    if not isinstance(raw, Mapping):
        return out
    for remote, acts in raw.items():
        if len(out) >= MAX_ROUTING_HUBS:
            break
        if not isinstance(remote, str) or not remote or not isinstance(acts, Mapping):
            continue
        hub: dict[str, list[dict[str, str]]] = {}
        for act, items in acts.items():
            if len(hub) >= MAX_ROUTING_ACTIVITIES:
                break
            if not isinstance(act, str) or not act or not isinstance(items, list):
                continue
            kept: list[dict[str, str]] = []
            seen: set[str] = set()
            for item in items:
                if len(kept) >= MAX_SETUP_DEVICES:
                    break
                if not isinstance(item, Mapping):
                    continue
                device = item.get("device")
                if not isinstance(device, str) or not device.strip():
                    continue
                device = device[:80]
                if device in seen:
                    continue
                seen.add(device)
                command = item.get("input")
                kept.append({"device": device, "input": command.strip()[:80] if isinstance(command, str) else ""})
            hub[act[:80]] = kept
        if hub:
            out[remote[:255]] = hub
    return out


def merge_setup(auto: Mapping[str, list[Mapping[str, Any]]] | None, user: Mapping[str, list[Mapping[str, str]]] | None) -> dict[str, list[dict[str, Any]]]:
    """Setup that applies: per activity the user's list if there is one (it replaces the automatic list), else the automatic one.

    User entries take the shape of ``activity_setup``: ``{"device", "power": True, "input": command or None, "manual": False}``.
    """
    result = {act: [dict(item) for item in items] for act, items in (auto or {}).items()}
    for act, items in (user or {}).items():
        result[act] = [{"device": it["device"], "power": True, "input": it.get("input") or None, "manual": False} for it in items]
    return result


def combine_hub_info(
    source: Mapping[str, Any] | None,
    public: Mapping[str, Any],
    user: Mapping[str, Mapping[str, str]] | None = None,
    user_setup: Mapping[str, list[Mapping[str, str]]] | None = None,
    *,
    source_kind: str = "core",
) -> dict[str, Any]:
    """One hub info from the layers, field by field, first hit wins: user choices, hub source, public data.

    ``source`` is ``hub_info`` of a registered hub source, or the built-in NG layer (``ng_layer.ng_layer``, then
    ``source_kind="ng"``), or None. Only one of both is passed: a registered source wins over the NG layer. The
    result adds ``activitiesAuto`` (routing without the user's choices), ``setupAuto`` (setup without the user's
    lists) and ``routingSource`` (``source_kind`` when a source is given, else "public").
    """
    base = source if source is not None else public
    info = {key: base.get(key) if base.get(key) is not None else public.get(key, {}) for key in ("devices", "deviceMeta", "activities", "setup", "fixit")}
    auto = {act: dict(roles) for act, roles in (info["activities"] or {}).items()}
    info["activitiesAuto"] = auto
    info["activities"] = merge_routing(auto, user)
    auto_setup = {act: [dict(item) for item in items] for act, items in (info["setup"] or {}).items()}
    info["setupAuto"] = auto_setup
    info["setup"] = merge_setup(auto_setup, user_setup)
    info["routingSource"] = source_kind if source is not None else "public"
    return info

"""Profiles: named sets of card settings (pure functions, no Home Assistant imports).

Storage layout::

    {"global": {...}, "profiles": {"Standard": {...}, "Papa": {...}}, "assign": {"<user id>": "Papa"}}

Hardware related settings (hub names, Fire TV connection, links) are global. Everything about looks,
favourites, icons and visibility belongs to the profile, so each profile can look and behave differently.
"""

from __future__ import annotations

from collections.abc import Iterable
import copy
from typing import Any

DEFAULT_PROFILE = "Standard"
MAX_NAME = 40

# Not part of a profile: describe the installation, not a person's taste.
# Actions belong here too: they send keys to the devices of a room, whoever looks at the card.
# So does the key routing of the hubs (which device gets volume, navigation, ... in an activity) and the setup lists
# (which devices an activity switches on, with which input).
GLOBAL_KEYS = ("names", "devices", "links", "direct", "actions", "irVolume", "volumeCap", "directDevices", "directSuggest", "trafficLog", "activityPlayers", "routing", "setupEdit")

# "Platz" (0.40): size on the screen, per profile (one profile per device when phone and tablet should differ).
# A missing key means this default (the behaviour before 0.40, when the values lived in the browser).
PLATZ_DEFAULTS: dict[str, Any] = {"fitMode": "100", "fitMin": 70, "compactBar": False, "swipeRows": False}
FIT_MODES = ("auto", "100", "90", "80", "70")
FIT_MINS = (60, 70, 80)


def clean_platz(settings: dict[str, Any]) -> dict[str, Any]:
    """Drop Platz values that are not valid (the card then uses the default); other keys pass unchanged."""
    out = dict(settings)
    checks = {
        "fitMode": lambda v: isinstance(v, str) and v in FIT_MODES,
        "fitMin": lambda v: isinstance(v, int) and not isinstance(v, bool) and v in FIT_MINS,
        "compactBar": lambda v: isinstance(v, bool),
        "swipeRows": lambda v: isinstance(v, bool),
    }
    for key, ok in checks.items():
        if key in out and not ok(out[key]):
            out.pop(key)
    return out


def _clean(settings: dict[str, Any], keys: tuple[str, ...]) -> dict[str, Any]:
    return {k: v for k, v in settings.items() if k in keys}


def split(settings: dict[str, Any], all_keys: tuple[str, ...]) -> tuple[dict[str, Any], dict[str, Any]]:
    """Split flat settings into (global part, profile part); unknown keys are dropped."""
    glob = _clean(settings, tuple(k for k in all_keys if k in GLOBAL_KEYS))
    prof = _clean(settings, tuple(k for k in all_keys if k not in GLOBAL_KEYS))
    return glob, prof


def migrate(raw: dict[str, Any] | None, all_keys: tuple[str, ...]) -> dict[str, Any]:
    """Bring stored data into the profile layout (flat settings of older versions become profile "Standard")."""
    raw = raw or {}
    if "profiles" in raw:
        data = {
            "global": dict(raw.get("global") or {}),
            "profiles": {n: dict(p) for n, p in (raw.get("profiles") or {}).items()},
            "assign": dict(raw.get("assign") or {}),
        }
    else:
        glob, prof = split(raw, all_keys)
        data = {"global": glob, "profiles": {DEFAULT_PROFILE: prof}, "assign": {}}
    data["profiles"].setdefault(DEFAULT_PROFILE, {})
    # Up to 0.4 actions belonged to a profile: keep those of the default profile (else the first that has some).
    found = [p.pop("actions") for p in (data["profiles"][n] for n in names(data)) if "actions" in p]
    if found and "actions" not in data["global"]:
        data["global"]["actions"] = found[0]
    data["assign"] = {u: n for u, n in data["assign"].items() if n in data["profiles"]}
    return data


def names(data: dict[str, Any]) -> list[str]:
    """Profile names, the default first, the rest alphabetical."""
    rest = sorted((n for n in data["profiles"] if n != DEFAULT_PROFILE), key=str.casefold)
    return [DEFAULT_PROFILE, *rest]


def resolve(data: dict[str, Any], user_id: str | None, requested: str | None) -> str:
    """Profile that applies: explicit choice, else the one assigned to the user, else the default."""
    if requested and requested in data["profiles"]:
        return requested
    assigned = data["assign"].get(user_id or "")
    if assigned in data["profiles"]:
        return assigned
    return DEFAULT_PROFILE


def merged(data: dict[str, Any], name: str) -> dict[str, Any]:
    """Settings as the card sees them: global part plus the profile."""
    return {**data["global"], **data["profiles"].get(name, {})}


def users_of(data: dict[str, Any], name: str) -> list[str]:
    """User ids assigned to a profile."""
    return sorted(u for u, n in data["assign"].items() if n == name)


def save(data: dict[str, Any], name: str, changes: dict[str, Any], all_keys: tuple[str, ...], remove: Iterable[str] = ()) -> None:
    """Store changed flat settings: global keys into the global part, the rest into the profile.

    Only the keys in ``changes`` and ``remove`` are touched. Everything else stays as stored: a card that holds old
    (or no) settings cannot undo what was changed elsewhere, and marks like "fireLinked" survive.
    """
    if name not in data["profiles"]:
        raise ValueError("unknown_profile")
    glob, prof = split(changes, all_keys)
    gone = {k for k in remove if k in all_keys and k not in changes}
    data["global"] = {**{k: v for k, v in data["global"].items() if k not in gone or k not in GLOBAL_KEYS}, **glob}
    data["profiles"][name] = {**{k: v for k, v in data["profiles"][name].items() if k not in gone}, **prof}


def rename_entity(value: Any, old: str, new: str) -> Any:
    """A copy of stored settings with an entity id replaced, as key and as value, at any depth (exact ids only)."""
    if isinstance(value, dict):
        out = {k: rename_entity(v, old, new) for k, v in value.items() if k != old}
        if old in value:        # what is stored for the renamed entity wins over leftovers under the new name
            out[new] = rename_entity(value[old], old, new)
        return out
    if isinstance(value, list):
        return [rename_entity(v, old, new) for v in value]
    return new if value == old else value


def valid_name(name: Any) -> str:
    """Trimmed profile name or ValueError."""
    if not isinstance(name, str):
        raise ValueError("invalid_name")
    name = " ".join(name.split())
    if not name or len(name) > MAX_NAME:
        raise ValueError("invalid_name")
    return name


def create(data: dict[str, Any], name: Any, copy_from: str | None = None) -> str:
    """New profile as a copy of another one (default: empty)."""
    name = valid_name(name)
    if name.casefold() in {n.casefold() for n in data["profiles"]}:
        raise ValueError("name_exists")
    src = data["profiles"].get(copy_from or "", {})
    data["profiles"][name] = copy.deepcopy(src)
    return name


def rename(data: dict[str, Any], old: str, new: Any) -> str:
    """Rename a profile (not the default); assignments follow."""
    if old == DEFAULT_PROFILE or old not in data["profiles"]:
        raise ValueError("unknown_profile")
    new = valid_name(new)
    if new != old and new.casefold() in {n.casefold() for n in data["profiles"]}:
        raise ValueError("name_exists")
    data["profiles"][new] = data["profiles"].pop(old)
    data["assign"] = {u: (new if n == old else n) for u, n in data["assign"].items()}
    return new


def delete(data: dict[str, Any], name: str) -> list[str]:
    """Delete a profile (not the default); returns the users that fall back to automatic."""
    if name == DEFAULT_PROFILE or name not in data["profiles"]:
        raise ValueError("unknown_profile")
    affected = users_of(data, name)
    del data["profiles"][name]
    data["assign"] = {u: n for u, n in data["assign"].items() if n != name}
    return affected


def assign(data: dict[str, Any], user_id: str, name: str | None) -> None:
    """Assign a profile to a user (None = automatic: the default)."""
    if name is None or name == "":
        data["assign"].pop(user_id, None)
        return
    if name not in data["profiles"]:
        raise ValueError("unknown_profile")
    data["assign"][user_id] = name


def visible_users(users: list[dict[str, str]], person_ids: set[str], assigned: set[str] | None = None) -> list[dict[str, str]]:
    """Users shown in the profile assignment: those linked to a person (real people), plus anyone already assigned.

    Technical accounts (MQTT, integrations) normally have no person. Without any person all users are shown.
    """
    if not person_ids:
        return list(users)
    keep = set(person_ids) | set(assigned or ())
    return [u for u in users if u["id"] in keep]

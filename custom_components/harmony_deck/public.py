"""Public hub data: the ``harmony_*.conf`` files of the Harmony integration and the attributes of its remote entity.

This is the source the card always has. A registered hub source (sources.py) may add more on top.
"""

from __future__ import annotations

import glob
import json
from typing import Any

from homeassistant.core import HomeAssistant
from homeassistant.helpers import entity_registry as er

from .const import DOMAIN
from .hub import activity_names, conf_activities, conf_commands, match_conf, public_hub_info

_CACHE = "conf_cache"


async def load_confs(hass: HomeAssistant) -> dict[str, dict[str, list[str]]]:
    """Command names per device from the ``harmony_*.conf`` files in the HA config folder (read in the executor).

    The files are also kept (with their activities) for callers that cannot read files themselves.
    """
    def read() -> dict[str, dict[str, Any]]:
        found: dict[str, dict[str, Any]] = {}
        for path in glob.glob(hass.config.path("harmony_*.conf")):
            try:
                with open(path, encoding="utf-8") as handle:
                    raw = json.load(handle)
            except (OSError, ValueError):
                continue
            found[path] = {"devices": conf_commands(raw), "activities": conf_activities(raw)}
        return found

    found = await hass.async_add_executor_job(read)
    if DOMAIN in hass.data:
        hass.data[DOMAIN][_CACHE] = found
    return {path: conf["devices"] for path, conf in found.items() if conf["devices"]}


def cached_confs(hass: HomeAssistant) -> dict[str, dict[str, Any]]:
    """{path: {"devices", "activities"}} as last read by load_confs (empty before the first read)."""
    return hass.data.get(DOMAIN, {}).get(_CACHE) or {}


def cached_commands(hass: HomeAssistant) -> dict[str, dict[str, list[str]]]:
    """Command names per conf file from the cache, in the form load_confs returns."""
    return {path: conf["devices"] for path, conf in cached_confs(hass).items() if conf.get("devices")}


def remote_of(hass: HomeAssistant, entry: Any) -> str | None:
    """Entity id of the remote of a Harmony config entry."""
    for ent in er.async_entries_for_config_entry(er.async_get(hass), entry.entry_id):
        if ent.domain == "remote":
            return ent.entity_id
    return None


def _attributes(hass: HomeAssistant, remote: str | None) -> dict[str, Any]:
    state = hass.states.get(remote) if remote else None
    return dict(state.attributes) if state else {}


def conf_key(hass: HomeAssistant, entry: Any, remote: str | None, confs: dict[str, dict[str, list[str]]] | None, labels: set[str] | None = None) -> str | None:
    """Conf file of a hub: by unique id, else by the device names (``labels`` and the remote's ``devices_list``)."""
    if not confs:
        return None
    names = set(labels or ())
    names |= {d for d in _attributes(hass, remote).get("devices_list") or [] if isinstance(d, str)}
    return match_conf(names, confs, entry.unique_id)


def public_info(hass: HomeAssistant, entry: Any, remote: str | None, confs: dict[str, dict[str, list[str]]] | None, key: str | None) -> dict[str, Any]:
    """Hub info from public data for one remote (``key`` = its conf file from ``conf_key``)."""
    attrs = _attributes(hass, remote)
    acts = activity_names(attrs.get("activity_list"), attrs.get("current_activity"), cached_confs(hass).get(key or "", {}).get("activities"))
    return public_hub_info((confs or {}).get(key) if key else None, acts)


def public_names(hass: HomeAssistant, entry: Any) -> tuple[list[str], list[str]]:
    """(activity names, device names) of a hub from public data, for the status entities."""
    remote = remote_of(hass, entry)
    confs = cached_commands(hass)
    key = conf_key(hass, entry, remote, confs)
    info = public_info(hass, entry, remote, confs, key)
    devices = list(info["devices"]) or [d for d in _attributes(hass, remote).get("devices_list") or [] if isinstance(d, str)]
    return list(info["activities"]), devices

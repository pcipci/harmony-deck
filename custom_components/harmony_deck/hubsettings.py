"""NG settings per hub in the options of Harmony Deck's own config entry (Home Assistant's storage).

``options["ng_hubs"][<entry id of the Harmony hub>] = {"host": str, "token": str, "enabled": bool}``, every key
optional: ``host`` overrides the address of the Harmony entry, ``token`` is the user's own access token for a hub
that asks for sign-in, ``enabled`` false switches the NG layer off for this hub (default on).

The token is kept only here. ``public_view`` is the only form that leaves this module: it says ``has_token`` and
never the token. Nothing here logs.

``async_import_ng`` is public (see docs/PROVIDERS.md): another integration (Harmony Deck Extras 0.3 and newer) hands
its NG settings over once, so that tokens live in one place only.
"""

from __future__ import annotations

from collections.abc import Mapping
from typing import Any

from .const import DOMAIN, HARMONY_DOMAIN
from .ng.client import normalize_host

OPTIONS_KEY = "ng_hubs"
UNSET: Any = object()


def deck_entry(hass: Any) -> Any:
    """Harmony Deck's config entry (the one set up), or None."""
    entries = hass.config_entries
    entry_id = (hass.data.get(DOMAIN) or {}).get("entry_id")
    entry = entries.async_get_entry(entry_id) if entry_id else None
    if entry is None:
        found = entries.async_entries(DOMAIN)
        entry = found[0] if found else None
    return entry


def _all(entry: Any) -> dict[str, dict[str, Any]]:
    raw = (getattr(entry, "options", None) or {}).get(OPTIONS_KEY) if entry is not None else None
    return {str(k): dict(v) for k, v in raw.items() if isinstance(v, Mapping)} if isinstance(raw, Mapping) else {}


def hub_settings(hass: Any, hub_id: str) -> dict[str, Any]:
    """{"host": str | None, "token": str | None, "enabled": bool} of one hub (internal use only: holds the token)."""
    raw = _all(deck_entry(hass)).get(hub_id, {})
    host = raw.get("host")
    token = raw.get("token")
    return {
        "host": host.strip() if isinstance(host, str) and host.strip() else None,
        "token": token.strip() if isinstance(token, str) and token.strip() else None,
        "enabled": raw.get("enabled") is not False,
    }


def public_view(settings: Mapping[str, Any]) -> dict[str, Any]:
    """The settings without the token: {"host_override", "has_token", "enabled"}."""
    return {"host_override": settings.get("host"), "has_token": bool(settings.get("token")), "enabled": settings.get("enabled") is not False}


def async_set_hub(hass: Any, hub_id: str, *, host: Any = UNSET, token: Any = UNSET, enabled: Any = UNSET) -> dict[str, Any]:
    """Change the settings of one hub (only the given keys) and store them in the options of Harmony Deck's entry.

    ``host``: an address, or "" / None to use the one of the Harmony entry again (ValueError for an invalid one).
    ``token``: a token, or "" / None to delete it. ``enabled``: bool. Returns ``hub_settings`` afterwards.
    """
    entry = deck_entry(hass)
    if entry is None:
        raise LookupError("Harmony Deck is not set up")
    hubs = _all(entry)
    item = dict(hubs.get(hub_id, {}))
    if host is not UNSET:
        text = host.strip() if isinstance(host, str) else ""
        if text and normalize_host(text) is None:
            raise ValueError("invalid_host")
        item.pop("host", None)
        if text:
            item["host"] = text
    if token is not UNSET:
        text = token.strip() if isinstance(token, str) else ""
        item.pop("token", None)
        if text:
            item["token"] = text
    if enabled is not UNSET:
        item.pop("enabled", None)
        if enabled is False:
            item["enabled"] = False
    if item:
        hubs[hub_id] = item
    else:
        hubs.pop(hub_id, None)
    options = {k: v for k, v in (entry.options or {}).items() if k != OPTIONS_KEY}
    if hubs:
        options[OPTIONS_KEY] = hubs
    hass.config_entries.async_update_entry(entry, options=options)
    return hub_settings(hass, hub_id)


def _text(value: Any) -> str:
    return value.strip() if isinstance(value, str) else ""


def async_import_ng(hass: Any, hubs: Mapping[str, Mapping[str, Any]]) -> int:
    """Take over NG settings handed over by another integration (public; Harmony Deck Extras 0.3 and newer).

    ``hubs``: ``{entry id of a Harmony hub: {"token": str, "host": str}}``, both keys optional. Only non-empty values
    of existing Harmony entries are taken, and only where Harmony Deck has none yet: a token or address already set
    here is never overwritten. An invalid address is skipped. Stored like ``async_set_hub`` (``options["ng_hubs"]``).

    Returns the number of hubs whose settings changed (0 when Harmony Deck is not set up or nothing was new). Nothing
    is logged and nothing of the given values is returned.
    """
    entry = deck_entry(hass)
    if entry is None or not isinstance(hubs, Mapping):
        return 0
    stored = _all(entry)
    changed: list[str] = []
    for hub_id, given in hubs.items():
        if not isinstance(hub_id, str) or not isinstance(given, Mapping):
            continue
        harmony = hass.config_entries.async_get_entry(hub_id)
        if harmony is None or harmony.domain != HARMONY_DOMAIN:
            continue
        item = dict(stored.get(hub_id, {}))
        new = False
        token = _text(given.get("token"))
        if token and not _text(item.get("token")):
            item["token"] = token
            new = True
        host = _text(given.get("host"))
        if host and normalize_host(host) is not None and not _text(item.get("host")):
            item["host"] = host
            new = True
        if new:
            stored[hub_id] = item
            changed.append(hub_id)
    if not changed:
        return 0
    options = {k: v for k, v in (entry.options or {}).items() if k != OPTIONS_KEY}
    options[OPTIONS_KEY] = stored
    hass.config_entries.async_update_entry(entry, options=options)
    from . import ngwire

    for hub_id in changed:
        ngwire.forget(hass, hub_id)         # detected again with the new settings on the next refresh
    return len(changed)

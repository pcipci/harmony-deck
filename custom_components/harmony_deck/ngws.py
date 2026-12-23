"""Websocket commands for the NG settings per hub: ``ng_get`` (everyone), ``ng_set`` and ``ng_check`` (admins).

No result ever holds the token: only ``has_token``.
"""

from __future__ import annotations

import asyncio
from typing import Any

import voluptuous as vol

from homeassistant.components import websocket_api
from homeassistant.core import HomeAssistant, callback

from . import hubsettings, ngwire
from .const import DOMAIN
from .hubs import hub_of, hubs
from .ng.client import DEFAULT_TIMEOUT

# ng_check: detection (2 requests) and data (2 requests), each with the client timeout, plus a little
CHECK_WAIT = DEFAULT_TIMEOUT * 4 + 1


@callback
def async_register_ng_websocket(hass: HomeAssistant) -> None:
    websocket_api.async_register_command(hass, ws_ng_get)
    websocket_api.async_register_command(hass, ws_ng_set)
    websocket_api.async_register_command(hass, ws_ng_check)


def _result(hass: HomeAssistant, connection: websocket_api.ActiveConnection, only: str | None = None) -> dict[str, Any]:
    admin = bool(connection.user and connection.user.is_admin)
    views = {h.hub_id: ngwire.hub_view(hass, h) for h in hubs(hass) if only is None or h.hub_id == only}
    if not admin:
        views = {k: {f: v for f, v in view.items() if f not in ("host", "host_override")} for k, view in views.items()}
    return {"hubs": views, "admin": admin}


@websocket_api.websocket_command({vol.Required("type"): f"{DOMAIN}/ng_get", vol.Optional("entry_id"): str})
@callback
def ws_ng_get(hass: HomeAssistant, connection: websocket_api.ActiveConnection, msg: dict[str, Any]) -> None:
    """NG state of every Harmony hub (or one): kind, address (administrators only), sign-in, has_token, status; never the token."""
    only = msg.get("entry_id")
    if only is not None and hub_of(hass, only) is None:
        connection.send_error(msg["id"], "not_found", "Unknown hub")
        return
    connection.send_result(msg["id"], _result(hass, connection, only))


@websocket_api.websocket_command(
    {
        vol.Required("type"): f"{DOMAIN}/ng_set",
        vol.Required("entry_id"): str,
        vol.Optional("host"): vol.Any(str, None),
        vol.Optional("token"): vol.Any(str, None),
        vol.Optional("enabled"): bool,
    }
)
@websocket_api.require_admin
@callback
def ws_ng_set(hass: HomeAssistant, connection: websocket_api.ActiveConnection, msg: dict[str, Any]) -> None:
    """Change the address override, the token (empty text deletes it) or the switch of one hub (administrators only)."""
    entry_id = msg["entry_id"]
    if hub_of(hass, entry_id) is None:
        connection.send_error(msg["id"], "not_found", "Unknown hub")
        return
    changes = {k: msg[k] for k in ("host", "token", "enabled") if k in msg}
    try:
        hubsettings.async_set_hub(hass, entry_id, **changes)
    except ValueError:
        connection.send_error(msg["id"], "invalid_host", "Invalid address")
        return
    except LookupError:
        connection.send_error(msg["id"], "not_ready", "Harmony Deck is not set up")
        return
    ngwire.forget(hass, entry_id)       # detected again on the next refresh or ng_check
    connection.send_result(msg["id"], _result(hass, connection, entry_id))


@websocket_api.websocket_command({vol.Required("type"): f"{DOMAIN}/ng_check", vol.Required("entry_id"): str})
@websocket_api.require_admin
@websocket_api.async_response
async def ws_ng_check(hass: HomeAssistant, connection: websocket_api.ActiveConnection, msg: dict[str, Any]) -> None:
    """Detect one hub now (``/health``, sign-in check, data and data check) and return its status (administrators only)."""
    entry_id = msg["entry_id"]
    if hub_of(hass, entry_id) is None:
        connection.send_error(msg["id"], "not_found", "Unknown hub")
        return
    try:
        await asyncio.wait_for(ngwire.async_refresh(hass, only=entry_id, force=True), CHECK_WAIT)
    except (asyncio.TimeoutError, TimeoutError):
        pass
    connection.send_result(msg["id"], _result(hass, connection, entry_id))

"""Logitech Harmony through the Harmony integration of Home Assistant (its remote entities and services)."""

from __future__ import annotations

from typing import Any

from homeassistant.core import Context, HomeAssistant

from .base import Capabilities, HubInfo


class HarmonyProvider:
    """Logitech Harmony through the Harmony integration of Home Assistant (its remote entities and services)."""

    id = "harmony"
    capabilities = Capabilities(reports_state=True, owns_activities=True, learnable=False, hold=True)

    def __init__(self, hass: HomeAssistant, context: Context | None = None) -> None:
        self.hass = hass
        self.context = context

    def hubs_with_diagnostics(
        self,
        confs: dict[str, dict[str, list[str]]] | None = None,
        routing: dict[str, Any] | None = None,
        setup_edit: dict[str, Any] | None = None,
    ) -> tuple[dict[str, HubInfo], dict[str, Any]]:
        """Hubs plus diagnostics; ``confs`` from load_confs, the user ``routing`` and ``setup_edit`` (defaults: cached and stored)."""
        from ..websocket import collect_hubs

        hubs, diag = collect_hubs(self.hass, confs, routing, setup_edit)
        diag["provider"] = self.id
        return hubs, diag

    def hubs(self, confs: dict[str, dict[str, list[str]]] | None = None, routing: dict[str, Any] | None = None) -> dict[str, HubInfo]:
        """Hub info per remote entity id."""
        return self.hubs_with_diagnostics(confs, routing)[0]

    async def _call(self, service: str, data: dict[str, Any]) -> None:
        await self.hass.services.async_call("remote", service, data, blocking=True, context=self.context)

    async def start_activity(self, hub: str, activity: str) -> None:
        await self._call("turn_on", {"entity_id": hub, "activity": activity})

    async def stop_activity(self, hub: str) -> None:
        await self._call("turn_off", {"entity_id": hub})

    async def send_command(self, hub: str, device: str, command: str, *, hold: float | None = None) -> None:
        data: dict[str, Any] = {"entity_id": hub, "device": device, "command": command}
        if hold:
            data["hold_secs"] = hold
        await self._call("send_command", data)

"""Hub providers: what the card needs from a remote-control system, in one small interface.

A provider lists its hubs (activities, devices, commands and the key routing per activity) and starts or stops
activities and sends commands. Harmony is the only provider today; the interface leaves room for others
(an IR blaster with stored activities, for example) without promising them.

Where the hub data of Harmony comes from (user routing, optional hub source, public data) is decided inside the
provider; see sources.py, public.py and ``hub.combine_hub_info``.
"""

from __future__ import annotations

from typing import Any, Protocol, TypedDict

from homeassistant.core import Context, HomeAssistant


class HubInfo(TypedDict, total=False):
    """What the card knows about one hub (key: entity id of its remote). Fields marked optional may be empty."""

    devices: dict[str, list[str]]                   # device -> command names
    deviceMeta: dict[str, dict[str, str]]           # device -> manufacturer, model, type (optional)
    activities: dict[str, dict[str, str]]           # activity -> role -> device (routing that applies)
    activitiesAuto: dict[str, dict[str, str]]       # the same without the user's choices
    routingSource: str                              # "core" (hub source) or "public"
    setup: dict[str, list[dict[str, Any]]]          # activity -> [{device, power, input}] that applies (optional)
    setupAuto: dict[str, list[dict[str, Any]]]      # the same without the user's lists (optional)
    sourceName: str | None                          # name of the hub source that answered, or None
    fixit: dict[str, Any]                           # raw target states per activity (optional)
    commandSource: str                              # conf file name, "live" or "none"
    meta: dict[str, Any]                            # host, firmware, model, ... (optional)
    area: dict[str, Any]                            # room of the hub (optional)


class Capabilities(TypedDict):
    """What a provider can do."""

    reports_state: bool     # reports the running activity
    owns_activities: bool   # knows activities itself (Harmony yes, a plain IR blaster no)
    learnable: bool         # commands can be learned
    hold: bool              # a key can be held


class HubProvider(Protocol):
    """Interface of a hub provider."""

    id: str
    capabilities: Capabilities

    def hubs(self) -> dict[str, HubInfo]:
        """Hub info per remote entity id."""

    async def start_activity(self, hub: str, activity: str) -> None:
        """Start an activity on a hub."""

    async def stop_activity(self, hub: str) -> None:
        """Switch the hub off (end the running activity)."""

    async def send_command(self, hub: str, device: str, command: str, *, hold: float | None = None) -> None:
        """Send one command to a device of the hub; ``hold`` = seconds to hold the key."""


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
        from .websocket import collect_hubs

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

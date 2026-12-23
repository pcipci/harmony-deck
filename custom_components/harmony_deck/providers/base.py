"""The shared types: HubInfo and Capabilities.

Where the hub data comes from (user routing, optional hub source, NG layer, public data) is decided in collect.py;
see also sources.py, public.py and ``hub.combine_hub_info``.
"""

from __future__ import annotations

from typing import Any, TypedDict


class HubInfo(TypedDict, total=False):
    """What the card knows about one hub (key: entity id of its remote). Fields marked optional may be empty."""

    devices: dict[str, list[str]]                   # device -> command names
    deviceMeta: dict[str, dict[str, str]]           # device -> manufacturer, model, type (optional)
    activities: dict[str, dict[str, str]]           # activity -> role -> device (routing that applies)
    activitiesAuto: dict[str, dict[str, str]]       # the same without the user's choices
    routingSource: str                              # "core" (hub source), "ng" (built-in NG layer) or "public"
    setup: dict[str, list[dict[str, Any]]]          # activity -> [{device, power, input}] that applies (optional)
    setupAuto: dict[str, list[dict[str, Any]]]      # the same without the user's lists (optional)
    sourceName: str | None                          # name of the hub source that answered, or None
    fixit: dict[str, Any]                           # raw target states per activity (optional)
    commandSource: str                              # conf file name, "live" or "none"
    meta: dict[str, Any]                            # host, firmware, model, ... (optional)
    area: dict[str, Any]                            # room of the hub (optional)


class Capabilities(TypedDict):
    """What a kind of hub can do."""

    reports_state: bool     # reports the running activity
    owns_activities: bool   # knows activities itself (Harmony yes, a plain IR blaster no)
    learnable: bool         # commands can be learned
    hold: bool              # a key can be held

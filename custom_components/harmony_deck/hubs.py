"""The one list of hubs: every module that goes through the hubs asks here.

Today a hub is a config entry of the Harmony integration (kind ``harmony``). Later kinds (a ``harmony_ng`` entry
without the Harmony integration, a hub without any integration) are added in ``hubs`` only.

``hub_id`` is the key of a hub in everything Harmony Deck stores or registers: entity unique ids, device identifiers,
the lock store, the NG options. Treat it as opaque. For ``harmony`` it is the bare config entry id and must stay so
(a prefix would make new entities out of the existing ones); other kinds get their kind in front (``hub_id_of``).
"""

from __future__ import annotations

from dataclasses import dataclass
from typing import Any

from .const import HARMONY_DOMAIN


@dataclass(frozen=True)
class HubRecord:
    """One hub: ``entry`` is the config entry of the integration that drives it."""

    hub_id: str
    kind: str
    entry: Any

    @property
    def title(self) -> str:
        return self.entry.title

    @property
    def origin(self) -> str:
        """``<kind>:<entry id>``: where the address came from (detect.py) and the key of the NG cache in memory."""
        return f"{self.kind}:{self.entry.entry_id}"


def hub_id_of(kind: str, entry_id: str) -> str:
    """The stored key of a hub: the bare entry id for ``harmony``, ``<kind>:<entry id>`` for every other kind."""
    return entry_id if kind == HARMONY_DOMAIN else f"{kind}:{entry_id}"


def hubs(hass: Any) -> list[HubRecord]:
    """Every hub known to Harmony Deck, also those without a remote entity (yet)."""
    return [
        HubRecord(hub_id_of(HARMONY_DOMAIN, entry.entry_id), HARMONY_DOMAIN, entry)
        for entry in hass.config_entries.async_entries(HARMONY_DOMAIN)
    ]


def hub_of(hass: Any, hub_id: str) -> HubRecord | None:
    """The hub with this key, or None."""
    return next((hub for hub in hubs(hass) if hub.hub_id == hub_id), None)


def remotes(hass: Any, hub: HubRecord) -> list[Any]:
    """Registry entries of the hub's remote entities (normally one)."""
    from homeassistant.helpers import entity_registry as er

    return [e for e in er.async_entries_for_config_entry(er.async_get(hass), hub.entry.entry_id) if e.domain == "remote"]

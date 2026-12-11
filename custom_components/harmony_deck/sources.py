"""Registry of optional hub data sources.

Harmony Deck builds its hub data from public information (remote attributes and the ``harmony_<unique id>.conf``
file). Another integration may add a richer source, for example the exact key routing of every activity. Such a
source registers here and is asked first; if none is registered or none answers, the public data is used.

A source is any object with a ``name`` (str) and a method ``hub_config(entry) -> dict | None`` that returns the hub
configuration of a Harmony config entry in the hub's own layout (keys ``device``, ``activity`` with ``controlGroup``
and ``fixit``), or None.

The registry lives in its own key of ``hass.data`` (not under the domain of this integration), so a source can
register before or after Harmony Deck is set up.
"""

from __future__ import annotations

import logging
from typing import Any, Protocol

_LOGGER = logging.getLogger(__name__)

SOURCES_KEY = "harmony_deck_sources"


class HubSource(Protocol):
    """An optional source of hub configurations."""

    name: str

    def hub_config(self, entry: Any) -> dict[str, Any] | None:
        """Hub configuration of a Harmony config entry, or None if this source does not know it."""


def _sources(hass: Any) -> list[HubSource]:
    return hass.data.setdefault(SOURCES_KEY, [])


def register_source(hass: Any, source: HubSource) -> None:
    """Add a source (asked in the order of registration); registering the same object twice does nothing."""
    sources = _sources(hass)
    if source not in sources:
        sources.append(source)


def unregister_source(hass: Any, source: HubSource) -> None:
    """Remove a source; unknown sources are ignored."""
    sources = _sources(hass)
    if source in sources:
        sources.remove(source)


def registered_sources(hass: Any) -> list[str]:
    """Names of the registered sources (for diagnostics)."""
    return [str(getattr(s, "name", "?")) for s in _sources(hass)]


def hub_config_with_source(hass: Any, entry: Any) -> tuple[dict[str, Any] | None, str | None]:
    """(hub configuration, name of the source) from the first source that returns a dict, else (None, None).

    A failing source is skipped: it must never break the card.
    """
    for source in list(_sources(hass)):
        try:
            config = source.hub_config(entry)
        except Exception:  # noqa: BLE001 - an optional source may break with any update of Home Assistant
            _LOGGER.debug("Hub source %s failed", getattr(source, "name", source), exc_info=True)
            continue
        if isinstance(config, dict):
            return config, str(getattr(source, "name", "") or "source")
    return None, None


def hub_config_from_sources(hass: Any, entry: Any) -> dict[str, Any] | None:
    """Hub configuration from the first source that returns a dict, else None."""
    return hub_config_with_source(hass, entry)[0]

"""Reads the data (activities, inventory) of a Harmony NG hub, cached per hub and address.

Used by the built-in NG layer (``ngwire.py``) through ``ng_provider``; the data check and the layer are made there.
"""

from __future__ import annotations

from typing import Any

from ..ng.cache import NgCache
from ..ng.client import NgClient, Secret, normalize_host
from ..ng.models import NgData
from .base import Capabilities

DATA_KEY = "harmony_deck_ng"


class NgProvider:
    """Reads one NG hub through ``NgClient`` and keeps the data in a shared ``NgCache``."""

    id = "ng"
    capabilities = Capabilities(reports_state=True, owns_activities=True, learnable=False, hold=False)

    def __init__(self, client: NgClient, *, cache: NgCache[NgData] | None = None, key: str | None = None) -> None:
        self.client = client
        self.cache: NgCache[NgData] = cache if cache is not None else NgCache()
        self.key = key or client.host

    def __repr__(self) -> str:
        return f"NgProvider(key={self.key!r}, client={self.client!r})"

    async def _fetch(self) -> NgData:
        activities = await self.client.activities()     # one after the other: the hub has few workers
        devices = await self.client.inventory()
        return NgData(activities=activities, devices=devices)

    async def async_data(self, *, force: bool = False) -> NgData:
        return await self.cache.get(self.key, self._fetch, force=force)

    def diagnostics(self) -> dict[str, Any]:
        return {"client": self.client.diagnostics(), "cache": self.cache.info(self.key)}


def _store(hass: Any) -> dict[str, Any]:
    return hass.data.setdefault(DATA_KEY, {"cache": NgCache(), "providers": {}})


def ng_provider(hass: Any, hub_id: str, host: str, token: Secret | str | None, *, session: Any = None) -> NgProvider | None:
    """The provider of one hub and address, kept in ``hass.data`` (None for an invalid address).

    A changed token replaces the provider and drops its cached data.
    """
    norm = normalize_host(host)
    if norm is None:
        return None
    store = _store(hass)
    key = f"{hub_id}@{norm}"
    provider: NgProvider | None = store["providers"].get(key)
    if provider is None or not provider.client.same_token(token):
        if session is None:
            from homeassistant.helpers.aiohttp_client import async_get_clientsession

            session = async_get_clientsession(hass)
        store["cache"].invalidate(key)
        provider = store["providers"][key] = NgProvider(NgClient(session, norm, token), cache=store["cache"], key=key)
    return provider

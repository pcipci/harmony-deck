"""Enrichment data from a Harmony NG hub: devices and inputs per activity, maker and model per device.

Used by the built-in NG layer (``ngwire.py``) through ``ng_provider``; ``async_ng_enrichment`` is the one-call form.
The result never contains the token or the address of the hub.
"""

from __future__ import annotations

from collections.abc import Iterable
from typing import Any, TypedDict

from ..ng.cache import NgCache
from ..ng.client import NgAuthError, NgClient, NgConnectionError, NgError, Secret, normalize_host
from ..ng.inputs import activity_inputs, activity_members, device_meta, match_report
from ..ng.models import NgData
from .base import Capabilities

DATA_KEY = "harmony_deck_ng"


class NgEnrichment(TypedDict):
    status: str                                 # ok | mismatch | token_missing | token_rejected | unreachable | invalid_host | error
    inputs: dict[str, dict[str, str]]           # activity -> device -> input
    members: dict[str, list[str]]               # activity -> devices
    deviceMeta: dict[str, dict[str, str]]       # device -> manufacturer, model, type
    current: str | None                         # running activity as the hub reports it
    stale: bool                                 # older data, the last refresh failed
    match: dict[str, Any] | None                # result of the check against the hub's names (None: not checked)


def _empty(status: str) -> NgEnrichment:
    return NgEnrichment(status=status, inputs={}, members={}, deviceMeta={}, current=None, stale=False, match=None)


def _status_of(err: BaseException, has_token: bool) -> str:
    if isinstance(err, NgAuthError):
        return "token_rejected" if has_token else "token_missing"
    if isinstance(err, NgConnectionError):
        return "unreachable"
    return "error"


def build_enrichment(
    data: NgData,
    hub_activities: Iterable[str] | None = None,
    hub_devices: Iterable[str] | None = None,
    *,
    stale: bool = False,
) -> NgEnrichment:
    """Enrichment from NG data (pure). With ``hub_activities`` the data must belong to that hub, else ``mismatch``."""
    match = None
    if hub_activities is not None:
        report = match_report(data, hub_activities, hub_devices)
        match = {"ok": report.ok, "reason": report.reason, "activityRatio": round(report.activity_ratio, 2)}
        if not report.ok:
            return {**_empty("mismatch"), "match": match, "stale": stale}
    return NgEnrichment(
        status="ok",
        inputs={act: inputs for act, inputs in activity_inputs(data).items() if inputs},
        members=activity_members(data),
        deviceMeta=device_meta(data.devices),
        current=data.activities.current_name,
        stale=stale,
        match=match,
    )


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

    async def async_enrichment(
        self,
        hub_activities: Iterable[str] | None = None,
        hub_devices: Iterable[str] | None = None,
        *,
        force: bool = False,
    ) -> NgEnrichment:
        try:
            data = await self.async_data(force=force)
        except NgError as err:
            return _empty(_status_of(err, self.client.has_token))
        return build_enrichment(data, hub_activities, hub_devices, stale=bool(self.cache.info(self.key).get("stale")))

    def diagnostics(self) -> dict[str, Any]:
        return {"client": self.client.diagnostics(), "cache": self.cache.info(self.key)}


def _store(hass: Any) -> dict[str, Any]:
    return hass.data.setdefault(DATA_KEY, {"cache": NgCache(), "providers": {}})


async def async_ng_enrichment(
    hass: Any,
    hub_id: str,
    host: str,
    token: Secret | str | None,
    *,
    hub_activities: Iterable[str] | None = None,
    hub_devices: Iterable[str] | None = None,
    session: Any = None,
    force: bool = False,
) -> NgEnrichment:
    """Enrichment of one NG hub (``hub_id`` = Harmony Deck's key of the hub, ``token`` = the user's own token or None).

    The provider and its cache are kept per hub and address in ``hass.data``; a changed token replaces the provider
    and drops its cached data.
    """
    provider = ng_provider(hass, hub_id, host, token, session=session)
    if provider is None:
        return _empty("invalid_host")
    return await provider.async_enrichment(hub_activities, hub_devices, force=force)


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

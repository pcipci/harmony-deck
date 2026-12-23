"""The built-in NG layer at run time: which Harmony hub is a Harmony NG hub, its data, its status.

Per Harmony config entry (one hub) this keeps a small state in memory and refreshes it in the background:

1. the address: the host override of Harmony Deck's settings (``hubsettings``), else ``host`` of the Harmony entry;
2. detection (``detect.probe``: ``/health``, then the sign-in check without a token) once, then at most every
   ``DETECT_INTERVAL`` seconds (or on ``ng_check`` / a changed setting): an original hub is not asked more often;
3. for NG hubs: activities and inventory through the shared ``NgCache`` (``providers.ng``: 5 min TTL, 30 s minimum
   interval, stale value on error), only with a token when the hub asks for sign-in;
4. the data check (``ng.inputs.match_report``) against the hub's public activity and device names: on mismatch the
   data is not used.

``collect_hubs`` (sync) only reads the result (``layer_data``). ``async_ensure_fresh`` starts one refresh in the
background and waits for it at most ``DEFAULT_TIMEOUT`` seconds, and only while a hub was never checked. What comes
later is announced to the open cards (SIGNAL_CHANGED). So the info call is never held up longer and never
fails because of NG. Statuses: ``ok``, ``stale``, ``mismatch``, ``same_host``, ``needs_token``, ``token_rejected``,
``unreachable``, ``none`` (no NG hub / no address), ``disabled``, ``pending`` (not checked yet).

Nothing here logs the token, the settings or a URL; errors are kept as their kind only.
"""

from __future__ import annotations

import asyncio
from collections.abc import Callable
from dataclasses import dataclass, field
import logging
import time
from typing import Any

from . import detect, hubsettings
from .const import HARMONY_DOMAIN, SIGNAL_CHANGED
from .ng.client import DEFAULT_TIMEOUT, NgAuthError, NgClient, NgError, normalize_host
from .ng.inputs import match_report
from .ng.models import NgData
from .providers.ng import _store, ng_provider

_LOGGER = logging.getLogger(__name__)

DETECT_INTERVAL = 600.0
RETRY_INTERVAL = 45.0       # after no answer (hub off, still starting): ask again soon
QUICK_WAIT = 0.1            # with older data at hand: enough for a fresh cache or a quick hub, not noticeable
NO_ANSWER = ("timeout", "unreachable")
USABLE = ("ok", "stale")

_now: Callable[[], float] = time.monotonic


@dataclass
class HubNgState:
    host: str | None = None
    kind: str | None = None             # "ng" | "original" | "unknown" | None (not detected)
    login_required: bool | None = None
    version: str | None = None
    status: str = "pending"
    last_error: str | None = None       # kind of the last error ("timeout", "auth", ...), never details
    detected_at: float | None = None
    data: NgData | None = None          # only when the data matched the hub
    match: dict[str, Any] | None = None
    same_host_as: list[str] = field(default_factory=list)


def _states(hass: Any) -> dict[str, HubNgState]:
    return _store(hass).setdefault("hubs", {})


def state_of(hass: Any, hub_id: str) -> HubNgState | None:
    return _states(hass).get(hub_id)


def forget(hass: Any, hub_id: str) -> None:
    """Drop the state of a hub (after a changed setting): the next refresh detects it again."""
    _states(hass).pop(hub_id, None)


def _session(hass: Any) -> Any:
    from homeassistant.helpers.aiohttp_client import async_get_clientsession

    return async_get_clientsession(hass)


def _hub_names(hass: Any, entry: Any) -> tuple[list[str], list[str]]:
    """(activity names, device names) of a hub from public data."""
    from .public import public_names

    return public_names(hass, entry)


def harmony_entries(hass: Any) -> list[Any]:
    return list(hass.config_entries.async_entries(HARMONY_DOMAIN))


def _entry_host(entry: Any) -> str | None:
    host = (getattr(entry, "data", None) or {}).get("host")
    return host if isinstance(host, str) and host.strip() else None


def effective_host(hass: Any, entry: Any, settings: dict[str, Any] | None = None) -> str | None:
    settings = settings if settings is not None else hubsettings.hub_settings(hass, entry.entry_id)
    return normalize_host(settings.get("host") or _entry_host(entry))


def _same_hosts(hass: Any, entries: list[Any]) -> dict[str, list[str]]:
    """{entry id: titles of the other Harmony entries with the same address}."""
    hosts = {e.entry_id: effective_host(hass, e) for e in entries}
    return {
        e.entry_id: [o.title for o in entries if o.entry_id != e.entry_id and hosts[e.entry_id] and hosts[o.entry_id] == hosts[e.entry_id]]
        for e in entries
    }


async def _refresh_hub(hass: Any, entry: Any, same: list[str], session: Callable[[], Any], *, force: bool, timeout: float) -> None:
    hub_id = entry.entry_id
    settings = hubsettings.hub_settings(hass, hub_id)
    host = effective_host(hass, entry, settings)
    states = _states(hass)
    st = states.get(hub_id)
    if st is None or st.host != host:
        st = states[hub_id] = HubNgState(host=host)
    st.same_host_as = list(same)
    if not settings["enabled"]:
        st.status, st.data = "disabled", None
        return
    if host is None:
        st.status, st.data, st.kind = "none", None, None
        return
    if same:
        st.status, st.data = "same_host", None
        return
    now = _now()
    pause = RETRY_INTERVAL if st.kind == "unknown" and st.last_error in NO_ANSWER else DETECT_INTERVAL
    if force or st.detected_at is None or now - st.detected_at >= pause:
        found = await detect.probe(NgClient(session(), host, None, timeout=timeout), (f"{HARMONY_DOMAIN}:{hub_id}",))
        st.detected_at = now
        if found.kind == "ng":
            st.kind, st.login_required, st.version, st.last_error = "ng", found.login_required, found.version, None
        elif st.kind == "ng" and found.reason in NO_ANSWER:
            st.last_error = found.reason        # an NG hub that is away for a moment stays an NG hub (stale data)
        else:
            st.kind, st.login_required, st.version = found.kind, None, None
            st.last_error = None if found.reason in ("refused", "not_ng") else found.reason
    if st.kind != "ng":
        # No answer says nothing about the kind of hub; only a refusal or another answer means "no NG hub".
        st.status, st.data = ("unreachable" if st.last_error in NO_ANSWER else "none"), None
        return
    token = settings["token"]
    if st.login_required and not token:
        st.status, st.data, st.last_error = "needs_token", None, None
        return
    provider = ng_provider(hass, f"{HARMONY_DOMAIN}:{hub_id}", host, token, session=session())
    if provider is None:
        st.status, st.data = "none", None
        return
    try:
        data = await provider.async_data(force=force)
    except NgAuthError:
        st.status, st.data, st.last_error = ("token_rejected" if token else "needs_token"), None, "auth"
        return
    except NgError as err:
        st.status, st.data, st.last_error = "unreachable", None, err.kind
        return
    cache = provider.cache.info(provider.key)
    activities, devices = _hub_names(hass, entry)
    report = match_report(data, activities, devices or None)
    st.match = {"ok": report.ok, "reason": report.reason, "activityRatio": round(report.activity_ratio, 2)}
    if not report.ok:
        st.status, st.data = "mismatch", None
        return
    st.data = data
    st.status = "stale" if cache.get("stale") else "ok"
    st.last_error = cache.get("lastError") if cache.get("stale") else None


async def async_refresh(
    hass: Any, *, only: str | None = None, force: bool = False, session: Any = None, timeout: float = DEFAULT_TIMEOUT
) -> None:
    """Refresh the NG state of every Harmony hub (or of ``only``), one hub after the other. Never raises."""
    entries = harmony_entries(hass)
    same = _same_hosts(hass, entries)
    known = {e.entry_id for e in entries}
    for gone in [k for k in _states(hass) if k not in known]:
        _states(hass).pop(gone, None)
    get_session = (lambda: session) if session is not None else (lambda: _session(hass))
    for entry in entries:
        if only is not None and entry.entry_id != only:
            continue
        try:
            await _refresh_hub(hass, entry, same.get(entry.entry_id, []), get_session, force=force, timeout=timeout)
        except Exception as err:  # noqa: BLE001 - NG must never break Harmony Deck
            _LOGGER.debug("NG refresh of a hub failed: %s", type(err).__name__)
            st = _states(hass).setdefault(entry.entry_id, HubNgState())
            st.status, st.data, st.last_error = "unreachable", None, type(err).__name__


def _signature(hass: Any) -> dict[str, tuple[Any, ...]]:
    return {k: (s.status, s.kind, s.data) for k, s in _states(hass).items()}


async def _refresh_and_tell(hass: Any, store: dict[str, Any]) -> None:
    """Refresh; if a caller did not wait for the end and something changed, tell the open cards."""
    before = _signature(hass)
    await async_refresh(hass)
    if store.get("late") and _signature(hass) != before:
        from homeassistant.helpers.dispatcher import async_dispatcher_send

        async_dispatcher_send(hass, SIGNAL_CHANGED, "hubs")


async def async_ensure_fresh(hass: Any, *, wait: float = DEFAULT_TIMEOUT) -> None:
    """Start one background refresh (if none runs); wait for it (at most ``wait`` seconds) only if a hub has no state yet."""
    store = _store(hass)
    task = store.get("task")
    if task is None or task.done():
        create = getattr(hass, "async_create_background_task", None)
        store["late"] = False
        coro = _refresh_and_tell(hass, store)
        task = create(coro, "harmony_deck_ng_refresh") if create else asyncio.ensure_future(coro)
        store["task"] = task
    states = _states(hass)
    if all(getattr(states.get(e.entry_id), "status", "pending") != "pending" for e in harmony_entries(hass)):
        wait = min(wait, QUICK_WAIT)
    try:
        await asyncio.wait_for(asyncio.shield(task), wait)
    except (asyncio.TimeoutError, TimeoutError):
        store["late"] = True
    except Exception as err:  # noqa: BLE001
        _LOGGER.debug("NG refresh failed: %s", type(err).__name__)


def stop(hass: Any) -> None:
    """Cancel a running refresh (unload)."""
    task = _store(hass).pop("task", None)
    if task is not None and not task.done():
        task.cancel()


def layer_data(hass: Any, hub_id: str) -> NgData | None:
    """The NG data to lay over the public data of a hub, or None (status not ok/stale)."""
    st = state_of(hass, hub_id)
    return st.data if st is not None and st.status in USABLE else None


def hub_view(hass: Any, entry: Any) -> dict[str, Any]:
    """What ``harmony_deck/ng_get`` and the diagnostics show of one hub: never the token."""
    settings = hubsettings.hub_settings(hass, entry.entry_id)
    st = state_of(hass, entry.entry_id) or HubNgState(host=effective_host(hass, entry, settings))
    if not settings["enabled"]:
        status = "disabled"
    else:
        status = st.status
    return {
        "entry_id": entry.entry_id,
        "title": entry.title,
        "kind": st.kind,
        "host": st.host or effective_host(hass, entry, settings),
        **hubsettings.public_view(settings),
        "login_required": st.login_required,
        "version": st.version,
        "status": status,
        "last_error": st.last_error,
        "same_host_as": list(st.same_host_as),
        "match": st.match,
    }

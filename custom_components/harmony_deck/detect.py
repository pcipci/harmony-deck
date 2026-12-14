"""Find the hubs Harmony Deck can talk to, without scanning the network.

Candidate addresses come only from

* the config entries of the ``harmony`` and ``harmony_ng`` integrations: their ``host`` (in ``data`` or ``options``)
  and nothing else; tokens and runtime objects of those integrations are never read;
* addresses the user entered in Harmony Deck (passed in as ``manual_hosts``; there is no stored setting for them yet).

Each candidate is asked ``GET http://<host>:8089/health`` with a short timeout, one after the other (never in
parallel). ``service == "hub_daemon"`` means Harmony NG; then ``GET /api/activities`` without a token tells whether the
hub asks for sign-in. A closed port on an address of the ``harmony`` integration means an original Logitech hub.

The functions that decide are pure; only ``entries_of`` and ``async_detect`` touch Home Assistant. Harmony
Deck uses ``probe`` from ``ngwire.py`` (one hub at a time, rarely).
"""

from __future__ import annotations

from collections.abc import Callable, Iterable
from dataclasses import dataclass
from typing import Any, Literal

from .ng.client import (
    DEFAULT_TIMEOUT,
    NgClient,
    NgConnectionError,
    NgError,
    NgRefusedError,
    NgTimeoutError,
    normalize_host,
)
from .ng.models import NgHealth

HARMONY = "harmony"
HARMONY_NG = "harmony_ng"
DOMAINS = (HARMONY, HARMONY_NG)
MANUAL = "manual"

Kind = Literal["ng", "original", "unknown"]


@dataclass(frozen=True)
class Candidate:
    """An address and where it came from (``"harmony:<entry_id>"``, ``"harmony_ng:<entry_id>"``, ``"manual"``)."""

    host: str
    origins: tuple[str, ...]


@dataclass(frozen=True)
class Detection:
    host: str
    kind: Kind
    login_required: bool | None     # None: not an NG hub or not known
    origins: tuple[str, ...]
    reason: str                     # "ng" | "refused" | "timeout" | "unreachable" | "not_ng" | "error"
    version: str | None = None


def _entry_hosts(entry: Any) -> list[str]:
    """``host`` from the data and the options of a config entry (only this key is read)."""
    hosts = []
    for part in (getattr(entry, "data", None), getattr(entry, "options", None)):
        value = part.get("host") if hasattr(part, "get") else None
        if isinstance(value, str) and value.strip():
            hosts.append(value)
    return hosts


def candidate_hosts(entries: Iterable[Any], manual_hosts: Iterable[str] = ()) -> list[Candidate]:
    """Candidates from config entries (with ``domain``, ``entry_id``, ``data``, ``options``) and manual addresses.

    The same host (case does not matter) appears once with all its origins; invalid addresses are dropped; the order
    is that of the first appearance.
    """
    found: dict[str, list[str]] = {}

    def add(host: str, origin: str) -> None:
        norm = normalize_host(host)
        if norm is None:
            return
        origins = found.setdefault(norm, [])
        if origin not in origins:
            origins.append(origin)

    for entry in entries:
        domain = getattr(entry, "domain", None)
        if domain not in DOMAINS:
            continue
        for host in _entry_hosts(entry):
            add(host, f"{domain}:{getattr(entry, 'entry_id', '?')}")
    for host in manual_hosts:
        if isinstance(host, str):
            add(host, MANUAL)
    return [Candidate(host, tuple(origins)) for host, origins in found.items()]


def classify(origins: Iterable[str], health: NgHealth | None, error: BaseException | None) -> tuple[Kind, str]:
    """(kind, reason) from the answer of ``/health`` (or its error) and the origins of the address."""
    if health is not None:
        return ("ng", "ng") if health.is_ng else ("unknown", "not_ng")
    from_core = any(o.startswith(f"{HARMONY}:") for o in origins)
    from_ng = any(o.startswith(f"{HARMONY_NG}:") for o in origins)
    if isinstance(error, NgRefusedError):
        return ("original", "refused") if from_core and not from_ng else ("unknown", "refused")
    if isinstance(error, NgTimeoutError):
        return "unknown", "timeout"
    if isinstance(error, NgConnectionError):
        return "unknown", "unreachable"
    return "unknown", "error"


async def probe(client: NgClient, origins: tuple[str, ...] = ()) -> Detection:
    """Ask one address: ``/health``, then for NG whether sign-in is required."""
    health: NgHealth | None = None
    error: NgError | None = None
    try:
        health = await client.health()
    except NgError as err:
        error = err
    kind, reason = classify(origins, health, error)
    login: bool | None = None
    if kind == "ng":
        try:
            login = await client.login_required()
        except NgError:
            login = None
    return Detection(client.host, kind, login, origins, reason, health.version if health else None)


async def probe_all(
    candidates: Iterable[Candidate],
    session: Any,
    *,
    timeout: float = DEFAULT_TIMEOUT,
    client_factory: Callable[..., NgClient] = NgClient,
) -> list[Detection]:
    """Probe candidates one after the other (never in parallel: the hubs have few workers)."""
    return [await probe(client_factory(session, c.host, None, timeout=timeout), c.origins) for c in candidates]


def entries_of(hass: Any) -> list[Any]:
    """Config entries of ``harmony`` and ``harmony_ng`` (only their ``host`` is read later)."""
    return [entry for domain in DOMAINS for entry in hass.config_entries.async_entries(domain)]


async def async_detect(
    hass: Any,
    manual_hosts: Iterable[str] = (),
    *,
    session: Any = None,
    timeout: float = DEFAULT_TIMEOUT,
) -> list[Detection]:
    """Detect the hubs known to Home Assistant plus ``manual_hosts`` (no network scan)."""
    if session is None:
        from homeassistant.helpers.aiohttp_client import async_get_clientsession

        session = async_get_clientsession(hass)
    return await probe_all(candidate_hosts(entries_of(hass), manual_hosts), session, timeout=timeout)

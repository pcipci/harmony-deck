"""Small REST client for a Harmony NG hub (``http://<host>:8089``).

Rules:

* the HTTP session is passed in (in Home Assistant the shared one of ``async_get_clientsession(hass)``);
* the token is held in memory only, wrapped in ``Secret`` (its repr and str are ``***``). It goes as
  ``Authorization: Bearer`` to exactly this host and port and nowhere else (redirects are not followed);
* errors carry only the error kind and the HTTP status, never the URL with the host, a header or the token, and are
  raised outside of the ``except`` block, so no exception of aiohttp (whose request info holds the headers) is chained;
* the hub has few workers and closes the connection after each answer: requests of one client run one after the
  other with a short timeout. Caching is the caller's job (``cache.NgCache``).
"""

from __future__ import annotations

import asyncio
import hmac
import json
import re
from typing import Any

import aiohttp

from .models import NgActivities, NgDevice, NgHealth, parse_activities, parse_health, parse_inventory

NG_PORT = 8089
DEFAULT_TIMEOUT = 3.0
MASK = "***"

_HOSTNAME = re.compile(r"^[A-Za-z0-9](?:[A-Za-z0-9.\-]{0,251}[A-Za-z0-9])?$")
_IPV6 = re.compile(r"^[0-9A-Fa-f:.]+$")


class Secret:
    """A secret string whose repr and str never show it."""

    __slots__ = ("_value",)

    def __init__(self, value: str) -> None:
        self._value = value

    def reveal(self) -> str:
        return self._value

    def same_as(self, other: Secret | str | None) -> bool:
        other_value = other.reveal() if isinstance(other, Secret) else other
        return isinstance(other_value, str) and hmac.compare_digest(self._value.encode(), other_value.encode())

    def __repr__(self) -> str:
        return MASK

    __str__ = __repr__


def as_secret(token: Secret | str | None) -> Secret | None:
    """A Secret from a token (empty or blank text: None)."""
    if isinstance(token, Secret):
        return token if token.reveal() else None
    if isinstance(token, str) and token.strip():
        return Secret(token.strip())
    return None


class NgError(Exception):
    """A request to the NG hub failed. ``status`` = HTTP status if the hub answered."""

    kind = "error"

    def __init__(self, detail: str = "", status: int | None = None) -> None:
        self.status = status
        super().__init__(f"{self.kind}{f' (HTTP {status})' if status is not None else ''}{f': {detail}' if detail else ''}")


class NgAuthError(NgError):
    """The hub asks for a token (401) or rejected it (401/403)."""

    kind = "auth"


class NgConnectionError(NgError):
    """No answer (unreachable, closed port, reset)."""

    kind = "connection"


class NgRefusedError(NgConnectionError):
    """The port is closed (connection refused): typical for an original Logitech hub."""

    kind = "refused"


class NgTimeoutError(NgConnectionError):
    kind = "timeout"


class NgResponseError(NgError):
    """The hub answered with something unexpected (other status, broken JSON)."""

    kind = "response"


def normalize_host(host: Any) -> str | None:
    """Host as used in the URL (lower case, IPv6 in brackets), or None if it is not a plain host name or address.

    Rejects anything with a scheme, path, user info, port or spaces, so the token cannot be sent elsewhere.
    """
    if not isinstance(host, str):
        return None
    text = host.strip().lower()
    if text.startswith("[") and text.endswith("]"):
        inner = text[1:-1]
        return text if inner and ":" in inner and _IPV6.match(inner) else None
    if ":" in text:
        return f"[{text}]" if _IPV6.match(text) and text.count(":") >= 2 else None
    return text if _HOSTNAME.match(text) else None


def base_url(host: str, port: int = NG_PORT) -> str:
    return f"http://{host}:{port}"


def _classify(err: BaseException) -> type[NgConnectionError]:
    if isinstance(err, (asyncio.TimeoutError, TimeoutError)):
        return NgTimeoutError
    os_error = getattr(err, "os_error", None)
    if isinstance(err, ConnectionRefusedError) or isinstance(os_error, ConnectionRefusedError):
        return NgRefusedError
    return NgConnectionError


class NgClient:
    """REST client of one NG hub."""

    def __init__(
        self,
        session: Any,
        host: str,
        token: Secret | str | None = None,
        *,
        port: int = NG_PORT,
        timeout: float = DEFAULT_TIMEOUT,
    ) -> None:
        normalized = normalize_host(host)
        if normalized is None:
            raise ValueError("invalid host")
        self._session = session
        self.host = normalized
        self.port = int(port)
        self._token = as_secret(token)
        self._timeout = float(timeout)
        self._lock = asyncio.Lock()

    @property
    def has_token(self) -> bool:
        return self._token is not None

    def same_token(self, token: Secret | str | None) -> bool:
        other = as_secret(token)
        if self._token is None or other is None:
            return self._token is None and other is None
        return self._token.same_as(other)

    def __repr__(self) -> str:
        shown = MASK if self.has_token else None
        return f"NgClient(host={self.host!r}, port={self.port}, token={shown})"

    def diagnostics(self) -> dict[str, Any]:
        """For diagnostics output: the token only as ``***`` or ``not set``."""
        return {"host": self.host, "port": self.port, "token": MASK if self._token else "not set"}

    async def _request(self, path: str, *, auth: bool = True) -> tuple[int, Any]:
        """(status, parsed JSON or None) of ``GET path``. Raises NgConnectionError subclasses only."""
        headers = {"Accept": "application/json"}
        if auth and self._token is not None:
            headers["Authorization"] = f"Bearer {self._token.reveal()}"
        failure: type[NgError] | None = None
        detail = ""
        status = 0
        body = ""
        async with self._lock:
            try:
                async with self._session.get(
                    f"{base_url(self.host, self.port)}{path}",
                    headers=headers,
                    timeout=aiohttp.ClientTimeout(total=self._timeout),
                    allow_redirects=False,
                ) as resp:
                    status = int(resp.status)
                    body = (await resp.read()).decode("utf-8", "replace") if status == 200 else ""
            except (aiohttp.ClientError, asyncio.TimeoutError, OSError) as err:
                failure, detail = _classify(err), type(err).__name__
        del headers
        if failure is not None:
            raise failure(detail)
        if status != 200:
            return status, None
        try:
            return status, json.loads(body) if body else None
        except ValueError:
            raise NgResponseError("invalid JSON", status) from None

    async def _get_json(self, path: str) -> Any:
        status, data = await self._request(path)
        if status in (401, 403):
            raise NgAuthError("token missing" if self._token is None else "token rejected", status)
        if status != 200:
            raise NgResponseError("unexpected status", status)
        return data

    async def health(self) -> NgHealth:
        """``GET /health`` (no sign-in); ``.is_ng`` tells whether a Harmony NG hub answered."""
        status, data = await self._request("/health", auth=False)
        if status != 200:
            raise NgResponseError("unexpected status", status)
        return parse_health(data)

    async def login_required(self) -> bool:
        """Whether the hub asks for sign-in: ``GET /api/activities`` without a token, 200 = no, 401/403 = yes."""
        status, _ = await self._request("/api/activities", auth=False)
        if status == 200:
            return False
        if status in (401, 403):
            return True
        raise NgResponseError("unexpected status", status)

    async def activities(self) -> NgActivities:
        return parse_activities(await self._get_json("/api/activities"))

    async def inventory(self) -> tuple[NgDevice, ...]:
        return parse_inventory(await self._get_json("/api/inventory"))

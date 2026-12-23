"""Cache of NG hub data in memory: one entry per key (one key per hub), so the hub is asked rarely.

* **TTL:** a value younger than ``ttl`` seconds is returned without a request.
* **Minimum interval:** after a request (successful or not) the next one for the same key waits at least
  ``min_interval`` seconds (``FORCED_INTERVAL`` when forced, e.g. "Check now"); until then the last value (or the last error) is returned.
* **Single flight:** callers that ask for the same key at the same time share one request.
* **Stale on error:** when a refresh fails and an older value exists, the older value is returned (``stale`` in
  ``info``); without one the error is raised. A rejected sign-in (error kind "auth") is no such hiccup: the older
  value is dropped and the error raised.

Pure asyncio, no Home Assistant; the clock can be injected for tests.
"""

from __future__ import annotations

import asyncio
from collections.abc import Awaitable, Callable
from dataclasses import dataclass
import time
from typing import Any, Generic, TypeVar

T = TypeVar("T")

DEFAULT_TTL = 300.0
DEFAULT_MIN_INTERVAL = 30.0
FORCED_INTERVAL = 2.0       # only against double taps


@dataclass
class _Entry(Generic[T]):
    value: T | None = None
    has_value: bool = False
    fetched_at: float | None = None     # last success
    tried_at: float | None = None       # last request, successful or not
    error: BaseException | None = None  # error of the last request (None after a success)
    task: asyncio.Task[Any] | None = None


class NgCache(Generic[T]):
    def __init__(
        self,
        *,
        ttl: float = DEFAULT_TTL,
        min_interval: float = DEFAULT_MIN_INTERVAL,
        clock: Callable[[], float] = time.monotonic,
    ) -> None:
        self.ttl = ttl
        self.min_interval = min_interval
        self._clock = clock
        self._entries: dict[str, _Entry[T]] = {}

    def _entry(self, key: str) -> _Entry[T]:
        return self._entries.setdefault(key, _Entry())

    def _fresh(self, entry: _Entry[T], now: float) -> bool:
        return entry.has_value and entry.fetched_at is not None and now - entry.fetched_at < self.ttl

    def _too_soon(self, entry: _Entry[T], now: float, force: bool) -> bool:
        wait = min(FORCED_INTERVAL, self.min_interval) if force else self.min_interval
        return entry.tried_at is not None and now - entry.tried_at < wait

    def _cached(self, entry: _Entry[T]) -> T:
        if entry.has_value:
            return entry.value  # type: ignore[return-value]
        assert entry.error is not None
        raise entry.error

    async def get(self, key: str, fetch: Callable[[], Awaitable[T]], *, force: bool = False) -> T:
        """Value for ``key``: cached, or from ``fetch()`` (one request at a time per key)."""
        entry = self._entry(key)
        if entry.task is not None:
            return await asyncio.shield(entry.task)
        now = self._clock()
        if not force and self._fresh(entry, now):
            return entry.value  # type: ignore[return-value]
        if self._too_soon(entry, now, force) and (entry.has_value or entry.error is not None):
            return self._cached(entry)
        entry.task = asyncio.ensure_future(self._refresh(key, entry, fetch))
        return await asyncio.shield(entry.task)

    async def _refresh(self, key: str, entry: _Entry[T], fetch: Callable[[], Awaitable[T]]) -> T:
        try:
            try:
                value = await fetch()
            except asyncio.CancelledError:
                raise
            except Exception as err:  # noqa: BLE001 - kept and re-raised (or replaced by the stale value)
                entry.tried_at = self._clock()
                entry.error = err
                if getattr(err, "kind", None) == "auth":
                    entry.value, entry.has_value, entry.fetched_at = None, False, None
                if entry.has_value:
                    return entry.value  # type: ignore[return-value]
                raise
            now = self._clock()
            entry.value, entry.has_value, entry.fetched_at, entry.tried_at, entry.error = value, True, now, now, None
            return value
        finally:
            entry.task = None

    def peek(self, key: str) -> T | None:
        """The cached value without a request (None if there is none)."""
        entry = self._entries.get(key)
        return entry.value if entry and entry.has_value else None

    def invalidate(self, key: str | None = None) -> None:
        """Forget one key (or all); a running request finishes but its result is not kept."""
        for k in [key] if key is not None else list(self._entries):
            self._entries.pop(k, None)

    def info(self, key: str) -> dict[str, Any]:
        """For diagnostics: age of the value, whether it is stale and the kind of the last error (no details)."""
        entry = self._entries.get(key)
        if entry is None:
            return {"cached": False}
        now = self._clock()
        return {
            "cached": entry.has_value,
            "age": round(now - entry.fetched_at, 1) if entry.fetched_at is not None else None,
            "stale": entry.has_value and entry.error is not None,
            "lastError": getattr(entry.error, "kind", type(entry.error).__name__) if entry.error is not None else None,
        }

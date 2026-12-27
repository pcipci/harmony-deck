"""A countdown with an end time: the one core behind the release of the lock and the switch-off timer.

Pure functions, no Home Assistant imports. The end is kept as an ISO string under a key of a plain dict (one per hub),
so it is stored with it and survives a restart. What happens at the end is up to the caller.
"""

from __future__ import annotations

from datetime import datetime, timedelta, timezone
from typing import Any

MIN_MINUTES = 5
MAX_MINUTES = 480
DEFAULT_MINUTES = 60


def clamp_minutes(value: Any) -> int:
    try:
        minutes = int(round(float(value)))
    except (TypeError, ValueError, OverflowError):
        return DEFAULT_MINUTES
    return max(MIN_MINUTES, min(MAX_MINUTES, minutes))


def end_of(entry: dict[str, Any], key: str) -> datetime | None:
    """The stored end (UTC), also when it has passed; None if there is none or it cannot be read."""
    raw = entry.get(key)
    if not isinstance(raw, str) or not raw:
        return None
    try:
        end = datetime.fromisoformat(raw)
    except ValueError:
        return None
    return (end if end.tzinfo else end.replace(tzinfo=timezone.utc)).astimezone(timezone.utc)


def running_until(entry: dict[str, Any], key: str, now: datetime) -> datetime | None:
    """The end while the countdown runs, else None."""
    end = end_of(entry, key)
    return end if end and end > now else None


def expired(entry: dict[str, Any], key: str, now: datetime) -> bool:
    end = end_of(entry, key)
    return end is not None and end <= now


def start(entry: dict[str, Any], key: str, minutes: Any, now: datetime, *, extend: bool = False) -> datetime:
    """Start for some minutes. ``extend`` adds them to a running countdown (without one it starts). Never longer than MAX_MINUTES."""
    base = (running_until(entry, key, now) if extend else None) or now
    end = min(base + timedelta(minutes=clamp_minutes(minutes)), now + timedelta(minutes=MAX_MINUTES))
    entry[key] = end.isoformat()
    return end


def stop(entry: dict[str, Any], key: str) -> bool:
    """End it without its action. True if there was one."""
    had = bool(entry.get(key))
    entry[key] = None
    return had

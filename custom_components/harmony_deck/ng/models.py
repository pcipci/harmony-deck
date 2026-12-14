"""Data of a Harmony NG hub as read from its REST API, in small frozen dataclasses (pure, no Home Assistant).

The parsers are lenient: unknown fields are ignored, missing ones become empty, ids are kept as strings. Only what
Harmony Deck needs is kept (no MAC addresses, no raw payloads).

Shapes understood (Harmony NG, port 8089):

* ``GET /health``         ``{"status", "service": "hub_daemon", "version", "min_app_version"}``
* ``GET /api/activities`` ``{"activities": [...], "currentId", "state"}`` (a bare list is accepted as well). Each
  activity has ``id, name, deviceIds, startSequence``; a step is ``{"type": "Command", "deviceId", "command"}`` or
  ``{"type": "Delay", ...}``.
* ``GET /api/inventory``  ``{"devices": [...]}`` (a bare list is accepted as well). Each device has
  ``id, name, manufacturer, model, type, commands``; a command is ``{"name", ...}`` or a plain string.
"""

from __future__ import annotations

from collections.abc import Mapping
from dataclasses import dataclass, field
from typing import Any

NG_SERVICE = "hub_daemon"

STEP_COMMAND = "command"
STEP_DELAY = "delay"


def _str(value: Any) -> str | None:
    if value is None or isinstance(value, (dict, list, tuple, set)):
        return None
    text = str(value).strip()
    return text or None


def _items(raw: Any, key: str) -> list[Any]:
    """The list under ``key`` of a mapping, or the value itself when it is a list."""
    if isinstance(raw, Mapping):
        raw = raw.get(key)
    return list(raw) if isinstance(raw, list) else []


@dataclass(frozen=True)
class NgHealth:
    """Answer of ``GET /health``."""

    service: str | None = None
    status: str | None = None
    version: str | None = None

    @property
    def is_ng(self) -> bool:
        return self.service == NG_SERVICE


@dataclass(frozen=True)
class NgStep:
    """One step of a start sequence: ``kind`` is ``"command"``, ``"delay"`` or the raw type in lower case."""

    kind: str
    device_id: str | None = None
    command: str | None = None


@dataclass(frozen=True)
class NgActivity:
    id: str
    name: str
    device_ids: tuple[str, ...] = ()
    start_sequence: tuple[NgStep, ...] = ()


@dataclass(frozen=True)
class NgActivities:
    """Answer of ``GET /api/activities``."""

    activities: tuple[NgActivity, ...] = ()
    current_id: str | None = None
    state: Any = None

    @property
    def current_name(self) -> str | None:
        for act in self.activities:
            if act.id == self.current_id:
                return act.name
        return None


@dataclass(frozen=True)
class NgDevice:
    id: str
    name: str
    manufacturer: str | None = None
    model: str | None = None
    type: str | None = None
    commands: tuple[str, ...] = ()


@dataclass(frozen=True)
class NgData:
    """Everything Harmony Deck reads from one NG hub in one refresh."""

    activities: NgActivities = field(default_factory=NgActivities)
    devices: tuple[NgDevice, ...] = ()

    def device_names(self) -> dict[str, str]:
        """{device id: device name}."""
        return {d.id: d.name for d in self.devices}


def parse_health(raw: Any) -> NgHealth:
    if not isinstance(raw, Mapping):
        return NgHealth()
    return NgHealth(service=_str(raw.get("service")), status=_str(raw.get("status")), version=_str(raw.get("version")))


def parse_step(raw: Any) -> NgStep | None:
    if not isinstance(raw, Mapping):
        return None
    kind = (_str(raw.get("type")) or "").lower()
    if not kind:
        # no type given: a step with a command is a command, one with only a delay is a delay
        kind = STEP_COMMAND if raw.get("command") is not None else STEP_DELAY if any(k in raw for k in ("delay", "duration", "ms")) else ""
    if not kind:
        return None
    if kind != STEP_COMMAND:
        return NgStep(kind=kind)
    return NgStep(kind=kind, device_id=_str(raw.get("deviceId")), command=_str(raw.get("command")))


def parse_activity(raw: Any) -> NgActivity | None:
    if not isinstance(raw, Mapping):
        return None
    act_id, name = _str(raw.get("id")), _str(raw.get("name"))
    if act_id is None or name is None:
        return None
    ids = tuple(i for i in (_str(x) for x in _items(raw.get("deviceIds"), "deviceIds")) if i)
    steps = tuple(s for s in (parse_step(x) for x in _items(raw.get("startSequence"), "steps")) if s)
    return NgActivity(id=act_id, name=name, device_ids=ids, start_sequence=steps)


def parse_activities(raw: Any) -> NgActivities:
    acts = tuple(a for a in (parse_activity(x) for x in _items(raw, "activities")) if a)
    if not isinstance(raw, Mapping):
        return NgActivities(activities=acts)
    return NgActivities(activities=acts, current_id=_str(raw.get("currentId")), state=raw.get("state"))


def _command_name(raw: Any) -> str | None:
    return _str(raw.get("name")) if isinstance(raw, Mapping) else _str(raw)


def parse_device(raw: Any) -> NgDevice | None:
    if not isinstance(raw, Mapping):
        return None
    dev_id, name = _str(raw.get("id")), _str(raw.get("name"))
    if dev_id is None or name is None:
        return None
    commands = tuple(c for c in (_command_name(x) for x in _items(raw.get("commands"), "commands")) if c)
    return NgDevice(
        id=dev_id, name=name, manufacturer=_str(raw.get("manufacturer")), model=_str(raw.get("model")),
        type=_str(raw.get("type")), commands=commands,
    )


def parse_inventory(raw: Any) -> tuple[NgDevice, ...]:
    return tuple(d for d in (parse_device(x) for x in _items(raw, "devices")) if d)

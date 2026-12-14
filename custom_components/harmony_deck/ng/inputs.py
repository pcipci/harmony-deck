"""Inputs per device from the start sequences of a Harmony NG hub, and the check that NG data belongs to a hub.

Pure functions, no network and no Home Assistant.
"""

from __future__ import annotations

from collections.abc import Iterable
from dataclasses import dataclass
import re

from .models import STEP_COMMAND, NgActivity, NgData, NgDevice

POWER_OFF = "poweroff"
MATCH_RATIO = 0.6

# "Input" + one of these is a key that steps through inputs, not a fixed input
_NOT_AN_INPUT = {"", "next", "prev", "previous", "toggle", "select", "cycle", "up", "down", "left", "right", "menu", "list", "mode"}
_INPUT = re.compile(r"^input[\s_\-:]*(?P<rest>.*)$", re.IGNORECASE)


def input_of_command(command: str | None) -> str | None:
    """The input a command selects: ``"InputHdmi1"`` -> ``"Hdmi1"``, ``"Input HDMI 2"`` -> ``"HDMI 2"``.

    None for commands that are not an input selection (``"PowerOn"``) or that only step through inputs
    (``"Input"``, ``"InputNext"``, ``"InputToggle"``).
    """
    if not isinstance(command, str):
        return None
    found = _INPUT.match(command.strip())
    if not found:
        return None
    rest = found.group("rest").strip()
    if rest.lower() in _NOT_AN_INPUT:
        return None
    return rest


def inputs_of_activity(activity: NgActivity) -> dict[str, str]:
    """{device id: input} from the start sequence; delays and other commands are skipped, the last input wins."""
    result: dict[str, str] = {}
    for step in activity.start_sequence:
        if step.kind != STEP_COMMAND or not step.device_id:
            continue
        value = input_of_command(step.command)
        if value is not None:
            result[step.device_id] = value
    return result


def members_of_activity(activity: NgActivity) -> list[str]:
    """Device ids of an activity: ``deviceIds`` first, then devices only named in the start sequence."""
    ids = list(dict.fromkeys(activity.device_ids))
    for step in activity.start_sequence:
        if step.kind == STEP_COMMAND and step.device_id and step.device_id not in ids:
            ids.append(step.device_id)
    return ids


def activity_inputs(data: NgData) -> dict[str, dict[str, str]]:
    """{activity name: {device name: input}} (device ids without a device in the inventory keep their id)."""
    names = data.device_names()
    return {
        act.name: {names.get(dev, dev): value for dev, value in inputs_of_activity(act).items()}
        for act in data.activities.activities
    }


def activity_members(data: NgData) -> dict[str, list[str]]:
    """{activity name: [device name]} (device ids without a device in the inventory keep their id)."""
    names = data.device_names()
    return {act.name: [names.get(dev, dev) for dev in members_of_activity(act)] for act in data.activities.activities}


# --- does the data belong to this hub? -------------------------------------------------------------------------------

def _norm(name: str) -> str:
    return " ".join(str(name).split()).casefold()


def _names(names: Iterable[str]) -> set[str]:
    return {n for n in (_norm(x) for x in names if isinstance(x, str)) if n and n != POWER_OFF}


def _ratio(ours: set[str], theirs: set[str]) -> float:
    """Share of names found on both sides, against the larger side (0 when one side is empty)."""
    if not ours or not theirs:
        return 0.0
    return len(ours & theirs) / max(len(ours), len(theirs))


@dataclass(frozen=True)
class MatchResult:
    ok: bool
    reason: str                     # "ok" | "no_activities" | "activities" | "device_ids" | "devices"
    activity_ratio: float = 0.0
    device_ratio: float | None = None
    unresolved: tuple[str, ...] = ()


def match_report(
    data: NgData,
    hub_activities: Iterable[str],
    hub_devices: Iterable[str] | None = None,
    *,
    ratio: float = MATCH_RATIO,
) -> MatchResult:
    """Check NG data against what Home Assistant knows about the hub (protects against a wrong or swapped address).

    * at least ``ratio`` of the activity names agree (case and spaces ignored, ``PowerOff`` left out), counted
      against the larger of both lists;
    * every device id named by an activity resolves to a device of the inventory;
    * when ``hub_devices`` is given: at least ``ratio`` of the device names agree as well.
    """
    ng_acts = _names(a.name for a in data.activities.activities)
    hub_acts = _names(hub_activities)
    if not ng_acts or not hub_acts:
        return MatchResult(False, "no_activities")
    act_ratio = _ratio(ng_acts, hub_acts)
    if act_ratio < ratio:
        return MatchResult(False, "activities", act_ratio)
    known = {d.id for d in data.devices}
    unresolved = tuple(sorted({i for a in data.activities.activities for i in members_of_activity(a)} - known))
    if unresolved:
        return MatchResult(False, "device_ids", act_ratio, unresolved=unresolved)
    dev_ratio = None
    if hub_devices is not None:
        dev_ratio = _ratio(_names(d.name for d in data.devices), _names(hub_devices))
        if dev_ratio < ratio:
            return MatchResult(False, "devices", act_ratio, dev_ratio)
    return MatchResult(True, "ok", act_ratio, dev_ratio)


def data_matches(data: NgData, hub_activities: Iterable[str], hub_devices: Iterable[str] | None = None) -> bool:
    """True when the NG data belongs to the hub with these activity (and device) names; see ``match_report``."""
    return match_report(data, hub_activities, hub_devices).ok


def device_meta(devices: Iterable[NgDevice]) -> dict[str, dict[str, str]]:
    """{device name: {manufacturer, model, type}} with the known fields only."""
    result: dict[str, dict[str, str]] = {}
    for dev in devices:
        meta = {k: v for k, v in (("manufacturer", dev.manufacturer), ("model", dev.model), ("type", dev.type)) if v}
        if meta:
            result[dev.name] = meta
    return result

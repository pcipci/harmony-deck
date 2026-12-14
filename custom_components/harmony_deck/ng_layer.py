"""The built-in NG layer: hub info of a Harmony NG hub from its REST data, laid over the public data.

Pure (no network, no Home Assistant). What Harmony Deck Extras 0.2.4 did for NG hubs, now inside Harmony Deck:

* ``fixit`` per activity: every device of the activity with ``Power: On`` and the ``Input`` taken from the start
  sequence (``InputHdmi1`` -> ``Hdmi1``; empty when the sequence selects none); ``setup`` follows from it;
* ``activities`` (key roles) per activity with ``hub.suggest_roles`` over the devices of that activity, using the
  maker, model and type of the inventory as name hints; an activity without NG devices keeps the public guess;
* ``deviceMeta`` from the inventory (manufacturer, model, type when present).

Devices and command names stay those of the public data (the names ``remote.send_command`` accepts); only when the
public data has no devices at all the inventory fills them. NG device names are matched to the public ones without
regard to case and spaces. The layer never contains the address or the token of the hub.
"""

from __future__ import annotations

from collections.abc import Mapping
from typing import Any

from .hub import suggest_roles
from .ng.inputs import device_meta, inputs_of_activity, members_of_activity
from .ng.models import NgData


def _norm(name: Any) -> str:
    return " ".join(str(name).split()).casefold()


def ng_layer(public: Mapping[str, Any], data: NgData) -> dict[str, Any]:
    """Hub info (``devices``, ``deviceMeta``, ``activities``, ``setup``, ``fixit``) from public info and NG data."""
    public_devices = {str(k): list(v or []) for k, v in (public.get("devices") or {}).items()}
    devices = public_devices or {d.name: list(d.commands) for d in data.devices}
    by_norm = {_norm(label): label for label in devices}
    ng_names = data.device_names()
    ng_commands = {d.name: list(d.commands) for d in data.devices}

    def label_of(device_id: str) -> str:
        name = ng_names.get(device_id, device_id)
        return by_norm.get(_norm(name), name)

    meta = {label_of(d.id): m for d in data.devices for m in [device_meta([d]).get(d.name)] if m}
    ng_acts = {}
    for act in data.activities.activities:
        ng_acts.setdefault(_norm(act.name), act)

    activities: dict[str, dict[str, str]] = {}
    setup: dict[str, list[dict[str, Any]]] = {}
    fixit: dict[str, dict[str, dict[str, str]]] = {}
    for name, roles in (public.get("activities") or {}).items():
        act = ng_acts.get(_norm(name))
        members = list(dict.fromkeys(label_of(i) for i in members_of_activity(act))) if act else []
        if not members:
            activities[name] = dict(roles or {})
            continue
        inputs = {label_of(i): value for i, value in inputs_of_activity(act).items()}
        commands = {m: devices.get(m) or ng_commands.get(m) or [] for m in members}
        activities[name] = suggest_roles(commands, {m: meta[m] for m in members if m in meta})
        fixit[name] = {m: {"Power": "On", "Input": inputs.get(m, "")} for m in members}
        setup[name] = [{"device": m, "power": True, "input": inputs.get(m) or None} for m in members]
    return {"devices": devices, "deviceMeta": meta, "activities": activities, "setup": setup, "fixit": fixit}


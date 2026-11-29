"""Own adaptations of the keys of a device page (0.28): names, symbols, inserted elements, section names, key order.

Stored per hub and device in the profile setting "keyEdit":
  {hub: {device: {"names": {key: text}, "icons": {key: "mdi:..."}, "sections": {section id: text},
                  "layout": {section id: [key or "\\u0001<element id>", ...]},
                  "items": {element id: {"type": "break|gap|line|title|linetitle", "text": str}}}}}
The card sends and reads it as it is; this only holds it to sane shapes and sizes (settings are edited by administrators).
"""

from __future__ import annotations

import re
from typing import Any, Mapping

ITEM_TYPES = ("break", "gap", "line", "title", "linetitle")
MARK = "\u0001"
_ID = re.compile(r"^[A-Za-z0-9_-]{1,16}$")
_ICON = re.compile(r"^[a-z0-9-]{1,30}:[a-z0-9-]{1,60}$")
MAX_NAME = 60
MAX_KEYS = 400         # entries per section layout
MAX_DEVICES = 200


def _text(value: Any, limit: int = MAX_NAME) -> str | None:
    return value[:limit] if isinstance(value, str) else None


def _clean_device(raw: Any) -> dict[str, Any] | None:
    if not isinstance(raw, Mapping):
        return None
    out: dict[str, Any] = {}
    names: dict[str, str] = {}
    if isinstance(raw.get("names"), Mapping):
        for key, value in raw["names"].items():
            text = _text(value)
            if isinstance(key, str) and key and text is not None and text.strip():
                names[key[:80]] = text
    if names:
        out["names"] = names
    icons: dict[str, str] = {}
    if isinstance(raw.get("icons"), Mapping):
        for key, value in raw["icons"].items():
            if isinstance(key, str) and key and isinstance(value, str) and _ICON.match(value):
                icons[key[:80]] = value
    if icons:
        out["icons"] = icons
    # a section name may be empty: then the section has no title
    sections: dict[str, str] = {}
    if isinstance(raw.get("sections"), Mapping):
        for key, value in raw["sections"].items():
            text = _text(value)
            if isinstance(key, str) and key and text is not None:
                sections[key[:40]] = text
    if sections:
        out["sections"] = sections
    items: dict[str, Any] = {}
    if isinstance(raw.get("items"), Mapping):
        for iid, it in raw["items"].items():
            if isinstance(iid, str) and _ID.match(iid) and isinstance(it, Mapping) and it.get("type") in ITEM_TYPES:
                items[iid] = {"type": it["type"], "text": _text(it.get("text")) or ""}
    layout: dict[str, list[str]] = {}
    if isinstance(raw.get("layout"), Mapping):
        for sid, seq in raw["layout"].items():
            if not (isinstance(sid, str) and sid and isinstance(seq, list)):
                continue
            keep: list[str] = []
            for entry in seq[:MAX_KEYS]:
                if not isinstance(entry, str) or not entry:
                    continue
                if entry.startswith(MARK):
                    if entry[1:] in items and entry not in keep:
                        keep.append(entry)
                elif entry[:80] not in keep:
                    keep.append(entry[:80])
            if keep:
                layout[sid[:40]] = keep
    # elements nobody places any more are dropped
    placed = {e[1:] for seq in layout.values() for e in seq if e.startswith(MARK)}
    items = {k: v for k, v in items.items() if k in placed}
    if items:
        out["items"] = items
    if layout:
        out["layout"] = layout
    return out or None


def clean_key_edit(raw: Any) -> dict[str, dict[str, Any]]:
    """{hub: {device: edit}} held to the shapes above; empty parts are left out."""
    out: dict[str, dict[str, Any]] = {}
    if not isinstance(raw, Mapping):
        return out
    for hub, devices in raw.items():
        if not (isinstance(hub, str) and isinstance(devices, Mapping)):
            continue
        mine: dict[str, Any] = {}
        for device, edit in list(devices.items())[:MAX_DEVICES]:
            if isinstance(device, str) and (clean := _clean_device(edit)):
                mine[device[:80]] = clean
        if mine:
            out[hub[:80]] = mine
    return out

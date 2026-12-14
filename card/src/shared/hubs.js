// Name and icon of a hub, shared by the main card and the security card: the user's own name (settings), else the room (area) of the hub,
// else the name of the hub entity; the icon is the one of the room, else a guess from the name.
import { roomIcon } from "./icons.js";

export const hubName = (id, { names, area, friendly } = {}) => names?.[id] || area?.name || String(friendly || id).trim();
export const hubIcon = (area, name) => area?.icon || roomIcon(name);

// Area (room) of an entity from the registries Home Assistant gives the frontend: {name, icon} or null.
export function hassArea(hass, id) {
  const ent = hass?.entities?.[id];
  const areaId = ent?.area_id || (ent?.device_id ? hass?.devices?.[ent.device_id]?.area_id : null);
  const a = areaId ? hass?.areas?.[areaId] : null;
  return a ? { name: a.name, icon: a.icon || "" } : null;
}

const alnum = (s) => String(s || "").replace(/[^\p{L}\p{N}]/gu, "");

// Short mark of a room: the first letter of its name, or the initials of its first two words / the first two letters.
const mark = (name, n) => {
  const words = String(name || "").split(/\s+/).map(alnum).filter(Boolean);
  if (n === 1) return (words[0] || "").slice(0, 1).toUpperCase();
  if (words.length > 1) return (words[0][0] + words[1][0]).toUpperCase();
  return (words[0] || "").slice(0, 2).toUpperCase();
};

// Icon stone of every hub: [{id, name, icon}] -> {id: {icon, tag}}. The tag (1-2 letters) is only given when another hub has the same icon.
export function hubStones(hubs) {
  const out = {};
  for (const h of hubs || []) {
    const same = hubs.filter((o) => o.icon === h.icon);
    let tag = "";
    if (same.length > 1) {
      tag = mark(h.name, 1);
      if (same.some((o) => o !== h && mark(o.name, 1) === tag)) tag = mark(h.name, 2);
    }
    out[h.id] = { icon: h.icon, tag };
  }
  return out;
}

// Compact status bar (0.37): pure helpers. The open/closed state of the bar's two folds is kept per hub, per browser.

// Stored text -> {hubId: true}. Anything that is not an object of true values is ignored.
export function parseOpen(raw) {
  try {
    const o = JSON.parse(raw);
    if (!o || typeof o !== "object" || Array.isArray(o)) return {};
    return Object.fromEntries(Object.entries(o).filter(([, v]) => v === true));
  } catch (e) { return {}; }
}

// A new map with one hub set open or closed (closed hubs are left out).
export function withOpen(map, hub, on) {
  const out = { ...(map || {}) };
  if (on) out[hub] = true; else delete out[hub];
  return out;
}

// Most serious of the hint severities: "r" error, "o" difference, "b" notice, "" nothing ("q" = quiet note, ignored).
export function worstSev(list) {
  const l = (list || []).filter((s) => s && s !== "q");
  return l.includes("r") ? "r" : l.includes("o") ? "o" : l.length ? "b" : "";
}

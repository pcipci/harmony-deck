// Fit to screen (0.36): the pure calculation. `natural` is the height of the remote at full size, `avail` the room the
// screen leaves for it, `min` the smallest scale allowed (0.7 or 70), `mode` "auto" or a fixed percentage ("100", "90" ...).
export const FIT_MODES = ["auto", "100", "90", "80", "70"];
export const FIT_MINS = [60, 70, 80];

export function fitScale(natural, avail, min, mode) {
  const lo = (() => { const m = Number(min); return m > 1 ? Math.min(1, m / 100) : m > 0 ? m : 0.7; })();
  if (mode !== "auto") { const f = Number(mode) / 100; return f > 0 && f <= 1 ? f : 1; }
  if (!(natural > 0) || !(avail > 0)) return 1;
  const s = Math.floor((avail / natural) * 100) / 100;     // round down: it must fit, not almost fit
  return Math.max(lo, Math.min(1, s));
}

// True when the remote (its height as shown, after scaling) is still taller than the room (the hint "Page too long?" is shown then).
export const fitOverflows = (shown, avail) => shown > 0 && avail > 0 && shown > avail + 2;

// Room the remote may use: the window height minus the Home Assistant header (hidden while the card is fullscreen) and a little air.
// `above` is the height of what sits above the remote and stays visible (the compact status row), so the remote itself gets the rest.
export const fitAvail = (innerHeight, header, fullscreen, above = 0) => Math.max(0, innerHeight - (fullscreen ? 0 : header) - 28 - Math.max(0, above || 0));

// Height at full size from the height as shown now and the scale applied now (0.38). Used where the full-size height cannot be measured directly.
export const fitNatural = (shown, scale) => (shown > 0 && scale > 0 && scale <= 1 ? shown / scale : 0);

// Scale to apply the moment the card is drawn again: the last one measured (so the card never flashes at full size), or none.
export const fitKeep = (last) => (last > 0 && last < 0.995 ? Math.min(1, last) : 1);

// "Platz" (0.40): the four size values live in the profile settings. Missing keys mean these defaults (the behaviour before 0.40).
export const PLATZ_DEFAULTS = { fitMode: "100", fitMin: 70, compactBar: false, swipeRows: false };
export const PLATZ_KEYS = Object.keys(PLATZ_DEFAULTS);

// The values as the card uses them: stored values when valid, else the default.
export function platzRead(settings) {
  const s = settings || {};
  const mode = String(s.fitMode ?? "");
  const min = Number(s.fitMin);
  return {
    fitMode: FIT_MODES.includes(mode) ? mode : PLATZ_DEFAULTS.fitMode,
    fitMin: FIT_MINS.includes(min) ? min : PLATZ_DEFAULTS.fitMin,
    compactBar: s.compactBar === true,
    swipeRows: s.swipeRows === true,
  };
}

// The settings with the Platz values that equal their default left out (so "missing" and "default" compare as the same).
export function platzStrip(settings) {
  const out = { ...(settings || {}) };
  const now = platzRead(out);
  for (const k of PLATZ_KEYS) if (k in out && now[k] === PLATZ_DEFAULTS[k]) delete out[k];
  return out;
}

// First start after 0.40: the old values of this browser (localStorage strings, null when not set) as a patch for the
// active profile. null when the profile already has one of the four keys or the browser has none of the old values.
// local = {fit, min, swipe, compact} (keys harmony_deck_fit, _fit_min, _swipe, _compact).
export function platzMigrate(settings, local) {
  const s = settings || {};
  if (PLATZ_KEYS.some((k) => k in s)) return null;
  const l = local || {};
  const patch = {};
  if (l.fit != null && FIT_MODES.includes(String(l.fit))) patch.fitMode = String(l.fit);
  if (l.min != null && FIT_MINS.includes(Number(l.min))) patch.fitMin = Number(l.min);
  if (l.compact != null && (l.compact === "1" || l.compact === "0")) patch.compactBar = l.compact === "1";
  if (l.swipe != null && (l.swipe === "1" || l.swipe === "0")) patch.swipeRows = l.swipe === "1";
  return Object.keys(patch).length ? patch : null;
}

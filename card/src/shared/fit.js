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
export const fitAvail = (innerHeight, header, fullscreen) => Math.max(0, innerHeight - (fullscreen ? 0 : header) - 28);

// Windows of the card (gear menu, help, profile, room menu): one backdrop mechanism for all of them.
// While a window is open, a tap outside it closes it and is swallowed (nothing underneath reacts); Esc closes it too.
// The pure parts are exported for the tests; `attachWin` is the one bind (called once when the card is connected).

export const WIN_KEEP = ".win, .closeask, [data-menu], [data-help], [data-win-prof], [data-hubmenu], [data-winkeep]";

// True when the event path (innermost first) holds neither a window nor one of the buttons that open or switch one.
export function winOutside(path, keep = WIN_KEEP) {
  return !(path || []).some((el) => el && typeof el.matches === "function" && el.matches(keep));
}

// What an outside tap or Esc does: nothing (no window), "close", or "stay" (unsaved input: the window shakes instead of closing).
export function winVerdict({ open, dirty }) {
  if (!open) return "none";
  return dirty ? "stay" : "close";
}

// host: the card element. cb: { open() -> bool, dirty() -> bool, close(), shake() }.
// Listeners sit on the window in the capture phase, so they run before the keyboard control of the card and before any button.
export function attachWin(host, cb) {
  const verdict = () => winVerdict({ open: cb.open(), dirty: cb.dirty ? cb.dirty() : false });
  const act = (v) => { if (v === "close") cb.close(); else if (v === "stay") cb.shake?.(); };
  let swallow = 0;
  const inside = (e) => (e.composedPath?.() || []).includes(host);
  const down = (e) => {
    if (verdict() === "none") return;
    if (!winOutside(e.composedPath?.())) return;
    // Taps inside the card are swallowed (also the press, for keys that react on it); taps on the page around it only close.
    if (inside(e)) { swallow = Date.now(); e.stopPropagation(); }
  };
  const click = (e) => {
    const v = verdict();
    if (v === "none" && Date.now() - swallow > 600) return;
    if (!winOutside(e.composedPath?.())) return;
    if (inside(e)) { e.preventDefault(); e.stopPropagation(); }
    swallow = 0;
    act(v);
  };
  const key = (e) => {
    if (e.key !== "Escape") return;
    const v = verdict();
    if (v === "none") return;
    e.preventDefault(); e.stopPropagation();
    act(v);
  };
  window.addEventListener("pointerdown", down, true);
  window.addEventListener("click", click, true);
  window.addEventListener("keydown", key, true);
  return () => {
    window.removeEventListener("pointerdown", down, true);
    window.removeEventListener("click", click, true);
    window.removeEventListener("keydown", key, true);
  };
}

/** A window opens under the head of the card; if that is scrolled out of sight the window moves down to where the finger is. */
export function winIntoView(root, top = 64) {
  const w = root?.querySelector(".win");
  const y = w?.getBoundingClientRect().top;
  if (w && y < top) w.style.top = `${Math.round(w.offsetTop + top - y)}px`;
}

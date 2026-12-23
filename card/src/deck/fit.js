// Size on this device (0.36): "fit to screen", "swipe activities and apps sideways" and the compact status bar.
// Since 0.40 the four "Platz" values live in the profile (one profile per device when phone and tablet should differ);
// the values of older versions in this browser are moved into the active profile once (_platzMove).
import { FIT_MODES, PLATZ_KEYS, fitAvail, fitKeep, fitNatural, fitOverflows, fitScale, platzMigrate, platzRead } from "../shared/fit.js";
import { esc } from "../shared/util.js";

// Storage keys of the browser values before 0.40 (only read once, by the move into the profile) and the "moved" mark.
const OLD = { fit: "harmony_deck_fit", min: "harmony_deck_fit_min", swipe: "harmony_deck_swipe", compact: "harmony_deck_compact" };
const K_DONE = "harmony_deck_platz_done";
export const lsGet = (k) => { try { return localStorage.getItem(k); } catch (e) { return null; } };
export const lsSet = (k, v) => { try { localStorage.setItem(k, v); } catch (e) { /* storage blocked: the choice lasts until reload */ } };
const lsDel = (k) => { try { localStorage.removeItem(k); } catch (e) { /* storage blocked */ } };

export const fitMixin = {
  _platz() { return platzRead(this._settings()); },
  _fitMode() { return this._platz().fitMode; },
  _fitMin() { return this._platz().fitMin; },
  _swipeOn() { return this._platz().swipeRows; },
  // Compact status bar (0.37): one slim row instead of the status block and the tile list while an activity runs. Default off.
  _compactOn() { return this._platz().compactBar; },

  // Settings rows write into the profile; saving draws the card again, so the fit runs again.
  _fitSave(key, value) {
    const v = key === "fitMode" ? String(value) : key === "fitMin" ? Number(value) : !!value;
    if (!PLATZ_KEYS.includes(key) || (key === "fitMode" && !FIT_MODES.includes(v))) return;
    this._saveSettings({ [key]: v });
  },

  // First start after 0.40 (once per browser): the old browser values go into the active profile, unless it has its own already.
  // Only administrators can write settings; for others nothing happens and the old values stay where they are.
  async _platzMove() {
    if (lsGet(K_DONE) || this._hass?.user?.is_admin === false || !this._info?.profile) return;
    const local = Object.fromEntries(Object.entries(OLD).map(([k, key]) => [k, lsGet(key)]));
    if (Object.values(local).every((v) => v == null)) { lsSet(K_DONE, "1"); return; }
    const patch = platzMigrate(this._settings(), local);
    if (patch && !(await this._saveSettings(patch, { quiet: true }))) return;   // not saved: try again next time
    Object.values(OLD).forEach(lsDel);
    lsSet(K_DONE, "1");
  },

  // Called after every draw: scale the remote, show the hint, watch for size changes.
  _fitApply() {
    const root = this.shadowRoot;
    if (!root) return;
    const below = this._edit ? null : root.querySelector("section > .below, section > .fitbox");
    this._fitRO?.disconnect();
    if (!below) return;
    // The markup is new: put the last scale on it at once, before measuring, so the card never shows at full size in between.
    const keep = fitKeep(this._fitLast);
    if (keep < 1) this._fitSet(below, keep, this._fitNat);
    this._fitMeasure(below);
    if (typeof ResizeObserver === "function") {
      // The full-size height is measured on a hidden copy, so the result depends only on width and content: the observer cannot loop.
      this._fitRO = this._fitRO || new ResizeObserver(() => this._fitSchedule());
      this._fitRO.observe(below);
    }
  },

  _fitSchedule() {
    clearTimeout(this._fitT);
    this._fitT = setTimeout(() => {
      const below = this._edit ? null : this.shadowRoot?.querySelector("section > .below, section > .fitbox");
      if (below) this._fitMeasure(below);
    }, 150);
  },

  _fitSet(below, s, natural) {
    const st = below.style;
    ["zoom", "transform", "transformOrigin", "width", "marginBottom"].forEach((k) => { st[k] = ""; });
    below._fitS = s;
    if (s >= 0.995) return;
    if ("zoom" in document.documentElement.style) { st.zoom = String(s); return; }
    // Browsers without CSS zoom: scale and give back the room (height) and the width.
    st.transform = `scale(${s})`; st.transformOrigin = "top left"; st.width = `${100 / s}%`; st.marginBottom = `${(natural || 0) * (s - 1)}px`;
  },

  // Height of the remote at full size, taken from a hidden copy: the visible one keeps its scale all the time.
  _fitNatural(below) {
    const cur = below._fitS || 1;
    const rect = below.getBoundingClientRect();
    let natural = 0;
    try {
      const copy = below.cloneNode(true);
      copy.removeAttribute("style");
      copy.style.cssText = `position:absolute;left:0;top:0;visibility:hidden;pointer-events:none;width:${rect.width}px;`;
      below.insertAdjacentElement("afterend", copy);
      natural = copy.offsetHeight;
      copy.remove();
    } catch (e) { natural = 0; }
    return natural > 0 ? natural : fitNatural(rect.height, cur);
  },

  _fitMeasure(below) {
    const natural = this._fitNatural(below);
    const hdr = parseFloat(getComputedStyle(this).getPropertyValue("--header-height")) || 56;
    // The remote starts right below the Home Assistant header (the card scrolls it there); keep a little air at the bottom.
    // With the compact status bar the row (and the gap below it) takes room above the remote.
    const row = below.parentElement?.classList.contains("cbs") ? below.parentElement.querySelector(":scope > .hdr") : null;
    const above = row ? row.getBoundingClientRect().height + 14 : 0;
    const avail = fitAvail(window.innerHeight, hdr, this._fsActive(), above);
    const scale = fitScale(natural, avail, this._fitMin(), this._fitMode());
    this._fitLast = scale; this._fitNat = natural;
    if (below._fitS !== scale) this._fitSet(below, scale, natural);
    this.shadowRoot.querySelector(".fithint")?.remove();
    // The height as shown: wider columns after scaling often need fewer rows than natural * scale.
    if (fitOverflows(below.getBoundingClientRect().height, avail)) {
      const t = this._t();
      below.insertAdjacentHTML("afterend", `<div class="fithint">${esc(t.fitHintLead)} <button type="button" class="fitlink" data-fitset>${esc(t.fitHintLink)}</button></div>`);
      this.shadowRoot.querySelector("[data-fitset]")?.addEventListener("click", () => this._onEdit("settings", "look"));
    }
  },

  _fitListen(on) {
    if (on) {
      this._onFitWin = this._onFitWin || (() => this._fitSchedule());
      window.addEventListener("resize", this._onFitWin);
      window.addEventListener("orientationchange", this._onFitWin);
      // Fullscreen changes the room (no Home Assistant header): update the symbol and measure again.
      this._onFs = this._onFs || (() => { this._fsSync(); this._fitSchedule(); });
      document.addEventListener("fullscreenchange", this._onFs);
    } else if (this._onFitWin) {
      window.removeEventListener("resize", this._onFitWin);
      window.removeEventListener("orientationchange", this._onFitWin);
      if (this._onFs) document.removeEventListener("fullscreenchange", this._onFs);
      clearTimeout(this._fitT);
      this._fitRO?.disconnect();
      this._swRO?.disconnect();
    }
  },

  // Rows that swipe sideways (class "hswipe" on the card): edge fades and, for a mouse, drag to scroll without a click afterwards.
  // A finger scrolls natively; the browser sends no click after a scroll.
  _bindSwipe(root) {
    this._swRO?.disconnect();
    const rows = root.querySelectorAll("ha-card.hswipe .grid, ha-card.hswipe .cells.appcells");
    if (!rows.length) return;
    this._swRO = typeof ResizeObserver === "function" ? new ResizeObserver((list) => list.forEach((e) => e.target._swFade?.())) : null;
    rows.forEach((el) => {
      el._swFade = () => {
        const max = el.scrollWidth - el.clientWidth;
        el.style.setProperty("--fl", el.scrollLeft > 2 ? "28px" : "0px");
        el.style.setProperty("--fr", el.scrollLeft < max - 2 ? "28px" : "0px");
      };
      el.addEventListener("scroll", el._swFade, { passive: true });
      el._swFade();
      this._swRO?.observe(el);
      let sx = 0, sl = 0, down = false, moved = false;
      el.addEventListener("pointerdown", (e) => { if (e.pointerType !== "mouse" || e.button !== 0) return; down = true; moved = false; sx = e.clientX; sl = el.scrollLeft; });
      el.addEventListener("pointermove", (e) => {
        if (!down) return;
        const dx = e.clientX - sx;
        if (!moved && Math.abs(dx) > 5) { moved = true; el.classList.add("dragging"); el.setPointerCapture?.(e.pointerId); }
        if (moved) el.scrollLeft = sl - dx;
      });
      const up = () => { down = false; el.classList.remove("dragging"); };
      el.addEventListener("pointerup", up);
      el.addEventListener("pointercancel", up);
      // The release after a drag is not a tap.
      el.addEventListener("click", (e) => { if (moved) { e.stopPropagation(); e.preventDefault(); moved = false; } }, true);
    });
  },
};

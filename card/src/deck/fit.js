// Size on this device (0.36): "fit to screen" and "swipe activities and apps sideways". Both are per browser
// (localStorage), not part of the shared settings, because they depend on the screen in your hand.
import { FIT_MINS, FIT_MODES, fitAvail, fitKeep, fitNatural, fitOverflows, fitScale } from "../shared/fit.js";
import { esc } from "../shared/util.js";

const K_FIT = "harmony_deck_fit", K_MIN = "harmony_deck_fit_min", K_SWIPE = "harmony_deck_swipe", K_COMPACT = "harmony_deck_compact";
export const lsGet = (k) => { try { return localStorage.getItem(k); } catch (e) { return null; } };
export const lsSet = (k, v) => { try { localStorage.setItem(k, v); } catch (e) { /* storage blocked: the choice lasts until reload */ } };

export const fitMixin = {
  _fitMode() { const v = this._fitTmp?.mode ?? lsGet(K_FIT); return FIT_MODES.includes(v) ? v : "100"; },
  _fitMin() { const v = Number(this._fitTmp?.min ?? lsGet(K_MIN)); return FIT_MINS.includes(v) ? v : 70; },
  _swipeOn() { return (this._fitTmp?.swipe ?? lsGet(K_SWIPE)) === "1"; },
  // Compact status bar (0.37): one slim row instead of the status block and the tile list while an activity runs. Default off.
  _compactOn() { return (this._fitTmp?.compact ?? lsGet(K_COMPACT)) === "1"; },

  // Settings rows write here (and keep the value in memory when storage is blocked), then the card is drawn again.
  _fitSave(key, value) {
    const k = { mode: K_FIT, min: K_MIN, swipe: K_SWIPE, compact: K_COMPACT }[key];
    this._fitTmp = { ...(this._fitTmp || {}), [key]: String(value) };
    lsSet(k, String(value));
    this._rerender();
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
      this.shadowRoot.querySelector("[data-fitset]")?.addEventListener("click", () => { this._etab = "behave"; this._onEdit("settings"); });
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

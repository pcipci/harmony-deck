// Compact status bar (0.37) and fullscreen: while an activity runs, one slim row replaces the status block and the tile list.
// The buttons are the existing ones (off, help, gear), so their handlers are the same; the arrow and the name fold the
// status line / the tile list open (state per hub, per browser).
import { RING_IB, esc } from "../shared/util.js";
import { fmtText } from "../shared/i18n.js";
import { parseOpen, withOpen, worstSev } from "../shared/cbar.js";
import { lsGet, lsSet } from "./fit.js";

const KEYS = { info: "harmony_deck_compact_info", list: "harmony_deck_compact_list" };

export const cbarMixin = {
  _cbOpen(kind, hub) {
    this._cbMem = this._cbMem || {};
    if (!this._cbMem[kind]) this._cbMem[kind] = parseOpen(lsGet(KEYS[kind]));
    return !!this._cbMem[kind][hub];
  },

  // One fold for the whole head: status line and tile list open or close together.
  _cbToggleAll(hub) {
    const on = !(this._cbOpen("info", hub) || this._cbOpen("list", hub));
    this._cbSet("info", hub, on);
    this._cbSet("list", hub, on);
  },

  _cbSet(kind, hub, on) {
    this._cbOpen(kind, hub);
    this._cbMem[kind] = withOpen(this._cbMem[kind], hub, on);
    lsSet(KEYS[kind], JSON.stringify(this._cbMem[kind]));
  },

  // Severity of the dot on the arrow: the hints of the gear, a Fire TV that cannot be reached, activities locked by links or by the security lock.
  _cbSev(h, t) {
    const sevs = this._hintsOf(h, t).map((x) => x.sev);
    const f = this._fireInfo(h.id);
    if (f && f.mode === "unknown") sevs.push("o");
    const lk = this._locks(h);
    if (lk.acts.size || lk.keys.size || this._secLocked(h.id).size) sevs.push("b");
    return worstSev(sevs);
  },

  // The whole section of a hub while the bar is on and something runs. `c` carries what _hubHtml already worked out.
  _cbarSection(h, t, c) {
    const { cur, busy, helpAct, helpBtn, infoBtn, bar, viewBtn, mode, index } = c;
    const infoOpen = this._cbOpen("info", h.id), listOpen = this._cbOpen("list", h.id), anyOpen = infoOpen || listOpen;
    const { name, sub, icon } = this._headText(h, t, c);
    const sev = this._cbSev(h, t);
    const arrow = `<button class="ib cinfo ${sev ? `sev-${sev}` : ""} ${anyOpen ? "sel" : ""}" data-cbtoggle="all" data-hub="${esc(h.id)}" title="${esc(t.cbarInfo)}" aria-label="${esc(t.cbarInfo)}" aria-expanded="${anyOpen}"><ha-icon icon="${anyOpen ? "mdi:chevron-up" : "mdi:chevron-down"}"></ha-icon>${sev ? '<i class="cdot"></i>' : ""}</button>`;
    const main = `<button class="cmain ${anyOpen ? "sel" : ""}" data-cbtoggle="all" data-hub="${esc(h.id)}" title="${esc(name)}" aria-expanded="${anyOpen}">${this._headLabel(name, sub, icon)}</button>`;
    const row = this._headRow(h, t, helpAct, `${this._stoneOnly || ""}${main}`, `${listOpen ? viewBtn : ""}${arrow}${this._offBtn(h, t)}${helpBtn}${infoBtn}`);
    const list = listOpen ? `${mode === "devices" ? this._devicesView(h, cur, t, "list") : this._activitiesView(h, cur, busy, t, index, "grid")}` : "";
    const below = mode === "devices" ? this._devicesView(h, cur, t, "below") : this._activitiesView(h, cur, busy, t, index, "below");
    return `<section class="cbs"><div class="hdr">${row}${infoOpen && bar ? bar : ""}</div>${list}<div class="fitbox">${this._seqPanel(h, t)}${below}${this._actionsBlock(h, cur, t)}</div></section>`;
  },

  // What the line of the head says: activity (or the Fire TV) and below it a short state.
  _headText(h, t, c) {
    const f = this._fireInfo(h.id);
    const act = c.busy ? h.starting : c.cur || c.helpAct;
    const name = act || f?.name || "";
    const nDev = act ? this._setupOf(h, act).length : 0;
    const sub = c.pend ? t.switchingOff : c.busy ? t.cbarStarting : c.fireOnly && f?.appInfo?.name ? f.appInfo.name : nDev ? fmtText(nDev === 1 ? t.cbarDevice : t.cbarDevices, [nDev]) : "";
    return { name, sub, icon: this._actIcon(h.id, name) };
  },

  _headLabel(name, sub, icon) { return `<ha-icon icon="${esc(icon)}"></ha-icon><span class="ctx"><b>${esc(name)}</b>${sub ? `<small>${esc(sub)}</small>` : ""}</span>`; },

  // With a running timer the hourglass takes the place of the power symbol (same size, no minutes here).
  _offBtn(h, t) {
    const timer = !!this._offAt(h.id);
    return `<button class="ib offb holdoff ${timer ? "trn" : ""}" data-hold="act" ${this._winKeep(h.id)} data-hub="${esc(h.id)}" data-hinttext="${esc(t.holdHint)}" title="${esc(this._offTip(h.id, t, t.offAct))}">${RING_IB}<ha-icon icon="${timer ? "mdi:timer-sand" : "mdi:power"}"></ha-icon></button>`;
  },

  // The one line of the compact bar and of the folded head.
  _headRow(h, t, helpAct, left, tools, cls = "") {
    return `<div class="cbarwrap">${this._winHtml(h, t, helpAct)}${this._noticeHtml(t)}<div class="cbar ${cls}">${left}<div class="bbtns">${this._lockMark(h.id, t)}${this._profChip(t)}${tools}${this._fsBtn(t)}</div></div></div>`;
  },

  // Folded head: the same line; the arrow, the name and the free area unfold the head. `room`: name of the only room (no room switch then).
  _foldedRow(h, t, c) {
    const runs = c.cur || c.busy || c.fireOnly;
    const more = c.parts.slice(1).map((x) => x.text).join(" · ");
    const txt = runs ? this._headText(h, t, c) : { name: c.parts[0]?.text || t.allOff, sub: "", icon: "mdi:power-standby" };
    const sub = [c.room, c.pend || c.busy || !more ? txt.sub : more].filter(Boolean).join(" · ");
    const tip = esc(t.expandHeader);
    const main = `<button class="cmain" data-hdr="${esc(h.id)}" title="${tip}" aria-expanded="false">${this._headLabel(txt.name, sub, txt.icon)}</button>`;
    const arrow = `<button class="ib" data-hdr="${esc(h.id)}" title="${tip}" aria-label="${tip}" aria-expanded="false"><ha-icon icon="mdi:chevron-down"></ha-icon></button>`;
    // In the device view every open device has its own off key, so the all-off key is not repeated here.
    return this._headRow(h, t, c.helpAct, `${this._roomTabs || ""}${this._stoneOnly || ""}${main}`, `${arrow}${c.mode === "devices" ? "" : this._offBtn(h, t)}${c.helpBtn}${c.infoBtn}`, "fold");
  },

  _bindCbar(root) {
    root.querySelectorAll("[data-cbtoggle]").forEach((b) => b.addEventListener("click", () => {
      this._cbToggleAll(b.dataset.hub);
      this._rerender();
    }));
    // A tap on the free area of the row (not on one of its buttons) folds the activity list open / closed.
    root.querySelectorAll(".cbar").forEach((bar) => bar.addEventListener("click", (e) => {
      if (e.target.closest("button, a, input, select, .lockmark")) return;
      if (bar.classList.contains("fold")) { bar.querySelector("[data-hdr]")?.click(); return; }
      const hub = bar.querySelector("[data-cbtoggle]")?.dataset.hub;
      if (!hub) return;
      this._cbToggleAll(hub);
      this._rerender();
    }));
    root.querySelectorAll("[data-fs]").forEach((b) => b.addEventListener("click", () => { this._fsToggle(); if (b.closest(".win")) this._winClose(); }));
  },

  // Fullscreen of the card: only where the browser can do it (not on the iPhone).
  _fsOk() {
    try { return !!document.fullscreenEnabled && typeof this.requestFullscreen === "function"; } catch (e) { return false; }
  },
  _fsActive() {
    try { return (this.getRootNode?.().fullscreenElement || document.fullscreenElement) === this; } catch (e) { return false; }
  },
  _fsBtn(t) {
    if (!this._fsOk()) return "";
    const on = this._fsActive();
    const tip = on ? t.fsExit : t.fsEnter;
    return `<button class="ib cfs ${on ? "sel" : ""}" data-fs title="${esc(tip)}" aria-label="${esc(tip)}"><ha-icon icon="${on ? "mdi:fullscreen-exit" : "mdi:fullscreen"}"></ha-icon></button>`;
  },
  _fsToggle() {
    try {
      if (this._fsActive()) document.exitFullscreen?.();
      else Promise.resolve(this.requestFullscreen()).catch(() => { /* refused by the browser */ });
    } catch (e) { /* not possible here */ }
  },
  // After fullscreenchange: the symbol follows without drawing the card again.
  _fsSync() {
    const on = this._fsActive(), t = this._t();
    this.shadowRoot?.querySelectorAll("[data-fs]").forEach((b) => {
      b.classList.toggle("sel", on);
      b.title = on ? t.fsExit : t.fsEnter;
      const lab = b.querySelector(".fslab"); if (lab) lab.textContent = on ? t.fsExit : t.fsEnter;
      b.querySelector("ha-icon")?.setAttribute("icon", on ? "mdi:fullscreen-exit" : "mdi:fullscreen");
    });
  },
};

// Room switch of the card: wide = tabs with names; narrow container or compact mode = one icon stone that opens a small menu.
import { hubIcon, hubStones } from "../shared/hubs.js";
import { roomMenuHtml, stoneHtml, stoneIco } from "../shared/roomswitch.js";

export const hubMenuMixin = {
  // Compact mode (config `compact` or the compact status bar of this browser): the stone is used at every width.
  _stoneAlways() { return !!this._config.compact || this._compactOn(); },

  _stones() {
    const vis = this._visHubs || [];
    return hubStones(vis.map((h) => ({ id: h.id, name: h.name, icon: hubIcon({ icon: h.areaIcon }, h.name) })));
  },

  _stoneIco(h, t, st) {
    return stoneIco({ ...st, extra: this._fireDot(h.id, t) });
  },

  // The stone of the room shown (full name as title; with the name next to it when there is room, i.e. not inside the compact row).
  _hubStoneHtml(t, withName) {
    const h = (this._visHubs || []).find((x) => x.id === this._hubSel);
    if (!h) return "";
    const live = h.current && h.current !== "PowerOff";
    return stoneHtml({ name: h.name, live, ico: this._stoneIco(h, t, this._stones()[h.id]) }, { label: t.rooms, open: this._hubMenuOpen, withName });
  },

  // Small vertical menu under the stone: icon, full name and the running activity, one row per room.
  _hubMenuHtml(t) {
    const stones = this._stones();
    return roomMenuHtml((this._visHubs || []).map((h) => {
      const cur = h.starting || (h.current && h.current !== "PowerOff" ? h.current : "");
      return { id: h.id, name: h.name, on: h.id === this._hubSel, live: !!cur, sub: cur, ico: this._stoneIco(h, t, stones[h.id]) };
    }));
  },

  // Switch to another room; with another skin there the card fades out and in.
  _hubGo(id) {
    const root = this.shadowRoot;
    const go = (fade) => { this._hubSel = id; if (this._edit) { this._sitem = null; this._ngEdit = null; this._ngErr = ""; } try { localStorage.setItem("harmony_deck_last_hub", this._hubSel); } catch (e) { /* no storage */ } this._fadeIn = !!fade; this._rerender(); this._fadeIn = false; };
    const card = root.querySelector("ha-card");
    const reduce = typeof window.matchMedia === "function" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (card && !reduce && id !== this._hubSel && this._skinFor(id) !== this._skin()) { card.style.transition = "opacity .15s ease"; card.style.opacity = "0"; setTimeout(() => go(true), 150); } else go();
  },

  _bindHubMenu(root) {
    root.querySelectorAll("[data-hubtab]").forEach((b) => b.addEventListener("click", () => this._hubGo(b.dataset.hubtab)));
    root.querySelectorAll("[data-hubmenu]").forEach((b) => b.addEventListener("click", () => {
      const open = !this._hubMenuOpen;
      this._winSet(this._hubSel, null);
      this._hubMenuOpen = open;
      this._rerender();
    }));
    root.querySelectorAll("[data-hubpick]").forEach((b) => b.addEventListener("click", () => { this._winSet(this._hubSel, null); this._hubGo(b.dataset.hubpick); }));
  },
};

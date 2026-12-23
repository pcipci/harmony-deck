// Room switch of the card: wide = tabs with names; narrow container or compact mode = one icon stone that opens a small menu.
import { esc } from "../shared/util.js";
import { hubIcon, hubStones } from "../shared/hubs.js";

export const hubMenuMixin = {
  // Compact mode (config `compact` or the compact status bar of this browser): the stone is used at every width.
  _stoneAlways() { return !!this._config.compact || this._compactOn(); },

  _stones() {
    const vis = this._visHubs || [];
    return hubStones(vis.map((h) => ({ id: h.id, name: h.name, icon: hubIcon({ icon: h.areaIcon }, h.name) })));
  },

  _stoneIco(h, t, st) {
    return `<span class="ico"><ha-icon icon="${esc(st.icon)}"></ha-icon>${this._fireDot(h.id, t)}${st.tag ? `<i class="stag">${esc(st.tag)}</i>` : ""}</span>`;
  },

  // The stone of the room shown (full name as title; with the name next to it when there is room, i.e. not inside the compact row).
  _hubStoneHtml(t, withName) {
    const h = (this._visHubs || []).find((x) => x.id === this._hubSel);
    if (!h) return "";
    const live = h.current && h.current !== "PowerOff";
    return `<div class="hubtabs stonebox"><button type="button" class="sel ${live ? "live" : ""}" data-hubmenu title="${esc(h.name)}" aria-label="${esc(`${t.rooms}: ${h.name}`)}" aria-haspopup="menu" aria-expanded="${!!this._hubMenuOpen}">${this._stoneIco(h, t, this._stones()[h.id])}${withName ? `<span class="rn stname">${esc(h.name)}</span>` : ""}</button></div>`;
  },

  // Small vertical menu under the stone: icon, full name and the running activity, one row per room.
  _hubMenuHtml(t) {
    const stones = this._stones();
    const rows = (this._visHubs || []).map((h) => {
      const cur = h.starting || (h.current && h.current !== "PowerOff" ? h.current : "");
      return `<button type="button" class="mentry hubpick ${h.id === this._hubSel ? "on" : ""} ${cur ? "live" : ""}" data-hubpick="${esc(h.id)}" title="${esc(h.name)}">${this._stoneIco(h, t, stones[h.id])}<span class="hpn"><b>${esc(h.name)}</b>${cur ? `<small>${esc(cur)}</small>` : ""}</span></button>`;
    }).join("");
    return `<div class="hmenu win hubmenu" data-kind="hubs" role="menu"><div class="wbody">${rows}</div></div>`;
  },

  // Switch to another room; with another skin there the card fades out and in.
  _hubGo(id) {
    const root = this.shadowRoot;
    const go = (fade) => { this._hubSel = id; try { localStorage.setItem("harmony_deck_last_hub", this._hubSel); } catch (e) { /* no storage */ } this._fadeIn = !!fade; this._rerender(); this._fadeIn = false; };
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

// Switch-off timer on the off key of a room (0.43): hold = off at once, tap = choose after how many minutes, or extend / end the
// running timer. The integration runs it (sensor "Switches off at"), so it also works without an open card.
import { TIMER_MINUTES, bindTimeBlock, endTime, leftHtml, clockTime, tickLeft, timeBlock } from "../shared/countdown.js";
import { esc, showHint } from "../shared/util.js";
import { winIntoView } from "../shared/win.js";
import { fmtText } from "../shared/i18n.js";

const GUARD_MS = 500;           // keys of a window that just opened: a double tap must not start a timer
const NOTE_MS = 120000;         // the note comes this long before the end

export const offTimerMixin = {
  _offEntity(hubId) { return this._info?.lock?.[hubId]?.entities?.switch_off_at || null; },

  // End of the running timer (ms) or null.
  _offAt(hubId) {
    const id = this._offEntity(hubId);
    return id ? endTime(this._hass?.states?.[id]?.state) : null;
  },

  _roomOn(hubId) {
    const h = this._hubs().find((x) => x.id === hubId);
    const f = this._fireInfo(hubId);
    return !!h && ((!!h.current && h.current !== "PowerOff") || !!h.starting && h.starting !== "PowerOff" || f?.mode === "on" || f?.mode === "playing");
  },

  _offTip(hubId, t, plain) {
    const end = this._offAt(hubId);
    return end ? fmtText(t.timerRuns, [clockTime(end, t.sec?.days)]) : plain;
  },

  // Content of the big off tile: with a timer the minutes stand below the symbol.
  _offTileHtml(hubId, t) {
    const end = this._offAt(hubId);
    return `<ha-icon icon="mdi:power"></ha-icon>${end ? leftHtml("span", end, t.timerIn, "offin") : ""}`;
  },

  // While the timer window is open its off key stays usable (tap = close, hold = off); every other tap beside the window only closes it.
  _winKeep(hubId) { return this._winKind(hubId) === "timer" ? "data-winkeep" : ""; },

  // Tap on an off key.
  _offTap(b) {
    const hub = b.dataset.hub;
    if (b.dataset.hold === "fire" || !this._offEntity(hub) || !(this._offAt(hub) || this._roomOn(hub))) { showHint(b); return; }
    if (this._winKind(hub) === "timer" && Date.now() - (this._timerAt || 0) < GUARD_MS) return;
    this._buzz();
    this._winToggle(hub, "timer");
    this._timerAt = Date.now();
    this._rerender();
  },

  _timerTitle(hubId, t) { return this._offAt(hubId) ? t.timerOffIn : t.timerSwitchIn; },

  _timerBody(hubId, t) {
    return `${timeBlock(t, { name: "off", minutes: TIMER_MINUTES, end: this._offAt(hubId), stop: { label: t.timerStop, icon: "mdi:timer-off-outline" } })}<p class="wsub">${esc(t.timerHold)}</p>`;
  },

  // Shortly before the end: a floating note with "+30 min" (a tap on it takes it away).
  _timerNoteHtml(t) {
    const hub = this._hubSel, end = this._offAt(hub);
    if (!end || this._edit || this._winKind(hub) || this._timerSeen === end || end - Date.now() > NOTE_MS) return "";
    const h = this._hubs().find((x) => x.id === hub);
    const act = h?.current && h.current !== "PowerOff" ? h.current : t.fireLabel;
    return `<div class="hubwarn float tnote" role="status" data-timernote="${end}"><ha-icon icon="mdi:timer-sand"></ha-icon>${leftHtml("span", end, fmtText(t.timerNote, [act, "{0}"]))}<button type="button" class="pbtn" data-zt="off:more" data-min="30"><ha-icon icon="mdi:plus"></ha-icon><span>${esc(fmtText(t.minShort, [30]))}</span></button></div>`;
  },

  async _timerDo(hub, act, minutes) {
    const ok = act === "stop" ? await this._call("harmony_deck", "cancel_off_timer", { hub })
      : await this._call("harmony_deck", "start_off_timer", { hub, minutes, extend: act === "more" });
    if (!ok) this._notice("timerFail");
  },

  _bindOffTimer(root) {
    bindTimeBlock(root, (_name, act, minutes, b) => {
      const inWin = !!b.closest(".win");
      if (inWin && Date.now() - (this._timerAt || 0) < GUARD_MS) return;
      this._buzz(25);
      this._timerDo(this._hubSel, act, minutes);
      // Chosen or ended: the off key shows it, the window goes. Extending keeps it open.
      if (inWin && act !== "more") this._winClose();
    });
    root.querySelectorAll("[data-timernote]").forEach((n) => n.addEventListener("click", () => { this._timerSeen = Number(n.dataset.timernote); this._redraw(true); }));
    if (this._winKind(this._hubSel) === "timer") winIntoView(root);
    this._offTick();
  },

  // Once a minute: only the numbers change. The note is the one thing that needs a draw.
  _offTick() {
    clearTimeout(this._offT);
    const end = this._offAt(this._hubSel);
    if (!end) return;
    const { next, changed } = tickLeft(this.shadowRoot);
    if (changed) this._segNames(this.shadowRoot);
    const note = end - NOTE_MS - Date.now();
    const wait = Math.min(...[next, note > 0 ? note + 30 : null, 60000].filter((x) => x));
    this._offT = setTimeout(() => {
      if (!this.isConnected) return;
      if (note > 0 && note + 30 <= wait) { this._redraw(true); return; }
      this._offTick();
    }, wait);
    this._offT.unref?.();
  },
};

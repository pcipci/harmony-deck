/*
 * Harmony Deck card.
 *
 * A remote control for Logitech Harmony hubs: every activity as a button,
 * a round D-pad, volume / channel rockers, transport keys and per-device
 * keys. Hubs, activities and keys are discovered, nothing has to be listed.
 *
 *   type: custom:harmony-deck-card
 *   entity: remote.living_room   # optional: one hub (default: all hubs)
 *   skin: homebase               # homebase | remote | light
 *   compact: false               # activities, status, off and volume only
 *   columns: 3                   # activity buttons per row
 *   title: ''                    # optional, default hub name
 *   language: de                 # optional
 *   hide: [TV]                   # optional, normally set in the editor (pencil)
 *   skin_vars:                   # optional CSS variable overrides
 *     --hr-accent: "#e91e63"
 *
 * Where each key goes is read from the hub by the integration
 * (websocket harmony_deck/info). Without it the card still works with
 * `keys:` in the card config:
 *   keys:
 *     remote.living_room:
 *       default: { volume: Amplifier, nav: Player }
 *       TV: { volume: Amplifier, nav: Receiver, channel: Receiver }
 */
import { actionEditorMixin } from "./action-editor.js";
import { actionsMixin } from "./actions.js";
import { activitiesMixin } from "./activities.js";
import { bindMixin } from "./bind.js";
import { cbarMixin } from "./cbar.js";
import { callMixin } from "./call.js";
import { dataMixin } from "./data.js";
import { deviceStateMixin } from "./device-state.js";
import { devicesMixin } from "./devices.js";
import { directEditorMixin } from "./direct-editor.js";
import { favoritesMixin } from "./favorites.js";
import { fireEditorMixin } from "./fire-editor.js";
import { fireMixin } from "./fire.js";
import { fitMixin } from "./fit.js";
import { helpMixin } from "./help.js";
import { hubMenuMixin } from "./hubmenu.js";
import { infoMixin } from "./info.js";
import { keyEditMixin } from "./keyedit.js";
import { keyboardMixin } from "./keyboard.js";
import { attachWin } from "../shared/win.js";
import { loadText } from "../shared/i18n.js";
import { lockMarkMixin } from "./lock-mark.js";
import { mediaBarEditorMixin } from "./mediabar-editor.js";
import { mediaBarMixin } from "./mediabar.js";
import { mismatchMixin } from "./mismatch.js";
import { optionsMixin } from "./options.js";
import { panelMixin } from "./panel.js";
import { physicalKeyboardMixin } from "./physical-keyboard.js";
import { profilesMixin } from "./profiles.js";
import { renderMixin } from "./render.js";
import { routingEditorMixin } from "./routing-editor.js";
import { setupEditorMixin } from "./setup-editor.js";
import { sourcesInfoMixin } from "./sources-info.js";
import { ngConnMixin } from "./ng-conn.js";
import { sequencePanelMixin } from "./sequence-panel.js";
import { settingsEditorMixin } from "./settings-editor.js";
import { skinDecorMixin } from "./skin-decor.js";
import { storeMixin } from "./store.js";
import { styleMixin } from "./style.js";
import { viewStateMixin } from "./viewstate.js";
import { volSliderMixin } from "./volslider.js";

export class HarmonyDeckCard extends HTMLElement {
  // Edit modes: "settings" (forms in tabs, independent of the Activities/Devices switch) or "favs" (stars on the keys of the devices).
  get _edit() { return !!this._editMode; }

  set _edit(on) { this._editMode = on ? (this._editMode || "settings") : null; }

  setConfig(config) {
    this._config = { columns: 3, compact: false, ...config };
    if (!this.shadowRoot) this._watchTyping(this.attachShadow({ mode: "open" }));
    this._key = "";
    this._edit = false;
    this._info = this._info || null;
  }

  set hass(hass) {
    const first = !this._hass;
    this._hass = hass;
    if (first) this._loadInfo();
    const lang = this._lang();
    if (this._textLang !== lang) {
      this._textLang = lang;
      this._text = null;
      loadText(lang).then((txt) => { if (this._textLang === lang) { this._text = txt; this._rerender(); } });
    }
    if (!this._text) return;
    const hubs = this._hubs();
    this._mmWatch(hubs);
    this._slWatch(hubs);
    const key = JSON.stringify([this._mm, this._sl, hubs.map((h) => [h.id, h.name, h.state, h.current, h.starting, h.list]), this._info, this._editMode, this._modeState, this._device, this._hubSel, this._menuOpen, this._hubMenuOpen, this._hintSeen, this._actPanel, this._actPanelOff, hubs.map((h) => this._watched(h)), this._mediaSig(hubs), hubs.map((h) => { const f = this._fireInfo(h.id); return f && [f.mode, f.app]; }),
      hubs.map((h) => [this._lockInfo(h.id), [...this._secLocked(h.id)], this._actionList(h.id).flatMap((a) => a.steps.filter((s) => s.type === "ha").map((s) => this._hass.states?.[s.entity]?.state)), (({ state, step, error, action }) => [state, step, error, action])(this._seqState(h.id))])]);
    // While a running action is held to stop it, a new step must not redraw the button under the finger.
    this._eyeUpdate(hubs);
    if (key === this._key || this._holdingAct || this._holdingTile || this._volDrag || this._mDrag || this._holdDraw()) return;
    this._key = key;
    // Every redraw keeps the scroll position (a state change must not throw the page back to the top); jumps to the remote are asked for explicitly.
    const keep = this._scrollRemote ? null : this._scrollState();
    this._render(hubs);
    if (keep) { keep(); requestAnimationFrame(keep); }
    this._viewSave();
  }

  connectedCallback() {
    this._onKey = this._onKey || ((e) => this._keydown(e));
    document.addEventListener("keydown", this._onKey, true);
    // Remember the view when the page is left or hidden (app switch) and, calmly, while scrolling.
    this._onViewLeave = this._onViewLeave || (() => this._viewSave());
    this._onViewScroll = this._onViewScroll || (() => { clearTimeout(this._viewScrollT); this._viewScrollT = setTimeout(() => this._viewSave(), 600); });
    document.addEventListener("visibilitychange", this._onViewLeave);
    window.addEventListener("pagehide", this._onViewLeave);
    window.addEventListener("scroll", this._onViewScroll, { capture: true, passive: true });
    // A held key stops on every release anywhere on the page, also when its button was redrawn meanwhile.
    // Same for a tile held to switch the activity (activities.js): a release or cancel anywhere ends it.
    this._onHoldEnd = this._onHoldEnd || (() => { this._pressed = false; this._keyHold?.(); this._holdingTile?.(); });
    ["pointerup", "pointercancel", "blur"].forEach((ev) => window.addEventListener(ev, this._onHoldEnd, true));
    document.addEventListener("visibilitychange", this._onHoldEnd);
    this._fitListen(true);
    this._onShow = this._onShow || (() => { if (!document.hidden) this._loadStale(); });
    document.addEventListener("visibilitychange", this._onShow);
    this._loadStale(true);      // was taken off the page: changes made meanwhile were not heard
    // One backdrop for every window (gear, help, profile, rooms): tap outside or Esc closes, unsaved input keeps it open.
    this._winOff?.();
    this._winOff = attachWin(this, { open: () => this._winAny(), dirty: () => this._winDirty(), close: () => this._winClose(), shake: () => this._winShake() });
  }

  disconnectedCallback() {
    document.removeEventListener("keydown", this._onKey, true);
    this._viewSave();
    document.removeEventListener("visibilitychange", this._onViewLeave);
    window.removeEventListener("pagehide", this._onViewLeave);
    window.removeEventListener("scroll", this._onViewScroll, { capture: true });
    this._ro?.disconnect();
    clearInterval(this._mTimer); this._mTimer = null;
    this._keyHold?.();
    this._holdingTile?.();
    ["pointerup", "pointercancel", "blur"].forEach((ev) => window.removeEventListener(ev, this._onHoldEnd, true));
    document.removeEventListener("visibilitychange", this._onHoldEnd);
    this._fitListen(false);
    document.removeEventListener("visibilitychange", this._onShow);
    clearTimeout(this._loadT); clearTimeout(this._lateT);
    this._unlisten();
    this._winOff?.(); this._winOff = null;
    if (this._stickFn) window.removeEventListener("scroll", this._stickFn, true);
  }

  getCardSize() { return this._config?.compact ? 4 : 10; }

  static getStubConfig() { return {}; }
}

// The functions of the card live in one module per area; here they are attached to the class.
for (const part of [dataMixin, storeMixin, optionsMixin, renderMixin, physicalKeyboardMixin, activitiesMixin, devicesMixin, keyboardMixin, lockMarkMixin, panelMixin, fireMixin, helpMixin, hubMenuMixin, favoritesMixin, actionsMixin, actionEditorMixin, sequencePanelMixin, directEditorMixin, mismatchMixin, viewStateMixin, volSliderMixin, mediaBarMixin, mediaBarEditorMixin, keyEditMixin, deviceStateMixin, callMixin, skinDecorMixin, infoMixin, profilesMixin, settingsEditorMixin, routingEditorMixin, setupEditorMixin, sourcesInfoMixin, ngConnMixin, fireEditorMixin, fitMixin, cbarMixin, bindMixin, styleMixin]) {
  Object.defineProperties(HarmonyDeckCard.prototype, Object.getOwnPropertyDescriptors(part));
}

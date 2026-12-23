// Settings and hub data of the integration: load (with new tries), save only what changed, follow changes made on other
// devices, and one calm note when something could not be saved. Also holds redraws back while someone types.

const RETRY_SECS = [2, 5, 10, 30, 60];
const NOTE_MS = 10000;
const FRESH_MS = 60000;         // coming back to the page: older data is read again
const TYPING_MS = 180000;       // a forgotten text field holds redraws no longer than this
const TEXT_TYPES = ["text", "password", "search", "url", "number", "tel", "email"];

const clone = (x) => JSON.parse(JSON.stringify(x ?? {}));
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);

export const storeMixin = {
  // Did the integration answer? Without its answer nothing is saved and the settings do not open.
  _infoReady() { return !!this._info && !this._infoFail; },

  // Hub knowledge: per hub {name, activities: {A: {volume, nav, channel, transport}}, devices: {D: [commands]}} and the settings of the
  // active profile. soft: nobody asked for it (retry, change elsewhere); such a redraw waits while someone types.
  async _loadInfo({ soft = false, move = true } = {}) {
    const turn = this._loadTurn = (this._loadTurn || 0) + 1;
    const saves = this._saveSeq || 0;
    clearTimeout(this._loadT);
    let info = null;
    try {
      const req = this._profileReq();
      info = await this._hass.callWS({ type: "harmony_deck/info", ...(req ? { profile: req } : {}) });
    } catch (e) { info = null; }
    if (turn !== this._loadTurn) return;        // a newer request is on its way
    if (!info) {
      // Keep what is known; the very first answer missing means: nothing known, nothing may be saved.
      if (!this._info) { this._info = { hubs: {}, settings: {} }; this._infoFail = true; }
      this._loadLater();
    } else {
      // Saved meanwhile: the answer may be older than the change.
      if ((this._saveSeq || 0) !== saves && this._infoReady() && info.profile?.active === this._prof().active) info = { ...info, settings: this._settings(), rev: this._info.rev };
      this._infoFail = false; this._loadTry = 0; this._infoAt = Date.now();
      this._syncSnap(info.settings, info.profile?.active);
      this._info = info;
      this._takePackages(info.packages);
      this._listen();
    }
    this._key = soft ? "soft" : "";
    this.hass = this._hass;
    if (info && move) this._platzMove();
  },

  _loadLater() {
    if (!this.isConnected) return;              // connectedCallback tries again
    const secs = RETRY_SECS[Math.min(this._loadTry || 0, RETRY_SECS.length - 1)];
    this._loadTry = (this._loadTry || 0) + 1;
    this._loadT = setTimeout(() => this._loadInfo({ soft: true }), secs * 1000);
  },

  // The page is shown (again): what changed meanwhile?
  _loadStale(force = false) {
    if (!this._hass || !this._info) return;     // the first request is still running
    if (this._infoFail || (!this._edit && (force || Date.now() - (this._infoAt || 0) > FRESH_MS))) this._loadInfo({ soft: true });
  },

  // --- changes made elsewhere (another device, another card, new data of a hub)
  _listen() {
    const conn = this._hass?.connection;
    if (this._sub || !this.isConnected || !conn?.subscribeMessage) return;
    const sub = this._sub = conn.subscribeMessage((m) => this._changedMsg(m), { type: "harmony_deck/subscribe" })
      .catch(() => { if (this._sub === sub) this._sub = null; return null; });
    // Connection back (Home Assistant restarted): subscribe and read again.
    this._readyConn?.removeEventListener?.("ready", this._onReady);
    this._onReady = () => { this._unlisten(); this._loadInfo({ soft: true }); };
    this._readyConn = conn;
    conn.addEventListener?.("ready", this._onReady);
  },

  _unlisten() {
    this._readyConn?.removeEventListener?.("ready", this._onReady);
    this._readyConn = null;
    clearTimeout(this._changedT);
    this._sub?.then((off) => off?.()).catch(() => { /* connection gone */ });
    this._sub = null;
  },

  _changedMsg(m) {
    this._changedHubs = this._changedHubs || m?.what !== "settings";
    this._changedRev = m?.rev;
    clearTimeout(this._changedT);
    // A moment later: then the answer to our own save is in and its change is known already.
    this._changedT = setTimeout(() => {
      const hubs = this._changedHubs;
      this._changedHubs = false;
      if (hubs || this._changedRev !== this._info?.rev) this._loadInfo({ soft: true });
    }, 400);
  },

  // --- saving
  // Sends only the changed keys (remove: keys that go back to their default); the integration keeps all others.
  // Returns whether they were stored; if not, the old values are back and a note says so (quiet: without the note).
  async _saveSettings(patch, { remove = [], quiet = false } = {}) {
    if (!this._infoReady()) {
      if (!quiet) this._notice("saveWait");
      this._loadInfo({ soft: true });
      return false;
    }
    const gone = [...remove, ...Object.keys(patch).filter((k) => patch[k] === undefined)];
    const set = Object.fromEntries(Object.entries(patch).filter(([, v]) => v !== undefined));
    const keys = [...Object.keys(set), ...gone];
    const before = this._settings();
    const profile = this._prof().active;
    const seq = this._saveSeq = (this._saveSeq || 0) + 1;
    const settings = { ...before, ...set };
    gone.forEach((k) => delete settings[k]);
    if (this._snap) this._touched = new Set([...(this._touched || []), ...keys]);
    this._info = { ...this._info, settings };
    let res = null, err = null;
    try { res = await this._hass.callWS({ type: "harmony_deck/save_settings", settings: set, ...(gone.length ? { remove: gone } : {}), profile }); } catch (e) { err = e || {}; }
    if (err) {
      const now = { ...this._settings() };
      keys.forEach((k) => { if (now[k] !== settings[k]) return; if (k in before) now[k] = before[k]; else delete now[k]; });
      this._info = { ...this._info, settings: now };
      if (!quiet) this._notice(err.code === "unauthorized" ? "saveAdmin" : err.code === "unknown_profile" ? "saveProfile" : "saveFail");
      this._loadInfo({ soft: true, move: false });
    } else if (res?.settings && seq === this._saveSeq && this._prof().active === profile) {
      this._syncSnap(res.settings, profile);    // may hold changes of another device too
      this._info = { ...this._info, settings: res.settings, rev: res.rev };
    }
    // Other Harmony Deck cards on the page (security card) pick the new look up at once.
    try { window.dispatchEvent(new CustomEvent("harmony-deck-settings")); } catch (e) { /* no window */ }
    this._key = "";
    this.hass = this._hass;
    return !err;
  },

  // --- "Verwerfen": the settings from when the edit mode was opened, and the keys changed since then in this card
  _snapStart() { this._snap = clone(this._settings()); this._snapProf = this._prof().active; this._touched = null; },
  _snapEnd() { this._snap = null; this._touched = null; },

  // New settings came in: keys not changed here follow, so they never count as a change and are never discarded.
  _syncSnap(settings, profile) {
    if (!this._snap) return;
    const next = clone(settings);
    if (!profile || profile === this._snapProf) (this._touched || []).forEach((k) => { if (k in this._snap) next[k] = this._snap[k]; else delete next[k]; });
    else { this._snapProf = profile; this._touched = null; }
    this._snap = next;
  },

  // Back to the snapshot, only the keys changed here. Returns the keys that were put back.
  async _discard() {
    if (this._snapProf !== this._prof().active) { this._snapEnd(); return []; }
    const snap = this._snap || {}, now = this._settings();
    const keys = [...(this._touched || [])].filter((k) => !same(snap[k], now[k]));
    this._snapEnd();
    if (keys.length) await this._saveSettings(Object.fromEntries(keys.filter((k) => k in snap).map((k) => [k, snap[k]])), { remove: keys.filter((k) => !(k in snap)) });
    return keys;
  },

  // --- one calm note above the remote or the settings page (text key of translations/*.json); it goes by itself
  _notice(key) {
    this._note = key;
    clearTimeout(this._noteT);
    this._noteT = setTimeout(() => { this._note = null; this._redrawSoft(); }, NOTE_MS);
    this._noteT.unref?.();
    this._redrawSoft();
  },

  _noticeHtml(t) { return this._note && t[this._note] ? `<div class="hubwarn" role="status"><ha-icon icon="mdi:information-outline"></ha-icon><span>${t[this._note]}</span></div>` : ""; },

  // --- typing: a redraw replaces the whole markup and would empty the field under the fingers
  _redrawSoft() { this._key = "soft"; this.hass = this._hass; },

  _typing() {
    const el = this.shadowRoot?.activeElement;
    if (!el || Date.now() - (this._typedAt || 0) > TYPING_MS) return false;
    return el.tagName === "TEXTAREA" || (el.tagName === "INPUT" && TEXT_TYPES.includes(el.type));
  },

  // True: this redraw has to wait (it is made up for when the field is left).
  _holdDraw() {
    if (!this._key || !(this._typing() || this._pressed)) return false;
    this._lateDraw = true;
    this._drawLater();
    return true;
  },

  _drawLater() {
    clearTimeout(this._lateT);
    this._lateT = setTimeout(() => {
      if (!this._lateDraw) return;
      if (this._typing() || this._pressed) { this._drawLater(); return; }
      this._lateDraw = false;
      this._redrawSoft();
    }, 300);
  },

  _watchTyping(root) {
    const typed = () => { this._typedAt = Date.now(); };
    root.addEventListener("focusin", typed);
    root.addEventListener("input", typed);
    // Leaving a text field for a button (Send, Save): the button must survive until its click.
    root.addEventListener("pointerdown", () => { if (this._typing()) this._pressed = true; }, true);
    root.addEventListener("focusout", () => { if (this._lateDraw) this._drawLater(); });
  },
};

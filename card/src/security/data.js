// Security card, data: asks the integration for the state of the lock and sends changes to it.
import { FIRE_APPS, assignPackage, findApp } from "../shared/fire.js";
import { fireCfg, fireCfgPatch } from "../shared/firelink.js";
import { hassArea, hubName } from "../shared/hubs.js";

export const securityDataMixin = {
  async _load() {
    if (this._loading) { this._again = true; return; }
    this._loading = true;
    try {
      this._data = await this._hass.callWS({ type: "harmony_deck/lock/get" });
    } catch (e) {
      this._data = { hubs: {}, packages: {}, available: false, admin: false };
    }
    this._loading = false;
    this._watched = this._watchKey();
    this._redraw();
    if (this._again) { this._again = false; this._load(); }
  },

  // Sends one change; the answer is the new state of all hubs.
  async _call(type, args) {
    try {
      this._data = await this._hass.callWS({ type: `harmony_deck/lock/${type}`, ...args });
      this._error = "";
    } catch (e) {
      this._error = e?.message || e?.code || "error";
    }
    this._watched = this._watchKey();
    this._redraw();
  },

  // The switch-off timer of a room (services of the integration, also for people who are no administrators).
  async _offTimer(hub, act, minutes) {
    try {
      if (act === "stop") await this._hass.callService("harmony_deck", "cancel_off_timer", { hub }, undefined, false);
      else await this._hass.callService("harmony_deck", "start_off_timer", { hub, minutes, extend: act === "more" }, undefined, false);
      this._error = "";
    } catch (e) { this._error = this._text.timerFail; }
    this._redraw();
  },

  // "Which app is this?" for an app of the list: the same names as in the main card, stored in the same settings.
  async _assignOpen(hub, pkg) {
    let info = null;
    try { info = await this._hass.callWS({ type: "harmony_deck/info" }); } catch (e) { this._error = e?.message || "error"; this._redraw(); return; }
    const settings = info.settings || {}, cfg = fireCfg(settings, hub);
    if (!cfg) return;
    this._hubMenuOpen = false;
    this._appPick = { hub, pkg, name: "", settings, profile: info.profile?.active, apps: [...FIRE_APPS, ...(cfg.customApps || []).map((a) => ({ ...a, custom: true }))] };
    this._redraw();
  },

  async _assignApp(name) {
    const pick = this._appPick, clean = String(name || "").trim();
    if (!pick || !clean) return;
    this._appPick = null;
    const cfg = { ...fireCfg(pick.settings, pick.hub) };
    assignPackage(cfg, findApp(pick.apps, clean), clean, pick.pkg);
    try {
      await this._hass.callWS({ type: "harmony_deck/save_settings", settings: fireCfgPatch(pick.settings, pick.hub, cfg), ...(pick.profile ? { profile: pick.profile } : {}) });
      this._error = "";
      window.dispatchEvent(new CustomEvent("harmony-deck-settings"));       // the main card and this one read the names again
    } catch (e) { this._error = e?.message || e?.code || "error"; }
    this._redraw();
  },

  async _test(hub) {
    try { this._testRes = { ...(this._testRes || {}), [hub]: await this._hass.callWS({ type: "harmony_deck/lock/test", hub }) }; this._error = ""; } catch (e) { this._error = e?.message || e?.code || "error"; }
    this._redraw();
  },

  // Copies text to the clipboard; the button shows a check mark for a moment.
  async _copy(btn) {
    const t = this._text;
    const text = btn.dataset.copy;
    let ok = false;
    try { await navigator.clipboard.writeText(text); ok = true; } catch (e) {
      try {
        const ta = document.createElement("textarea");
        ta.value = text; ta.style.position = "fixed"; ta.style.opacity = "0";
        document.body.appendChild(ta); ta.select(); ok = document.execCommand("copy"); ta.remove();
      } catch (e2) { ok = false; }
    }
    const icon = btn.querySelector("ha-icon");
    if (icon) { icon.setAttribute("icon", ok ? "mdi:check" : "mdi:alert-circle-outline"); btn.title = ok ? t.sec.dbgCopied : text; setTimeout(() => icon.setAttribute("icon", "mdi:content-copy"), 1500); }
  },

  _set(hub, patch) { return this._call("set", { hub, ...patch }); },

  async _readApps(entity) {
    this._appsMsg = { ...(this._appsMsg || {}), [entity]: this._text.pkgWait };
    this._redraw();
    let res = null;
    try { res = await this._hass.callWS({ type: "harmony_deck/fire_apps", entity_id: entity, refresh: true }); } catch (e) { res = null; }
    this._appsMsg = { ...this._appsMsg, [entity]: res?.ok ? this._text.pkgFound.replace("{0}", res.list.length) : this._text.pkgNone };
    await this._load();
  },

  // Hubs to show: all, or the one of the card option `entity`.
  _hubs() {
    // Name and icon as in the main card: own name (settings), else the room of the hub, else the hub name.
    const all = Object.entries(this._data?.hubs || {}).map(([id, h]) => {
      const area = hassArea(this._hass, id);
      return { id, ...h, name: hubName(id, { names: this._data?.names, area, friendly: h.name }), areaIcon: area?.icon || "" };
    });
    return this._config.entity ? all.filter((h) => h.id === this._config.entity) : all;
  },

  // States the card depends on: the lock entities of every hub and what runs on the Fire TV.
  _watchKey() {
    const st = this._hass?.states || {};
    return JSON.stringify(Object.values(this._data?.hubs || {}).map((h) => [
      Object.values(h.entities || {}).map((id) => [st[id]?.state, st[id]?.attributes?.today]),
      h.fire_entity ? [st[h.fire_entity]?.state, st[h.fire_entity]?.attributes?.app_id] : null,
    ]));
  },

  _admin() { return !!this._data?.admin; },
};

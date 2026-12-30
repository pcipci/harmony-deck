// Security card, view: status, mode, release, allowed activities and apps, schedule, list of interventions.
import { FIRE_APPS, appPackage, appLabel, unknownPkg } from "../shared/fire.js";
import { RELEASE_MINUTES } from "./const.js";
import { assignBody } from "../shared/assignview.js";
import { clockTime, endTime, tickLeft, timeBlock } from "../shared/countdown.js";
import { roomMenuHtml, stoneHtml, stoneIco } from "../shared/roomswitch.js";
import { segNames } from "../shared/segnames.js";
import { skinTrait } from "../shared/skin-traits.js";
import { winIntoView } from "../shared/win.js";
import { lookClasses } from "../shared/look-options.js";
import { SKINS } from "../shared/skins.js";
import { skinOf } from "../shared/settings-table.js";
import { activityIcon } from "../shared/icons.js";
import { hubIcon, hubStones } from "../shared/hubs.js";
import { esc } from "../shared/util.js";
import { fmtText } from "../shared/i18n.js";
import { securityStyle } from "./style.js";
import { drawStyled } from "../shared/style-layers.js";

const time = (iso) => { const d = new Date(iso); return isNaN(d) ? "" : d.toLocaleTimeString(undefined, { hour: "2-digit", minute: "2-digit" }); };
export const dayTime = (iso) => {
  const d = new Date(iso);
  if (isNaN(d)) return "";
  const today = new Date().toDateString() === d.toDateString();
  return today ? time(iso) : `${d.toLocaleDateString(undefined, { day: "2-digit", month: "2-digit" })} ${time(iso)}`;
};

// State fields whose change draws the card again; anything else asks for it with _redraw.
export const DRAW_FIELDS = ["_data", "_hubSel", "_logAll", "_appsMsg", "_error", "_open", "_textLang", "_config", "_hubMenuOpen", "_appPick", "_info", "_draft", "_clearAsk"];

const ENTER_MS = 20000;     // an input left open without typing no longer holds redraws after this

export const securityViewMixin = {
  _redraw() { this._key = ""; this._render(); },

  _render() {
    const t = this._text;
    if (!t || !this._hass || !this._config) return;
    const d = this._data;
    const hubs = this._hubs();
    if (!hubs.some((h) => h.id === this._hubSel)) this._hubSel = hubs[0]?.id;
    const st = this._hass.states || {};
    const key = JSON.stringify([DRAW_FIELDS.map((f) => this[f]),
      hubs.map((h) => [this._offAt(h), this._roomOn(h), h.fire_entity ? [st[h.fire_entity]?.state, st[h.fire_entity]?.attributes?.app_id] : null])]);
    if (key === this._key || this._holdDraw()) return;
    this._key = key;
    // Same choice as the main card: card YAML, then the skin of the room shown, then the shared skin.
    const sel0 = hubs.find((h) => h.id === this._hubSel);
    const skin = skinOf(this._config, d, sel0?.id);
    const vars = Object.entries({ ...SKINS[skin], ...(this._config.skin_vars || {}) }).map(([k, v]) => `${k}:${v}`).join(";");
    const sel = hubs.find((h) => h.id === this._hubSel);
    const body = !d ? `<p class="empty">…</p>`
      : d.available === false ? `<p class="empty">${esc(t.sec.notAvailable)}</p>`
      : !sel ? `<p class="empty">${esc(t.sec.noHubs)}</p>`
      : this._hubHtml(sel, t);
    const keep = this._scrollKeep();
    drawStyled(this.shadowRoot, skin, `
      <ha-card lang="${esc(this._textLang || "")}" style="${esc(vars)}" data-skin="${esc(skin)}" class="${lookClasses(this._config, d)} sec g-see ks-skin lay-narrow as-ring hl-auto">
        ${this._headHtml(hubs, sel, t)}${body}
      </ha-card>`, securityStyle);
    this._bind();
    if (skinTrait(skin, "segFont")) segNames(this.shadowRoot);
    if (this._appPick) winIntoView(this.shadowRoot);
    keep();
    this._tick();
  },

  // Once a minute: only the numbers of a running countdown change.
  _tick() {
    clearTimeout(this._tickT);
    const { next, changed } = tickLeft(this.shadowRoot);
    if (changed && this.shadowRoot.querySelector("[data-segtxt]")) segNames(this.shadowRoot);
    if (next) { this._tickT = setTimeout(() => { if (this.isConnected) this._tick(); }, next); this._tickT.unref?.(); }
  },

  // Title and rooms in one line: tabs on a wide card, one stone with a menu on a narrow one (as in the main card).
  _headHtml(hubs, sel, t) {
    const stones = hubStones(hubs.map((h) => ({ id: h.id, name: h.name, icon: hubIcon({ icon: h.areaIcon }, h.name) })));
    const lockIcon = (h) => (h.effective ? "mdi:lock" : stones[h.id].icon);
    let rooms = "";
    if (hubs.length > 1 && sel) {
      rooms = `<div class="hubtabs wide">${hubs.map((h) => `<button class="${h === sel ? "sel" : ""} ${h.effective ? "live" : ""}" data-hubtab="${esc(h.id)}">${stoneIco({ icon: lockIcon(h) })}<span class="rn">${esc(h.name)}</span></button>`).join("")}</div>`
        + stoneHtml({ name: sel.name, live: sel.effective, ico: stoneIco({ icon: lockIcon(sel) }) }, { label: t.rooms, open: this._hubMenuOpen, withName: true });
    } else if (sel) rooms = `<span class="shname">${esc(sel.name)}</span>`;
    const rows = () => hubs.map((h) => ({ id: h.id, name: h.name, on: h === sel, live: h.effective, sub: this._stateOf(h, t.sec).text, mark: h.effective ? "mdi:lock" : "", ico: stoneIco(stones[h.id]) }));
    const win = this._hubMenuOpen && hubs.length > 1 ? roomMenuHtml(rows()) : this._appPick ? this._assignHtml(t) : "";
    return `<div class="toprow shead">${win}<ha-icon icon="mdi:shield-lock-outline"></ha-icon><b>${esc(this._config.title || t.sec.title)}</b>${rooms}</div>`;
  },

  _assignHtml(t) {
    return `<div class="hmenu win" data-kind="app"><div class="whead"><span class="wtitle">${esc(t.assignTitle)}</span><button type="button" class="ib wclose" data-winclose title="${esc(t.winClose)}"><ha-icon icon="mdi:close"></ha-icon></button></div><div class="wbody">${assignBody(this._appPick.apps, this._appPick.name, t)}</div></div>`;
  },

  // End of the switch-off timer of the room (ms) or null.
  _offAt(h) { return endTime(this._hass.states?.[h.entities?.switch_off_at]?.state); },

  // Something runs in the room: an activity or the Fire TV.
  _roomOn(h) {
    const st = this._hass.states || {}, hub = st[h.id], fire = st[h.fire_entity];
    const act = hub && !["off", "unavailable", "unknown"].includes(hub.state) ? hub.attributes?.current_activity : "";
    return (!!act && act !== "PowerOff") || (!!fire && !["off", "standby", "unavailable", "unknown"].includes(fire.state));
  },

  // A redraw replaces the fields: it waits while a time or the search is being entered (the time wheel of a phone would close) and
  // while the finger is on the button tapped next. The change itself is sent at once.
  _entering() {
    const el = this.shadowRoot?.activeElement;
    return el?.localName === "input" && ["time", "search"].includes(el.type) && Date.now() - (this._enteredAt || 0) < ENTER_MS;
  },

  _holdDraw() {
    if (!this._entering() && !this._pressed) return false;
    this._drawLater();
    return true;
  },

  _drawLater() { clearTimeout(this._lateT); this._lateT = setTimeout(() => this._redraw(), 300); this._lateT.unref?.(); },

  _watchEntering(root) {
    const now = () => { this._enteredAt = Date.now(); };
    root.addEventListener("focusin", now);
    root.addEventListener("input", now);
    root.addEventListener("pointerdown", () => { if (this._entering()) this._pressed = true; }, true);
  },

  // Keeps the scroll position of the page over a re-render.
  _scrollKeep() {
    const els = new Set([document.scrollingElement]);
    let n = this;
    while (n) { if (n.scrollHeight > n.clientHeight + 1) els.add(n); n = n.parentElement || n.getRootNode?.().host || null; }
    const saved = [...els].filter(Boolean).map((e) => [e, e.scrollTop]);
    return () => saved.forEach(([e, y]) => { if (Math.abs(e.scrollTop - y) > 1) e.scrollTop = y; });
  },

  // Help text behind an (i): closed by default, the key sits in the title line.
  _infoBtn(key, s) { return `<button type="button" class="secinfo ${this._info?.[key] ? "sel" : ""}" data-info="${key}" title="${esc(s.info)}" aria-label="${esc(s.info)}" aria-expanded="${!!this._info?.[key]}"><ha-icon icon="mdi:information-outline"></ha-icon></button>`; },
  _infoText(key, text) { return this._info?.[key] ? `<div class="ehint">${esc(text)}</div>` : ""; },
  _box(key, title, hint, body, s) {
    return `<div class="esec"><div class="chead"><div class="etitle">${esc(title)}</div>${this._infoBtn(key, s)}</div>${this._infoText(key, hint)}${body}</div>`;
  },
  _fold(key, title, hint, body, s, def = false) {
    const open = this._open?.[key] ?? def;
    return `<details class="esec" data-open="${key}" ${open ? "open" : ""}><summary class="etitle"><span>${esc(title)}</span>${hint ? this._infoBtn(key, s) : ""}</summary>${hint ? this._infoText(key, hint) : ""}${body}</details>`;
  },

  // Order: what is used daily on top (state, time, mode, activities), setup folded below, the rest in "Advanced".
  _hubHtml(h, t) {
    const s = t.sec;
    const admin = this._admin();
    const dis = admin ? "" : "disabled";
    const allowed = h.activities.filter((a) => h.all_activities.includes(a)).length;
    return `<section>
      ${this._stateHtml(h, s)}
      ${admin ? "" : `<div class="ehint secnote"><ha-icon icon="mdi:lock-outline"></ha-icon><span>${esc(s.readOnly)}</span></div>`}
      ${this._error ? `<div class="ehint secnote err"><ha-icon icon="mdi:alert-circle-outline"></ha-icon><span>${esc(this._error)}</span></div>` : ""}
      ${this._timeHtml(h, t, dis)}
      ${this._box("mode", s.mode, s.modeHint, `<div class="favkind m3">${["off", "always", "schedule"].map((m) => `<button class="${h.mode === m ? "sel" : ""}" data-mode="${m}" ${dis}><ha-icon icon="${{ off: "mdi:lock-open-variant-outline", always: "mdi:lock", schedule: "mdi:calendar-clock" }[m]}"></ha-icon><span>${esc(s.modes[m])}</span></button>`).join("")}</div>`, s)}
      ${this._fold("acts", `${s.acts} · ${allowed}/${h.all_activities.length}`, s.actsHint, this._actsHtml(h, s, dis), s, true)}
      ${h.fire_entity ? this._fold("apps", `${s.apps} · ${h.apps.length}`, s.appsHint, this._appsHtml(h, t, dis), s) : ""}
      ${this._fold("schedule", `${s.schedule} · ${h.schedule.length}`, s.scheduleHint, this._scheduleHtml(h, s, dis), s, h.mode === "schedule")}
      ${this._fold("log", [s.log, h.log.filter((e) => e.kind === "fire" || e.kind === "hub").length || ""].filter(Boolean).join(" · "), s.logHint, this._logHtml(h, t, admin), s)}
      ${this._fold("adv", s.advanced, "", this._advHtml(h, t, dis, admin), s)}
    </section>`;
  },

  // What the lock does right now, and until or from when.
  _stateOf(h, s) {
    const next = h.next_change ? clockTime(Date.parse(h.next_change), s.days) : "";
    if (h.effective) return { kind: "on", icon: "mdi:lock", text: next ? fmtText(s.stateOnUntil, [next]) : s.stateOn };
    if (h.released_until && h.mode !== "off") return { kind: "free", icon: "mdi:lock-clock", text: fmtText(s.stateFree, [clockTime(Date.parse(h.released_until), s.days)]) };
    if (h.mode === "off") return { kind: "off", icon: "mdi:lock-open-variant-outline", text: s.stateOff };
    return { kind: "idle", icon: "mdi:calendar-clock", text: next ? fmtText(s.stateIdleFrom, [next]) : s.stateIdle };
  },

  _stateHtml(h, s) {
    const { kind, icon, text } = this._stateOf(h, s);
    return `<div class="secstate s-${kind}"><ha-icon icon="${icon}"></ha-icon><b>${esc(text)}</b><button type="button" data-logopen>${esc(h.today === 1 ? s.today1 : fmtText(s.today, [h.today]))} ›</button></div>`;
  },

  // Locked: release it for some minutes; released: what is left; not locked: the switch-off timer of the room.
  _timeHtml(h, t, dis) {
    const s = t.sec, off = this._offAt(h);
    const until = h.mode === "off" ? null : endTime(h.released_until);
    if (h.effective || until) {
      const also = off ? `<div class="ehint">${esc(fmtText(t.timerRuns, [clockTime(off, s.days)]))}</div>` : "";
      return this._box("time", until ? s.locksIn : s.releaseFor, s.releaseHint, timeBlock(t, { name: "rel", minutes: RELEASE_MINUTES, end: until, stop: { label: s.lockNow, icon: "mdi:lock" }, dis }) + also, s);
    }
    if (!h.entities?.switch_off_at) return "";
    const on = !!off || this._roomOn(h);
    return this._box("time", off ? t.timerOffIn : t.timerSwitchIn, s.offHint + (on ? "" : ` ${s.offNothing}`), timeBlock(t, { name: "off", minutes: RELEASE_MINUTES, end: off, stop: { label: t.timerStop, icon: "mdi:timer-off-outline" }, dis: on ? "" : "disabled" }), s);
  },

  // Set up once or needed rarely: devices switched off as well, test, package names, the entities.
  _advHtml(h, t, dis, admin) {
    const s = t.sec;
    return `${h.fire_entity ? `<div class="esub">${esc(s.offDev)}</div>${this._offDevHtml(h, s, dis)}` : `<div class="ehint">${esc(s.noFire)}</div>`}
      ${this._testHtml(h, s, t)}
      ${admin && h.fire_entity ? `<div class="esub">${esc(s.dbg)}</div>${this._debugHtml(h, s)}` : ""}
      <div class="ehint">${esc(s.entities)}</div>`;
  },

  // Test: what the lock would switch off right now (nothing is switched off).
  _testHtml(h, s, t) {
    const r = this._testRes?.[h.id];
    let msg = "";
    if (r) {
      const app = r.fire_app ? appLabel(r.fire_app, t, h.app_names || {}) : "";
      const seen = fmtText(s.testSeen, [r.activity && r.activity !== "PowerOff" ? r.activity : s.testNone, !r.has_fire ? s.testNoFire : app || r.fire_state || s.testNone]);
      const verdict = !r.effective ? s.testOff : [r.activity_blocked ? fmtText(s.testHub, [r.activity]) : "", r.fire_blocked ? fmtText(s.testFire, [app || r.fire_state]) : ""].filter(Boolean).join(" ") || s.testClean;
      msg = `<div class="ehint sectest ${r.effective && (r.activity_blocked || r.fire_blocked) ? "warn" : ""}"><b>${esc(verdict)}</b><br>${esc(seen)}</div>`;
    }
    return `<div class="secrel"><button class="pbtn" data-test><ha-icon icon="mdi:shield-search"></ha-icon><span>${esc(s.testBtn)}</span></button><span class="ehint">${esc(s.testHint)}</span></div>${msg}`;
  },

  _actsHtml(h, s, dis) {
    if (!h.all_activities.length) return `<div class="ehint">${esc(s.actsNone)}</div>`;
    const on = new Set(h.activities);
    return `<div class="chipbox">${h.all_activities.map((a) => `<label class="fchip"><input type="checkbox" data-allow-act="${esc(a)}" ${on.has(a) ? "checked" : ""} ${dis}><span><ha-icon icon="${esc(h.activity_icons?.[a] || activityIcon(a))}"></ha-icon>${esc(a)}</span></label>`).join("")}</div>`;
  },

  // Symbol of an app (from the table of known apps), empty if unknown.
  _appIcon(pkg) { return FIRE_APPS.find((a) => appPackage(a.cmd) === pkg)?.icon || ""; },

  // Devices that the lock also switches off when it switches off the Fire TV (PowerOff over the hub).
  _offDevHtml(h, s, dis) {
    if (!h.power_devices?.length) return `<div class="ehint">${esc(s.offDevNone)}</div>`;
    const on = new Set(h.off_devices || []);
    return `<div class="ehint">${esc(s.offDevHint)}</div><div class="chipbox">${h.power_devices.map((d) => `<label class="fchip"><input type="checkbox" data-off-dev="${esc(d)}" ${on.has(d) ? "checked" : ""} ${dis}><span><ha-icon icon="mdi:power"></ha-icon>${esc(d)}</span></label>`).join("")}</div>`;
  },

  // A window without a day is not sent (the integration would drop it): it stays here as a draft, with a note, until a day is chosen.
  _windows(h) { return this._draft?.hub === h.id ? this._draft.list : h.schedule; },

  _scheduleHtml(h, s, dis) {
    const rows = this._windows(h).map((w, i) => `<div class="secwin" data-win="${i}">
        <div class="secdayrow"><div class="secdays">${s.days.map((d, n) => `<label class="fchip"><input type="checkbox" data-day="${n}" ${w.days.includes(n) ? "checked" : ""} ${dis}><span>${esc(d)}</span></label>`).join("")}</div><button class="pbtn" data-win-del="${i}" title="${esc(s.removeWindow)}" ${dis}><ha-icon icon="mdi:delete-outline"></ha-icon></button></div>
        ${w.days.length ? "" : `<div class="ehint secnote err"><ha-icon icon="mdi:alert-circle-outline"></ha-icon><span>${esc(s.dayMissing)}</span></div>`}
        <div class="sectimes"><label><span>${esc(s.from)}</span><input type="time" data-from value="${esc(w.from)}" ${dis}></label><label><span>${esc(s.to)}</span><input type="time" data-to value="${esc(w.to)}" ${dis}></label></div></div>`).join("");
    return `${rows || `<div class="ehint">${esc(s.scheduleEmpty)}</div>`}
      <div class="secrel"><button class="pbtn" data-win-add ${dis}><ha-icon icon="mdi:plus"></ha-icon><span>${esc(s.addWindow)}</span></button></div>`;
  },

  // Newest first; the same intervention several times in a row is one line ("Netflix 4×").
  _logRows(log) {
    const out = [];
    for (const e of [...log].reverse()) {
      const last = out[out.length - 1];
      if (last && (e.kind === "fire" || e.kind === "hub") && last.kind === e.kind && last.what === e.what) last.n++;
      else out.push({ ...e, n: 1 });
    }
    return out;
  },

  _logHtml(h, t, admin) {
    const s = t.sec;
    if (!h.log.length) return `<div class="ehint">${esc(s.logEmpty)}</div>`;
    const all = this._logRows(h.log);
    const max = Math.max(1, Number(this._config.log_rows) || 12);
    const shown = this._logAll ? all : all.slice(0, max);
    const allowedApps = new Set(h.apps), allowedActs = new Set(h.activities);
    const rows = shown.map((e) => {
      const sep = e.kind !== "fire" && e.kind !== "hub", free = e.kind === "release" || e.kind === "extend";
      const what = e.kind === "fire" ? (e.what ? appLabel(e.what, t, h.app_names || {}) : s.unknownApp) : free || e.kind === "hub" ? e.what : "";
      const text = fmtText(s.kinds[e.kind] || e.kind, [what]) + (e.n > 1 ? ` ${e.n}×` : "") + (sep && !free && s.reasons[e.what] ? ` (${s.reasons[e.what]})` : "");
      const icon = e.kind === "hub" && e.what ? (h.activity_icons?.[e.what] || activityIcon(e.what))
        : e.kind === "fire" && e.what ? (this._appIcon(e.what) || "mdi:television-play")
        : { on: "mdi:lock", off: "mdi:lock-open-variant-outline", release: "mdi:lock-clock", extend: "mdi:lock-clock", hub: "mdi:remote", fire: "mdi:television-play" }[e.kind] || "mdi:circle-small";
      const can = admin && ((e.kind === "fire" && e.what && !allowedApps.has(e.what)) || (e.kind === "hub" && e.what && !allowedActs.has(e.what) && h.all_activities.includes(e.what)));
      const btn = can ? `<button class="pbtn" data-allow-${e.kind === "fire" ? "pkg" : "name"}="${esc(e.what)}">${esc(s.allow)}</button>` : "";
      const name = admin && e.kind === "fire" && h.fire_entity && unknownPkg(e.what, h.app_names || {}) ? `<button type="button" class="ib" data-appassign="${esc(e.what)}" title="${esc(t.assignTip)}" aria-label="${esc(t.assignTip)}"><ha-icon icon="mdi:tag-edit-outline"></ha-icon></button>` : "";
      return `<div class="seclog ${sep ? "sep" : ""} k-${esc(e.kind)}" ${e.kind === "fire" && e.what ? `title="${esc(e.what)}"` : ""}><time>${esc(dayTime(e.at))}</time><ha-icon icon="${esc(icon)}"></ha-icon><span>${esc(text)}</span>${name || btn ? `<div class="logkeys">${name}${btn}</div>` : ""}</div>`;
    }).join("");
    const more = all.length > max ? `<button class="pbtn" data-log-all>${esc(this._logAll ? s.logLess : fmtText(s.logAll, [all.length]))}</button>` : "";
    const clear = !admin ? "" : this._clearAsk
      ? `<span class="secask">${esc(s.logClearAsk)}</span><button class="pbtn" data-log-clear="yes"><ha-icon icon="mdi:delete-sweep-outline"></ha-icon><span>${esc(s.logClear)}</span></button><button class="pbtn" data-log-clear="no"><span>${esc(s.cancel)}</span></button>`
      : `${more}<button class="pbtn" data-log-clear="ask"><ha-icon icon="mdi:delete-sweep-outline"></ha-icon><span>${esc(s.logClear)}</span></button>`;
    return `<div class="secloglist">${rows}</div><div class="secrel">${clear || more}</div>`;
  },
};

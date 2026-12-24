// Settings mode: main list and pages (0.40), look, icons, links, hints; edit mode start / discard.
import { SCHEME_SKINS, skinGroup, skinGroups } from "../shared/skins.js";
import { PLATZ_KEYS } from "../shared/fit.js";
import { SETTINGS, settingControl, settingValue } from "../shared/settings-table.js";
import { activityIcon, ACTION_ICONS, DEVICE_ICONS } from "../shared/icons.js";
import { esc } from "../shared/util.js";
import { pageHead } from "../shared/head.js";
import { fmtText } from "../shared/i18n.js";
import { hubIcon } from "../shared/hubs.js";
import { SETTINGS_ENTRIES, SETTINGS_SECURITY, SETTINGS_FOOTER, ROOM_ROWS, settingsList, settingsTab, settingsChanged, navUp } from "./settings-nav.js";

export const settingsEditorMixin = {
  // Section tag of the page shown: in the settings it follows the page (settings-nav.js), the other modes show no settings sections.
  _etabNow() { return this._editMode === "settings" ? settingsTab({ page: this._spage, sub: this._rsub }) : "look"; },

  _edModeHtml(t) {
    const m = this._editMode;
    const icon = { info: "mdi:information-outline", favs: "mdi:star-outline", profiles: "mdi:account-circle-outline", actions: "mdi:flash" }[m] || "mdi:cog-outline";
    const label = { info: t.menuInfo, favs: t.editFavs, profiles: t.editProfiles, actions: t.actions }[m] || t.editSettings;
    return `<ha-icon icon="${icon}"></ha-icon><span>${label} · ${t.profLabel}: ${esc(this._prof().active)}</span>`;
  },

  // Edit view: only the tabs of the rooms and the edited area (no status line, tiles or info above it).
  _editBody(h, t, body) {
    if (this._editMode === "settings") return this._setPage(h, t, body);
    if (this._editMode === "profiles") return `<div class="editbox">${this._profilesEdit(t)}</div>`;
    if (this._editMode === "actions") return `<div class="editbox">${this._actionsEdit(h, t)}</div>`;
    if (this._editMode === "info") return `<div class="editbox infoarea">${this._infoArea(h, t)}</div>`;
    if (this._editMode === "favs") {
      const kind = ["act", "hide", "order"].includes(this._favKind) ? this._favKind : "dev";
      const sw = `<div class="favkind"><button class="${kind === "dev" ? "sel" : ""}" data-favkind="dev"><ha-icon icon="mdi:devices"></ha-icon><span>${t.devicesTab}</span></button><button class="${kind === "act" ? "sel" : ""}" data-favkind="act"><ha-icon icon="mdi:remote"></ha-icon><span>${t.activities}</span></button><button class="${kind === "hide" ? "sel" : ""}" data-favkind="hide"><ha-icon icon="mdi:eye-off-outline"></ha-icon><span>${t.hideKeys}</span></button><button class="${kind === "order" ? "sel" : ""}" data-favkind="order"><ha-icon icon="mdi:swap-horizontal"></ha-icon><span>${t.orderKeys}</span></button></div>`;
      return sw + (kind === "act" ? `<div class="editbox">${this._favEdit(h, t, true)}</div>` : body) + (kind === "order" ? this._kBarHtml(t) : "");
    }
    return body;
  },

  // One row per option: label left, control right; the whole row is a <label>, so tapping anywhere switches or focuses.
  _swRow(label, attrs, on) { return `<label class="erow swrow"><span>${label}</span><span class="sw"><input type="checkbox" ${attrs} ${on ? "checked" : ""}><i></i></span></label>`; },
  _selRow(label, attrs, items, cur) { return `<label class="erow"><span>${label}</span><select ${attrs}>${Object.entries(items).map(([k, v]) => `<option value="${k}" ${k === cur ? "selected" : ""}>${esc(v)}</option>`).join("")}</select></label>`; },
  // The row of one setting of the table (settings-table.js), empty when the skin shown does not have it.
  _optRow(t, key) {
    const o = SETTINGS[key];
    if (o.skin && !this._trait(`${o.skin}Look`)) return "";
    const v = settingValue(key, this._config, this._settings());
    if (!o.values) return this._swRow(t[o.label], o.attr || `data-setting="${key}"`, v);
    const name = (x) => (o.opts !== "%" ? t[o.opts][x] : x === "auto" ? t.fitAuto : `${x} %`);
    // Named values keep the order of the texts.
    const items = o.opts === "%" || o.number ? Object.fromEntries(o.values.map((x) => [String(x), name(x)])) : t[o.opts];
    return this._selRow(t[o.label], o.attr, items, String(v));
  },
  // Shared "Advanced" fold at the end of a page: closed by default, remembers being opened across redraws (every change redraws the page).
  _advFold(key, t, rows) {
    return `<details class="esec fold adv" data-adv="${esc(key)}" ${this._advOpen?.[key] ? "open" : ""}><summary>${esc(t.advanced)}</summary>${rows}</details>`;
  },

  _grp(title, rows) { return `<div class="egrp">${title ? `<div class="esub">${title}</div>` : ""}${rows}</div>`; },
  // A link row (leading icon, title, one short line, arrow); attrs carry the data attribute its handler listens for.
  _linkRow(attrs, icon, title, info, cls = "") { return `<button type="button" class="hubrow ${cls}" ${attrs}><ha-icon icon="${esc(icon)}"></ha-icon><span><b>${esc(title)}</b>${info ? `<small>${esc(info)}</small>` : ""}</span><i aria-hidden="true">&rsaquo;</i></button>`; },

  // ---- Settings (0.40): main list -> entry page -> sub page. Every page has the same head: back = one level up, close = leave the settings (asks when something changed).
  _setRoomPicked() { return this._hubs().length <= 1 || !!this._sroom; },

  _setHead(t, h) {
    const close = { attr: 'data-edit="off"', label: t.winClose };
    const back = { attr: 'data-snav="up"', label: t.navBack };
    const p = this._spage;
    if (!p) return pageHead(esc(t.editSettings), { close });
    const entry = [...SETTINGS_ENTRIES, SETTINGS_SECURITY, SETTINGS_FOOTER].find((e) => e.id === p);
    let title = esc(t[entry?.title] || "");
    if (p === "rooms") {
      const sub = this._rsub;
      const many = this._hubs().length > 1;
      if (sub === "dd" && this._ddPage?.hub === h.id) return "";   // the page of one network device has its own head
      if (sub === "conn") title = esc(fmtText(t.ngPage, [h.name]));
      else if (sub) title = `${esc(t[ROOM_ROWS.find((r) => r[0] === sub)?.[1]] || "")}${many ? ` <small>· ${esc(h.name)}</small>` : ""}`;
      else if (this._setRoomPicked()) title = many ? esc(h.name) : title;
    }
    return pageHead(title, { back, close });
  },

  // Scope line under the head (the old tab hints): which part of the settings a page holds and for whom it applies.
  _setHint(t, tab) {
    const key = tab === "misc" ? (this._rsub === "disp" ? "misc" : "") : tab === "nav" ? (this._spage === "info" ? "info" : "") : tab;
    const txt = key && t.tabHints?.[key];
    return txt ? `<div class="ehint tabhint">${esc(txt)}</div>` : "";
  },

  _setPage(h, t, body) {
    const tab = this._etabNow();
    if (tab !== "nav") return body;   // pages with settings sections: _editHtml (head included) plus, for activities, the visibility tiles
    const p = this._spage;
    let inner = "";
    if (!p) inner = this._setListHtml(t);
    else if (p === "rooms") inner = this._setRoomsHtml(h, t);
    else if (p === "keys") inner = this._setKeysHtml(t);
    else if (p === "profiles") inner = this._profilesEdit(t);
    else if (p === "security") inner = this._setSecHtml(t);
    else if (p === "info") inner = `<div class="esec">${this._grp("", this._optRow(t, "trafficLog"))}</div>${this._infoArea(h, t)}`;
    return `<div class="editbox edset ${p === "info" ? "infoarea" : ""}">${this._setHead(t, h)}${this._setHint(t, tab)}${inner}</div>`;
  },

  // Did the settings change since they were opened? A profile switched meanwhile is the new starting point (its settings are not "changes").
  _setChanged() {
    const active = this._prof().active;
    if (this._snap && this._snapProf !== active) this._snapStart();
    return settingsChanged(this._snap, this._settings());
  },

  _setListHtml(t) {
    const m = settingsList({ admin: this._hass?.user?.is_admin !== false, profiles: this._prof() });
    const row = (e) => this._linkRow(`data-spage="${e.id}"`, e.icon, t[e.title], fmtText(t[e.info] || "", e.infoArgs || []), "setrow");
    let foot;
    if (this._cancelAsk) {
      foot = `<div class="askq">${esc(t.cancelAsk)}</div><div class="editrow"><button type="button" class="editdone warn" data-edit="cancelyes"><ha-icon icon="mdi:delete-outline"></ha-icon><span>${esc(t.cancelDo)}</span></button><button type="button" class="editcancel" data-edit="cancelno"><span>${esc(t.cancelBack)}</span></button></div>`;
    } else {
      const discard = this._setChanged() ? `<button type="button" class="editcancel" data-edit="cancel" title="${esc(t.cancelTip)}"><ha-icon icon="mdi:undo-variant"></ha-icon><span>${esc(t.cancelDo)}</span></button>` : "";
      foot = `<div class="editrow">${discard}<button type="button" class="editdone" data-edit="keep"><ha-icon icon="mdi:check"></ha-icon><span>${esc(t.keepBtn)}</span></button></div>`;
    }
    return `<div class="hubrows setlist">${m.main.map(row).join("")}</div>${m.security.length ? `<div class="hubrows setsec">${m.security.map(row).join("")}</div>` : ""}<div class="hubrows setfoot">${m.footer.map(row).join("")}</div><div class="setbtns">${foot}</div>`;
  },

  // "Räume und Geräte": with several rooms first the list of rooms, then the page of one room (rows to its sub pages).
  _setRoomsHtml(h, t) {
    if (!this._setRoomPicked()) {
      const hidden = new Set(this._settings().hiddenHubs || []);
      return `<div class="hubrows">${this._hubs().map((x) => this._linkRow(`data-sroom="${esc(x.id)}"`, hubIcon({ icon: x.areaIcon }, x.name), x.name,
        hidden.has(x.id) ? t.roomHiddenInfo : fmtText(t.roomRowInfo, [x.list.filter((n) => n !== "PowerOff").length, Object.keys(this._devicesOf(x.id)).length]), "setrow")).join("")}</div>`;
    }
    const hub = this._info?.hubs?.[h.id] || {};
    const acts = [...new Set([...h.list, ...Object.keys(hub.setupAuto || {})])].filter((n) => n && n !== "PowerOff");
    const own = Object.keys(this._settings().setupEdit?.[h.id] || {}).length;
    const src = hub.routingSource === "core" ? t.srcCore : t.srcPublic;
    const args = { setup: [acts.length, own], src: [src, (this._info?.diagnostics?.sources || []).length] };
    const icons = { disp: "mdi:tag-outline", acts: "mdi:remote", devs: "mdi:devices", dd: "mdi:lan", keys: "mdi:swap-horizontal", setup: "mdi:power-plug-outline", src: "mdi:database-outline", conn: "mdi:transit-connection-variant" };
    return `<div class="hubsec"><div class="hubrows">${ROOM_ROWS.map(([k, title, info]) => this._linkRow(`data-rsub="${k}"`, icons[k], t[title], fmtText(t[info] || "", args[k] || []))).join("")}</div></div>`;
  },

  // "Tasten und Aktionen": the modes on the card (stars and keys right on the remote), the actions; the help window keeps its own options.
  _setKeysHtml(t) {
    const rows = [
      ["favs:dev", "mdi:star-outline", t.editFavs, t.keysFavInfo],
      ["favs:act", "mdi:remote", t.actFavs, t.keysActFavInfo],
      ["favs:hide", "mdi:eye-off-outline", t.hideKeys, t.keysHideInfo],
      ["favs:order", "mdi:swap-horizontal", t.orderKeys, t.keysOrderInfo],
      ["actions", "mdi:flash", t.actions, t.keysActInfo],
    ];
    return `<div class="hubrows">${rows.map(([k, icon, title, info]) => this._linkRow(`data-sgo="${k}"`, icon, title, info)).join("")}</div><div class="ehint keyshelp">${esc(t.keysHelpNote)}</div>`;
  },

  // "Sicherheit" (admins): the lock lives in its own card; this page explains it and opens that card's dashboard page (card option security_path).
  _setSecHtml(t) {
    const path = this._config.security_path;
    const open = path ? `<div class="hubrows">${this._linkRow('data-secnav role="link"', "mdi:shield-lock-outline", t.setSecOpen, path)}</div>` : `<div class="ehint">${esc(t.setSecNoPath)}</div>`;
    return `<div class="esec secpage"><div class="ehint">${esc(t.setSecIntro)}</div>${open}</div>`;
  },

  // Sub pages of a room that were the "Hub" tab: name and display, key routing, setup, sources, connection. The head comes from _setHead.
  _hubSubBody(t, h, shown) {
    const sub = this._rsub;
    const disp = () => `<div class="esec" data-t="misc">${this._grp("", `
        <label class="erow"><span>${t.hubName}</span><input type="text" data-hubname data-hub="${esc(h.id)}" value="${esc(h.name)}"></label>
        ${this._swRow(t.hubShown, `data-hubvis data-hub="${esc(h.id)}"`, shown)}
        ${this._swRow(t.offRelated, `data-offrel data-hub="${esc(h.id)}"`, !!this._settings().offRelated?.[h.id])}`)}</div>`;
    const make = { disp, keys: () => this._routingEdit(h, t), setup: () => this._setupEdit(h, t), src: () => this._sourcesInfoHtml(t), conn: () => this._ngConnHtml(h, t) }[sub];
    return make ? `<div class="hubsub" data-t="misc">${make()}</div>` : "";
  },

  // The settings sections of one page (look, behave, a room's devices / activities / network devices / hub pages). Only the page's own section is built.
  _editHtml(t, h) {
    const tab = this._etabNow();
    const on = (k) => tab === k;
    const skin = this._skin();
    const shown = !(this._settings().hiddenHubs || []).includes(h.id);
    const skins = Object.fromEntries(skinGroups().map((k) => [k, t.skins[k] || k]));
    const palettes = Object.fromEntries(SCHEME_SKINS.map((k) => [k, t.skins[k] || k]));
    const roomOnly = this._settings().roomSkins?.[h.id] !== undefined;
    const plain = !this._trait("premium");
    const g = t.groups || {};
    const many = this._hubs().length > 1;
    const rows = (...keys) => keys.map((k) => this._optRow(t, k)).join("");
    const look = () => `<div class="esec" data-t="look"><div class="etitle">${t.setLook}</div>
        ${this._grp(g.space, `${rows("fitMode", "fitMin", "compactBar", "swipeRows")}
          <div class="ehint">${t.profPerDevice}</div>`)}
        ${this._grp(g.skin, `${this._selRow(t.skin, "data-skin", skins, skinGroup(skin))}
          ${skinGroup(skin) === "scheme" ? this._selRow(t.palette, "data-palette", palettes, skin) : ""}
          ${many ? this._swRow(`${t.roomOnly} <small>(${esc(h.name)})</small>`, `data-roomonly data-hub="${esc(h.id)}"`, roomOnly) : ""}
          ${rows("fillView", "pebblePaint", "pebbleFlaw", "pebbleBg", "glassLook", "glassBg", "glassAccent", "glassPress", "glassActColors")}
          ${plain ? rows("colorIcons") : ""}`)}
        ${this._grp(g.tiles, plain ? rows("tileStyle", "layout", "activeStyle") : rows("layout"))}
        ${plain ? this._grp(g.keys, rows("keyStyle", "glow")) : ""}
        ${this._advFold("look", t, rows("labels", "noBlur"))}</div>`;
    const behave = () => `<div class="esec" data-t="behave"><div class="etitle">${t.setBehave}</div>
        ${this._grp(g.touch, rows("vibrate", "holdSwitch", "keyboardControl"))}
        ${this._grp(g.view, rows("jumpRunning", "rememberView", "collapseHeader"))}
        ${this._grp(g.help, rows("helpNames", "helpManual"))}
        ${this._advFold("behave", t, `${rows("volumeCap")}<div class="ehint">${t.volumeCapHint}</div>`)}</div>`;
    const devs = () => `<div class="esec" data-t="devs"><div class="etitle">${t.deviceIcons}</div>${Object.keys(this._devicesOf(h.id)).map((n) => this._iconPicker(h.id, n, t)).join("")}</div>`;
    const acts = () => `${this._mpEditHtml(h, t)}<div class="esec" data-t="acts"><div class="etitle">${t.activityIcons}</div>${h.list.filter((n) => n !== "PowerOff").map((n) => this._iconPicker(h.id, n, t, "act")).join("")}</div>${this._linkEdit(h, t)}`;
    const part = { look, behave, devs, acts, dd: () => this._directDevHtml(h, t), misc: () => this._hubSubBody(t, h, shown) }[tab];
    return `<div class="editbox edset">${this._setHead(t, h)}${this._setHint(t, tab)}${part ? part() : ""}</div>
      ${on("acts") ? `<div class="etitle outside" data-t="acts">${t.visible}</div>` : ""}`;
  },

  // Icon chooser for a device: shows the current symbol; tapping opens a grid of all symbols (a native select cannot show icons).
  _iconPicker(hubId, name, t, kind = "dev") {
    const act = kind === "act";
    const own = (act ? this._settings().activityIcons : this._settings().deviceIcons)?.[hubId]?.[name] || "";
    const key = `${kind}|${hubId}|${name}`;
    const open = this._iconOpen === key;
    const list = act ? [...new Map([...DEVICE_ICONS, ...ACTION_ICONS].map((x) => [x[0], x])).values()] : DEVICE_ICONS;
    const cur = list.find(([ic]) => ic === own);
    const auto = act ? activityIcon(name, (n) => this._deviceIcon(n)) : this._deviceIcon(name, hubId);
    const cell = (ic, label, sel) => `<button class="iconcell ${sel ? "sel" : ""}" data-iconpick="${esc(ic)}" data-kind="${kind}" data-hub="${esc(hubId)}" data-dev="${esc(name)}" title="${esc(label)}"><ha-icon icon="${esc(ic || auto)}"></ha-icon>${ic ? "" : "<small>A</small>"}</button>`;
    return `<div class="iconrow"><span class="iname"><ha-icon icon="${esc(own || auto)}"></ha-icon> ${esc(name)}</span>
      <button class="iconbtn" data-iconopen="${esc(key)}" aria-expanded="${open}"><ha-icon icon="${esc(own || auto)}"></ha-icon><span>${esc(cur ? t.iconNames?.[cur[0]] || cur[1] : t.iconAuto)}</span><ha-icon icon="${open ? "mdi:chevron-up" : "mdi:chevron-down"}"></ha-icon></button>
      ${open ? `<div class="icongrid">${cell("", t.iconAuto, !own)}${list.map(([ic, nm]) => cell(ic, t.iconNames?.[ic] || nm, ic === own)).join("")}</div>` : ""}</div>`;
  },

  // Entity chooser with search: type part of the name or the id, tap a match. The value sits in a hidden field (`attr="entity"`).
  _entSelect(attr, ids, value, t) {
    const st = this._hass.states || {};
    const name = (id) => String(st[id]?.attributes?.friendly_name || "").trim();
    const disp = (id) => (name(id) ? `${name(id)} (${id})` : id);
    const all = [...new Set([...ids, ...(value ? [value] : [])])].sort((a, b) => (name(a) || a).localeCompare(name(b) || b, undefined, { sensitivity: "base" }));
    const opts = all.map((id) => `<button type="button" class="entopt" data-v="${esc(id)}" data-d="${esc(disp(id))}" data-q="${esc(`${name(id)} ${id}`.toLowerCase())}"><span>${esc(name(id) || id)}</span>${name(id) ? `<small>${esc(id)}</small>` : ""}</button>`).join("");
    return `<div class="entpick" data-entpick><input type="text" class="entin" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="${esc(t.entityPick)}" value="${esc(value ? disp(value) : "")}"><input type="hidden" ${attr}="entity" value="${esc(value || "")}">
      <div class="entlist" hidden><button type="button" class="entopt none" data-v="" data-d="" data-q=""><span>${esc(t.linkNone)}</span></button>${opts}</div></div>`;
  },

  _bindEntPick(root) {
    root.querySelectorAll("[data-entpick]").forEach((box) => {
      const inp = box.querySelector(".entin"), hid = box.querySelector('input[type="hidden"]'), list = box.querySelector(".entlist");
      const opts = [...list.querySelectorAll(".entopt:not(.none)")];
      let typed = false;
      const fire = () => hid.dispatchEvent(new Event("change", { bubbles: true }));
      const filter = () => {
        const q = typed ? inp.value.trim().toLowerCase() : "";
        let n = 0;
        opts.forEach((o) => { const ok = !q || o.dataset.q.includes(q); o.hidden = !ok || n >= 60; if (ok && n < 60) n++; });
      };
      inp.addEventListener("focus", () => { typed = false; filter(); list.hidden = false; inp.select(); });
      inp.addEventListener("input", () => { typed = true; filter(); list.hidden = false; });
      inp.addEventListener("blur", () => setTimeout(() => { list.hidden = true; }, 200));
      inp.addEventListener("change", (e) => {
        e.stopPropagation();
        const v = inp.value.trim();
        if (/^[a-z_]+\.[a-z0-9_]+$/.test(v) && v !== hid.value) { hid.value = v; fire(); }
      });
      list.addEventListener("pointerdown", (e) => e.preventDefault());
      list.querySelectorAll(".entopt").forEach((o) => o.addEventListener("click", () => {
        hid.value = o.dataset.v; inp.value = o.dataset.d; list.hidden = true; typed = false; inp.blur(); fire();
      }));
    });
  },

  _linkEdit(h, t) {
    const l = this._links(h)[0] || {};
    const acts = h.list.filter((n) => n !== "PowerOff");
    const opts = [`<option value="">${t.linkNone}</option>`, ...acts.map((n) => `<option value="${esc(n)}" ${l.activity === n ? "selected" : ""}>${esc(n)}</option>`)].join("");
    const checks = (name, items, on) => items.map(([v, label]) => `<label class="chk"><input type="checkbox" data-link="${name}" value="${esc(v)}" ${(on || []).includes(v) ? "checked" : ""}>${esc(label)}</label>`).join("");
    const doms = ["media_player", "remote", "switch", "light", "input_boolean", "binary_sensor"];
    return `<div class="linkbox esec" data-t="acts" data-hub="${esc(h.id)}"><div class="etitle">${t.secLink}</div>
      <label class="erow"><span>${t.linkEntity}</span>${this._entSelect('data-link', Object.keys(this._hass.states || {}).filter((id) => doms.includes(id.split(".")[0])), l.entity || "", t)}</label>
      <label class="erow"><span>${t.linkActivity}</span><select data-link="activity">${opts}</select></label>
      <div class="egroup"><div class="ehint">${t.linkLockActs}</div><div class="chks">${checks("lockActivities", acts.map((n) => [n, n]), l.lockActivities)}</div></div>
      <div class="egroup"><div class="ehint">${t.linkLockKeys}</div><div class="chks">${checks("lockKeys", Object.entries(t.roles), l.lockKeys)}</div></div></div>`;
  },

  async _saveLink(box) {
    const hub = box.dataset.hub;
    const val = (n) => box.querySelector(`[data-link="${n}"]`)?.value || "";
    const list = (n) => [...box.querySelectorAll(`input[data-link="${n}"]:checked`)].map((i) => i.value);
    const link = { entity: val("entity").trim(), activity: val("activity"), lockActivities: list("lockActivities"), lockKeys: list("lockKeys") };
    const all = { ...(this._settings().links || {}) };
    if (link.activity) all[hub] = [link]; else delete all[hub];
    await this._saveSettings({ links: all });
  },

  // Settings that the card YAML sets explicitly win over the editor; show them as locked so a change does not seem to do nothing.
  _applyLocks(root) {
    const t = this._t();
    const locked = new Map();
    Object.entries(SETTINGS).forEach(([setting, { yaml: key }]) => {
      if (!key || this._config[key] === undefined) return;
      // A fixed skin also decides about the palette and "only this room".
      const els = root.querySelectorAll(setting === "skin" ? `${settingControl(setting)}, select[data-palette], input[data-roomonly]` : settingControl(setting));
      els.forEach((el) => {
        el.disabled = true;
        const lab = el.closest(".erow")?.querySelector(":scope > span");
        if (lab) lab.insertAdjacentHTML("beforeend", `<ha-icon class="lockyaml" icon="mdi:lock-outline" title="${esc(fmtText(t.yamlLock, [key, this._config[key]]))}"></ha-icon>`);
      });
      const sec = els[0]?.closest(".esec:not(.adv)");
      if (sec) locked.set(sec, [...(locked.get(sec) || []), `${key}: ${this._config[key]}`]);
    });
    // The hint goes only into the section (tab) that has locked options.
    locked.forEach((list, sec) => sec.querySelector(":scope > .etitle")?.insertAdjacentHTML("afterend", `<div class="ehint yamlhint"><ha-icon icon="mdi:lock-outline"></ha-icon><span>${esc(fmtText(t.yamlHint, [list.join(", ")]))}</span></div>`));
  },

  // Info bubbles (i) next to settings; texts in translations/*.json under "tips".
  _applyTips(root) {
    const tips = this._t().tips || {};
    const rows = {
      ...Object.fromEntries(Object.keys(SETTINGS).map((key) => [settingControl(key), SETTINGS[key].tip])),
      '[data-direct="entity"]': "directEntity", '[data-direct="device"]': "directDevice",
      '[data-direct="prefer"]': "directPrefer", '[data-direct="irvol"]': "irVolume", '[data-direct="inact"]': "directAct", '[data-direct="offlock"]': "offlineLock", '[data-direct="model"]': "directModel",
      "[data-hubname]": "hubName", "[data-hubvis]": "hubVis", "[data-offrel]": "offRelated",
      '[data-link="entity"]': "linkEntity", '[data-link="activity"]': "linkActivity",
      '[data-actname]': "actName", '[data-hent="entity"]': "actEntity", "[data-hop]": "actOp", "[data-actscope]": "actScope", "[data-acttile]": "actTile",
    };
    const tip = (el, key) => {
      if (!tips[key] || !el || el.querySelector(":scope > .tip")) return;
      const i = document.createElement("span");
      i.className = "tip";
      i.tabIndex = 0;
      i.dataset.tip = tips[key];
      i.title = tips[key];
      i.textContent = "ⓘ";
      el.appendChild(i);
    };
    Object.entries(rows).forEach(([sel, key]) => tip(root.querySelector(sel)?.closest(".erow")?.querySelector(":scope > span"), key));
    const heading = (attr) => {
      let el = root.querySelector(`[${attr}]`)?.closest(".cells")?.previousElementSibling;
      while (el && !el.matches(".dname")) el = el.previousElementSibling;
      return el;
    };
    tip(root.querySelector(".linkbox > .etitle"), "linkTitle");
    const lg = root.querySelectorAll(".linkbox .egroup > .ehint");
    tip(lg[0], "linkLockActs"); tip(lg[1], "linkLockKeys");
    tip(root.querySelector(".actform [data-acticonopen]")?.closest(".erow")?.querySelector(":scope > span"), "actIcon");
    tip(root.querySelector(".actedit > .etitle"), "actions");
    tip(root.querySelector(".etitle[data-actfavs]"), "actFavs");
    tip(heading("data-hide-app"), "apps");
    tip(heading("data-hide-key"), "keys");
  },

  async _saveHidden(hubId) {
    const hidden = [...this.shadowRoot.querySelectorAll(`input[data-vis][data-hub="${hubId}"]`)].filter((i) => !i.checked).map((i) => i.dataset.act);
    await this._saveSettings({ hidden: { ...(this._settings().hidden || {}), [hubId]: hidden } });
  },

  // Settings and favourites save on every change. "Verwerfen" at the bottom of the main list ("cancel", asks first) restores the state from when
  // the edit mode was opened; "keep" (Übernehmen) keeps everything; "off" (the close cross) asks when something changed: keep, discard or go on; "back" leaves a mode on the card (favourites, actions, ...)
  // without discarding: to the settings page it was opened from, else out of the edit mode (which asks like the cross). page: the settings page to open (else the main list).
  async _onEdit(act, page = null) {
    if (act === "back" && !this._retPage) act = "off";
    if (act === "off") {
      if (this._leaveDirty()) { this._closeAsk = true; this._cancelAsk = false; this._redraw(); return; }
      act = "keep";
    }
    // An action that is not complete stays open with its message, it is not dropped without a word.
    if ((act === "keep" || act === "back") && this._editMode === "actions" && this._actEdit && this._actDirty && !(await this._actSave(this._actHub))) { this._closeAsk = false; this._redraw(); return; }
    this._closeAsk = false;
    if (act === "stay") { this._redraw(); return; }
    if (act === "cancel") this._cancelAsk = true;
    else if (act === "cancelno") this._cancelAsk = false;
    else if (act === "cancelyes") {
      this._cancelAsk = false;
      this._actClose();
      this._editMode = null; this._retPage = null;
      const back = await this._discard();
      // The effective key routing and setup come from the integration: fetch them again when the cancelled edit had changed them.
      if (back.includes("routing") || back.includes("setupEdit")) this._loadInfo();
    } else if (act === "keep") { if (this._editMode === "actions") await this._actFlush(); this._editMode = null; this._snapEnd(); this._cancelAsk = false; this._retPage = null; }
    else if (act === "back") {
      if (this._editMode === "actions") await this._actFlush();
      this._cancelAsk = false;
      this._editMode = "settings"; this._spage = this._retPage; this._retPage = null;
    } else {
      if (!this._edit) {
        if (!this._infoReady()) { this._retNext = null; this._winSet(this._hubSel, null); this._notice("saveWait"); this._loadInfo({ soft: true }); return; }
        this._snapStart();
      }
      this._retPage = this._retNext || null; this._retNext = null;
      this._editMode = act; this._winSet(this._hubSel, null);
      if (act === "settings") { this._spage = page; this._sroom = null; this._rsub = null; this._cancelAsk = false; }
    }
    // Leaving or entering a mode: no device page of the network devices stays open (it starts at its overview).
    if (act !== "cancel" && act !== "cancelno") { this._ddPage = null; this._iconOpen = null; }
    this._redraw();
  },

  // Is there anything to keep or to discard? An action that is being edited counts too.
  _leaveDirty() { return this._setChanged() || !!(this._actEdit && this._actDirty); },

  // The question of the close cross, pinned under the title of every page of the edit mode; a tap beside it or Esc = go on.
  _closeAskHtml(t) {
    return `<div class="closeask" role="alertdialog" aria-label="${esc(t.closeAsk)}"><div class="askq">${esc(t.closeAsk)}</div>
      <div class="editrow"><button type="button" class="editcancel" data-edit="cancelyes"><ha-icon icon="mdi:undo-variant"></ha-icon><span>${esc(t.cancelDo)}</span></button><button type="button" class="editdone" data-edit="keep"><ha-icon icon="mdi:check"></ha-icon><span>${esc(t.keepBtn)}</span></button></div>
      <div class="editrow"><button type="button" class="editcancel" data-edit="stay"><span>${esc(t.closeStay)}</span></button></div></div>`;
  },

  // Moves inside the settings: a new page, then back to the top of the card when its head scrolled out of sight. Nothing is saved or discarded here.
  _setGo(patch) {
    Object.assign(this, patch);
    this._cancelAsk = false; this._closeAsk = false; this._ddPage = null; this._iconOpen = null; this._ngEdit = null; this._ngErr = "";
    this._rerender();
    try { if (this.getBoundingClientRect().top < 0) this.scrollIntoView({ block: "start" }); } catch (e) { /* no layout */ }
  },

  // Events of the settings mode.
  _bindSettings(root) {
    if (this._edit) { this._applyTips(root); this._applyLocks(root); this._bindEntPick(root); this._bindRouting(root); this._bindSetup(root); this._bindNg(root, this._hubs().find((x) => x.id === this._hubSel) || this._hubs()[0]); }
    root.querySelector("input[data-hubname]")?.addEventListener("change", (e) => this._saveSettings({ names: { ...(this._settings().names || {}), [e.target.dataset.hub]: e.target.value.trim() } }));
    root.querySelectorAll("input[data-offrel]").forEach((i) => i.addEventListener("change", () => this._saveSettings({ offRelated: { ...(this._settings().offRelated || {}), [i.dataset.hub]: i.checked } })));
    root.querySelector("input[data-hubvis]")?.addEventListener("change", (e) => {
      const hid = new Set(this._settings().hiddenHubs || []);
      if (e.target.checked) hid.delete(e.target.dataset.hub); else hid.add(e.target.dataset.hub);
      this._saveSettings({ hiddenHubs: [...hid] });
    });
    root.querySelectorAll(".linkbox").forEach((box) => box.addEventListener("change", () => this._saveLink(box)));
    root.querySelector("select[data-remview]")?.addEventListener("change", (e) => { const m = Number(e.target.value); if (!m) this._viewForget(); this._saveSettings({ rememberView: m }); });
    PLATZ_KEYS.forEach((key) => root.querySelector(settingControl(key))?.addEventListener("change", (e) => this._fitSave(key, SETTINGS[key].values ? e.target.value : e.target.checked)));
    // Every other choice of the table; the switches (data-setting) follow below.
    Object.entries(SETTINGS).filter(([, o]) => o.values && !o.own).forEach(([key, o]) => root.querySelector(settingControl(key))?.addEventListener("change", (e) => this._saveSettings({ [key]: o.number ? Number(e.target.value) : e.target.value })));
    root.querySelectorAll("details[data-adv]").forEach((d) => d.addEventListener("toggle", () => { this._advOpen = { ...(this._advOpen || {}), [d.dataset.adv]: d.open }; }));
    root.querySelectorAll("input[data-setting]").forEach((i) => i.addEventListener("change", () => this._saveSettings({ [i.dataset.setting]: i.checked })));
    root.querySelectorAll("[data-edit]").forEach((b) => b.addEventListener("click", () => this._onEdit(b.dataset.edit)));
    root.querySelectorAll("[data-spage]").forEach((b) => b.addEventListener("click", () => this._setGo({ _spage: b.dataset.spage, _sroom: null, _rsub: null })));
    root.querySelectorAll("[data-snav]").forEach((b) => b.addEventListener("click", () => {
      const s = navUp({ page: this._spage, room: this._sroom, sub: this._rsub }, this._hubs().length);
      this._setGo({ _spage: s.page, _sroom: s.room, _rsub: s.sub });
    }));
    root.querySelectorAll("[data-sroom]").forEach((b) => b.addEventListener("click", () => this._setGo({ _sroom: b.dataset.sroom, _hubSel: b.dataset.sroom, _rsub: null })));
    root.querySelectorAll("[data-rsub]").forEach((b) => b.addEventListener("click", () => this._setGo({ _rsub: b.dataset.rsub })));
    // "Tasten und Aktionen": the modes on the card; their back arrow returns to this page.
    root.querySelectorAll("[data-sgo]").forEach((b) => b.addEventListener("click", () => {
      const [mode, kind] = b.dataset.sgo.split(":");
      if (kind) this._favKind = kind;
      this._retNext = "keys";
      this._onEdit(mode);
    }));
    root.querySelectorAll("input[data-vis]").forEach((i) => i.addEventListener("change", () => this._saveHidden(i.dataset.hub)));
    root.querySelectorAll("[data-iconopen]").forEach((b) => b.addEventListener("click", () => { this._iconOpen = this._iconOpen === b.dataset.iconopen ? null : b.dataset.iconopen; this._rerender(); }));
    root.querySelectorAll("[data-iconpick]").forEach((b) => b.addEventListener("click", () => {
      const field = b.dataset.kind === "act" ? "activityIcons" : "deviceIcons";
      const all = JSON.parse(JSON.stringify(this._settings()[field] || {}));
      all[b.dataset.hub] = { ...(all[b.dataset.hub] || {}) };
      if (b.dataset.iconpick) all[b.dataset.hub][b.dataset.dev] = b.dataset.iconpick; else delete all[b.dataset.hub][b.dataset.dev];
      this._iconOpen = null;
      this._saveSettings({ [field]: all });
    }));
    // One look for the room shown: with "only this room" it is stored for the room, otherwise as the default skin.
    const applyLook = (hub, key) => {
      const rs = { ...(this._settings().roomSkins || {}) };
      if (rs[hub] !== undefined) { rs[hub] = key; this._saveSettings({ roomSkins: rs }); } else this._saveSettings({ skin: key });
    };
    root.querySelector("select[data-skin]")?.addEventListener("change", (e) => {
      const cur = this._skin();
      applyLook(this._hubSel, e.target.value === "scheme" ? (SCHEME_SKINS.includes(cur) ? cur : "dark") : e.target.value);
    });
    root.querySelector("select[data-palette]")?.addEventListener("change", (e) => applyLook(this._hubSel, e.target.value));
    root.querySelector("input[data-roomonly]")?.addEventListener("change", (e) => {
      const rs = { ...(this._settings().roomSkins || {}) };
      if (e.target.checked) rs[e.target.dataset.hub] = this._skin(); else delete rs[e.target.dataset.hub];
      this._saveSettings({ roomSkins: rs });
    });
  },
};

// Settings (0.44), the pages: main list with search and room, one page per activity and per device, the page of the room, "Advanced".
// What is where: settings-nav.js. Look, controls and events: settings-editor.js.
import { esc } from "../shared/util.js";
import { pageHead } from "../shared/head.js";
import { fmtText } from "../shared/i18n.js";
import { hubIcon } from "../shared/hubs.js";
import { SETTINGS } from "../shared/settings-table.js";
import { roomMenuHtml, stoneHtml, stoneIco } from "../shared/roomswitch.js";
import { SETTINGS_MAP, entryOf, markSelector, navUp, searchHit, searchSettings, settingsList } from "./settings-nav.js";

export const settingsPagesMixin = {
  // The activity or device whose page is open (null when it is gone meanwhile).
  _setItem(h) {
    const p = this._spage, n = this._sitem;
    return n && ((p === "acts" && this._setActs(h).includes(n)) || (p === "devs" && this._devicesOf(h.id)[n])) ? n : null;
  },

  // Both parts are always there: a wide card shows them side by side, a narrow one only the list or only the page (CSS).
  _setPage(h, t) {
    const p = this._spage || "acts";      // beside the list of a wide card a page is always open
    const item = this._setItem(h);
    this._sIdx = null;
    // A redraw while someone types into the search keeps the field and the caret.
    const old = this.shadowRoot?.activeElement;
    if (old?.matches?.("[data-setq]")) this._sCaret = old.selectionStart;
    return `<div class="editbox edset"><div class="setg ${this._spage ? "" : "nopage"} ${item ? "sub" : ""}">
      <div class="setl">${this._setLeftHtml(h, t)}</div>
      <div class="setr ${p === "info" ? "infoarea" : ""}">${this._setHead(t, h, p, item)}${this._setBody(h, t, p, item)}</div></div></div>`;
  },

  _setHead(t, h, p, item) {
    const room = ["acts", "devs", "room", "adv"].includes(p) && this._hubs().length > 1 ? ` <small>· ${esc(h.name)}</small>` : "";
    return pageHead(`${esc(item || t[entryOf(p)?.title] || "")}${room}`, { back: { attr: 'data-snav="up"', label: t.navBack }, close: { attr: 'data-edit="off"', label: t.winClose } });
  },

  // The content of one page.
  _setBody(h, t, p, item) {
    const hint = t.tabHints?.[p] ? `<div class="ehint tabhint">${esc(t.tabHints[p])}</div>` : "";
    const make = {
      acts: () => (item ? this._setActHtml(h, t, item) : this._setActsHtml(h, t)),
      devs: () => (item ? this._setDevHtml(h, t, item) : this._setDevsHtml(h, t)),
      room: () => this._setRoomHtml(h, t),
      adv: () => `${this._ngConnHtml(h, t)}${this._sourcesInfoHtml(h, t)}<div class="esec">${this._grp("", this._swRow(t.ddSuggestShow, "data-ddsugon", !this._ddSuggest().off))}</div>`,
      look: () => this._setLookHtml(h, t),
      behave: () => this._setBehaveHtml(t),
      keys: () => this._setKeysHtml(t),
      profiles: () => this._profilesEdit(t),
      security: () => this._setSecHtml(t),
      info: () => `<div class="esec">${this._grp("", this._optRow(t, "trafficLog"))}</div>${this._infoArea(h, t)}`,
    }[p];
    return hint + (make ? make() : "");
  },

  // ---- The list
  _setLeftHtml(h, t) {
    const q = this._sq || "";
    const min = q && this._sMin ? ` style="min-height:${this._sMin}px"` : "";
    return `${pageHead(esc(t.editSettings), { close: { attr: 'data-edit="off"', label: t.winClose } })}
      <div class="ssearch"><ha-icon icon="mdi:magnify"></ha-icon><input type="search" data-setq autocomplete="off" autocapitalize="off" spellcheck="false" enterkeyhint="search" placeholder="${esc(t.setSearch)}" aria-label="${esc(t.setSearch)}" value="${esc(q)}"><button type="button" class="phbtn" data-setqx title="${esc(t.setSearchClear)}" aria-label="${esc(t.setSearchClear)}" ${q ? "" : "hidden"}><ha-icon icon="mdi:close"></ha-icon></button></div>
      <div class="sres"${min}>${q ? this._setHitsHtml(h, t) : this._setListHtml(h, t)}</div>`;
  },

  _setListHtml(h, t) {
    const m = settingsList({ admin: this._hass?.user?.is_admin !== false, profiles: this._prof() });
    const cur = this._spage || "acts";
    const names = { acts: () => this._setActs(h).join(", "), devs: () => Object.keys(this._devicesOf(h.id)).join(", ") };
    const row = (e) => this._linkRow(`data-spage="${e.id}" ${e.id === cur ? 'aria-current="page"' : ""}`, e.icon, t[e.title], names[e.id]?.() || fmtText(t[e.info] || "", e.infoArgs || []), `setrow ${e.id === cur ? "cur" : ""}`);
    let foot;
    if (this._cancelAsk) {
      foot = `<div class="askq">${esc(t.cancelAsk)}</div><div class="editrow"><button type="button" class="editdone warn" data-edit="cancelyes"><ha-icon icon="mdi:delete-outline"></ha-icon><span>${esc(t.cancelDo)}</span></button><button type="button" class="editcancel" data-edit="cancelno"><span>${esc(t.cancelBack)}</span></button></div>`;
    } else {
      const discard = this._setChanged() ? `<button type="button" class="editcancel" data-edit="cancel" title="${esc(t.cancelTip)}"><ha-icon icon="mdi:undo-variant"></ha-icon><span>${esc(t.cancelDo)}</span></button>` : "";
      foot = `<div class="editrow">${discard}<button type="button" class="editdone" data-edit="keep"><ha-icon icon="mdi:check"></ha-icon><span>${esc(t.keepBtn)}</span></button></div>`;
    }
    return `${this._setRoomSwitch(h, t)}<div class="hubrows">${m.room.map(row).join("")}</div>
      <div class="etitle scard">${esc(t.setCard)}</div><div class="hubrows stwo">${m.card.map(row).join("")}</div><div class="setbtns">${foot}</div>`;
  },

  // The room the first group belongs to; with several rooms the same button and menu as on the card.
  _setRoomSwitch(h, t) {
    const hubs = this._hubs();
    if (hubs.length < 2) return `<div class="sroom"><div class="etitle">${esc(h.name)}</div></div>`;
    const ico = (x) => stoneIco({ icon: hubIcon({ icon: x.areaIcon }, x.name) });
    const off = new Set(this._settings().hiddenHubs || []);
    const menu = this._hubMenuOpen ? roomMenuHtml(hubs.map((x) => ({ id: x.id, name: x.name, on: x.id === h.id, ico: ico(x),
      sub: off.has(x.id) ? t.roomHiddenInfo : fmtText(t.roomRowInfo, [this._setActs(x).length, Object.keys(this._devicesOf(x.id)).length]) }))) : "";
    return `<div class="sroom"><div class="etitle">${esc(t.setRoom)}</div>${stoneHtml({ name: h.name, ico: ico(h) }, { label: t.rooms, open: this._hubMenuOpen, withName: true })}${menu}</div>`;
  },

  // ---- Activities and devices: a list, then one page with everything about the one chosen
  _setActsHtml(h, t) {
    const off = this._hidden(h.id), acts = this._setActs(h);
    const row = (n) => {
      const devs = [...new Set(Object.values(this._roles(h.id, n) || {}).filter((d) => d && d !== "-"))].join(", ") || t.actNoDev;
      return this._linkRow(`data-sitem="${esc(n)}"`, this._actIcon(h.id, n), n, off.has(n) ? `${t.roomHiddenInfo} · ${devs}` : devs, "setrow");
    };
    return acts.length ? `<div class="hubrows">${acts.map(row).join("")}</div>` : `<div class="ehint">${t.routingNoActs}</div>`;
  },

  _setActHtml(h, t, n) {
    const shown = h.list.includes(n) ? this._swRow(t.actShown, `data-vis data-hub="${esc(h.id)}" data-act="${esc(n)}"`, !this._hidden(h.id).has(n)) : "";
    return `<div class="esec">${this._iconPicker(h.id, n, t, "act")}${this._grp("", shown + this._mpEditHtml(h, t, n))}</div>
      ${this._routingEdit(h, t, n)}${this._setupEdit(h, t, n)}${this._advFold("link", t, this._linkEdit(h, t, n), { title: t.linkFold })}`;
  },

  _setDevsHtml(h, t) {
    if (!this._dd) this._ddLoad();
    const links = this._ddLinks()[h.id] || {}, info = this._dd?.hubs?.[h.id] || {};
    const about = (d) => {
      const ent = links[d]?.entity;
      if (ent) return fmtText(this._dd && !this._ddLive(h, d) ? t.devLinkDown : t.devLinked, [this._ddName(ent)]);
      return info[d]?.suggest ? fmtText(t.ddSuggest, [this._ddName(info[d].suggest)]) : t.devIrOnly;
    };
    const devs = Object.keys(this._devicesOf(h.id));
    return devs.length ? `<div class="hubrows">${devs.map((d) => this._linkRow(`data-sitem="${esc(d)}"`, this._deviceIcon(d, h.id), d, about(d), "setrow")).join("")}</div>` : `<div class="ehint">${t.setNoDevs}</div>`;
  },

  _setDevHtml(h, t, d) {
    if (!this._dd) this._ddLoad();
    return `<div class="esec" data-hub="${esc(h.id)}">${this._iconPicker(h.id, d, t)}${this._dd ? this._ddLineHtml(h, t, d) : `<div class="ehint">${t.ddLoading}</div>`}</div>${this._dd ? this._ddPageHtml(h, t, d) : ""}`;
  },

  _setRoomHtml(h, t) {
    const shown = !(this._settings().hiddenHubs || []).includes(h.id);
    return `<div class="esec">${this._grp("", `
        <label class="erow"><span>${t.hubName}</span><input type="text" data-hubname data-hub="${esc(h.id)}" value="${esc(h.name)}"></label>
        ${this._swRow(t.hubShown, `data-hubvis data-hub="${esc(h.id)}"`, shown)}
        ${this._swRow(t.offRelated, `data-offrel data-hub="${esc(h.id)}"`, !!this._settings().offRelated?.[h.id])}`)}</div>`;
  },

  // ---- Search
  // Everything the settings hold for the room shown (plus the names of the other rooms' activities and devices). A setting is offered
  // only when its page really shows it now, so the conditions of the pages (skin, admin, linked device) are not repeated here.
  _setIndex(h, t) {
    const out = [], html = {}, many = this._hubs().length > 1;
    const page = (p, item) => (html[`${p}|${item || ""}`] ??= this._setBody(h, t, p, item));
    const name = (key, m) => t[m.title || SETTINGS[key]?.label] || "";
    const keys = Object.entries(SETTINGS_MAP);
    const words = (key) => t.searchWords?.[key] || "";
    const list = settingsList({ admin: this._hass?.user?.is_admin !== false, profiles: this._prof() });
    const items = (x, kind) => (kind === "act" ? this._setActs(x) : Object.keys(this._devicesOf(x.id)));
    const icon = (x, kind, n) => (kind === "act" ? this._actIcon(x.id, n) : this._deviceIcon(n, x.id));
    for (const [p, kind] of [["acts", "act"], ["devs", "dev"]]) {
      const title = t[entryOf(p).title];
      for (const n of items(h, kind)) {
        out.push({ title: n, path: title, icon: icon(h, kind, n), go: { page: p, item: n } });
        for (const [key, m] of keys) if (m.item === kind && m.title && (kind === "act" || page(p, n).includes(m.mark))) out.push({ title: name(key, m), path: `${title} › ${n}`, words: words(key), icon: icon(h, kind, n), go: { page: p, item: n, mark: m.mark } });
      }
    }
    for (const e of [...list.room.slice(2), ...list.card]) {
      const title = t[e.title];
      out.push({ title, path: e.id === "room" || e.id === "adv" ? (many ? h.name : t.setRoom) : t.setCard, icon: e.icon, go: { page: e.id } });
      for (const [key, m] of keys) if (m.page === e.id && !m.item && name(key, m) && name(key, m) !== title && page(e.id).includes(m.mark)) out.push({ title: name(key, m), path: title, words: words(key), icon: e.icon, go: { page: e.id, mark: m.mark } });
    }
    for (const x of this._hubs()) if (x.id !== h.id) for (const [p, kind] of [["acts", "act"], ["devs", "dev"]]) for (const n of items(x, kind)) out.push({ title: n, path: `${x.name} › ${t[entryOf(p).title]}`, icon: icon(x, kind, n), go: { page: p, item: n, hub: x.id } });
    return out;
  },

  _setHitsHtml(h, t) {
    this._sIdx = this._sIdx || this._setIndex(h, t);
    // A few hits fit where the list was; more words narrow the rest down.
    const all = searchSettings(this._sIdx, this._sq), max = this._sMax || 8;
    this._sHits = all.slice(0, max);
    const mark = (s) => { const m = searchHit(s, this._sq); return m ? `${esc(s.slice(0, m[0]))}<mark>${esc(s.slice(m[0], m[0] + m[1]))}</mark>${esc(s.slice(m[0] + m[1]))}` : esc(s); };
    if (!this._sHits.length) return `<div class="ehint" role="status">${esc(t.setSearchNone)}</div>`;
    return `<div class="hubrows">${this._sHits.map((e, i) => `<button type="button" class="hubrow setrow" data-shit="${i}"><ha-icon icon="${esc(e.icon)}"></ha-icon><span><b>${mark(e.title)}</b><small>${esc(e.path)}</small></span><i aria-hidden="true">&rsaquo;</i></button>`).join("")}</div>${all.length > max ? `<div class="ehint">${esc(fmtText(t.setSearchMore, [all.length - max]))}</div>` : ""}`;
  },

  // Opens a page; with `mark` the option found by the search is brought into view and framed for a moment.
  _setOpen(page, item = null, { hub = null, mark = null } = {}) {
    this._setGo({ _spage: page, _sitem: item, ...(hub ? { _hubSel: hub } : {}) });
    if (!mark) return;
    const el = this.shadowRoot?.querySelector(".setr")?.querySelector(markSelector(mark));
    if (!el) return;
    for (let d = el.closest("details"); d; d = d.parentElement?.closest("details")) d.open = true;
    const box = el.closest(".erow, .iconrow, .hubrow") || (el.matches("[data-hide-app], [data-hide-key]") ? el.closest(".cells") : null) || el;
    box.classList.add("shit");
    requestAnimationFrame(() => box.scrollIntoView({ block: "center" }));
  },

  _bindSetPages(root) {
    const inp = root.querySelector("[data-setq]");
    if (!inp) return;
    const hub = () => this._hubs().find((x) => x.id === this._hubSel) || this._hubs()[0];
    const res = root.querySelector(".sres"), x = root.querySelector("[data-setqx]");
    const bindHits = () => root.querySelectorAll("[data-shit]").forEach((b) => b.addEventListener("click", () => { const g = this._sHits[Number(b.dataset.shit)]?.go; if (g) this._setOpen(g.page, g.item || null, g); }));
    const fit = () => { while (this._sMin && res.offsetHeight > this._sMin && this._sMax > 3) { this._sMax--; res.innerHTML = this._setHitsHtml(hub(), this._t()); } };
    // Only the results are drawn while typing. The space of the list stays, so the card does not jump under the field.
    const search = () => {
      if (!this._sq && inp.value) this._sMin = res.offsetHeight;
      this._sq = inp.value;
      x.hidden = !this._sq;
      if (!this._sq.trim()) { this._sq = ""; this._rerender(); return; }
      res.style.minHeight = `${this._sMin || 0}px`;
      this._sMax = 8;
      res.innerHTML = this._setHitsHtml(hub(), this._t());
      fit();
      bindHits();
      this._segNames(root);
    };
    inp.addEventListener("input", search);
    inp.addEventListener("keydown", (e) => { if (e.key === "Enter") root.querySelector("[data-shit]")?.click(); });
    x.addEventListener("click", () => { inp.value = ""; this._sCaret = 0; search(); });
    if (this._sq) fit();
    bindHits();
    if (this._sCaret != null) { const at = this._sCaret; this._sCaret = null; inp.focus({ preventScroll: true }); try { inp.setSelectionRange(at, at); } catch (e) { /* not focusable yet */ } }
    root.querySelectorAll("[data-spage]").forEach((b) => b.addEventListener("click", () => this._setOpen(b.dataset.spage)));
    root.querySelectorAll("[data-sitem]").forEach((b) => b.addEventListener("click", () => this._setOpen(this._spage || "acts", b.dataset.sitem)));
    root.querySelectorAll("[data-snav]").forEach((b) => b.addEventListener("click", () => {
      const s = navUp({ page: this._spage, item: this._setItem(hub()) });
      if (this._spage === "devs" && this._dd) this._ddLoad(true);
      this._setOpen(s.page, s.item);
    }));
  },
};

// Mode "Anpassen" of the favourites editor (0.28): the keys of a device page get their own order, names, symbols,
// inserted elements (break, gap, line, title) and section titles. Nothing is marked at first; a tap marks a key, an
// element or a section title and a bar at the bottom offers what can be done with it. The commands a key sends never change.
import { MARK, ITEM_TYPES, isItem, itemId, moveEntry, insertEntry, removeEntry, newItemId, cloneEdit, tidy, resetSection, keyName } from "../shared/keyedit.js";
import { esc } from "../shared/util.js";
import { keyIcon, prettyCommand } from "../shared/commands.js";
import { ACTION_ICONS, ACTIVITY_ICONS } from "../shared/icons.js";

const SEC = "sec:";

export const keyEditMixin = {
  _kEdit(hub, dev) { return this._settings().keyEdit?.[hub]?.[dev] || {}; },
  _kLabel(hub, dev, c) { return keyName(this._kEdit(hub, dev), c, prettyCommand(c)); },
  _kIcon(hub, dev, c, overrides) { return this._kEdit(hub, dev).icons?.[c] || keyIcon(c, overrides, dev); },
  _kOverrides() { return { ...(this._settings().keyIcons || {}), ...(this._config.key_icons || {}) }; },
  _kIsSel(hub, dev, entry) { const s = this._ksel; return !!s && s.hub === hub && s.dev === dev && s.entry === entry; },

  // Title of a section: own name (empty = no title) or the original; in the editor a tap marks it.
  _kTitleHtml(hub, dev, sid, label, t) {
    const own = this._kEdit(hub, dev).sections?.[sid];
    const text = own !== undefined ? own : label;
    const on = this._orderMode();
    if (!text && !on) return "";
    const sel = on && this._kIsSel(hub, dev, SEC + sid) ? "ksel" : "";
    const attrs = on ? `data-ksec="${esc(sid)}" data-label="${esc(label)}" data-hub="${esc(hub)}" data-device="${esc(dev)}"` : "";
    return `<span class="dname ${on ? "ksec" : ""} ${text ? "" : "empty"} ${sel}" ${attrs}>${esc(text || t.kNoTitle)}</span>`;
  },

  // An inserted element: break, gap, line, title or line with title. Break and gap show their name only in the editor.
  _kItemHtml(hub, dev, sid, entry, it, t) {
    if (!it) return "";
    const id = itemId(entry);
    const ed = this._edit;
    const sel = this._kIsSel(hub, dev, entry) ? "ksel" : "";
    const word = esc(t.kItems[it.type] || it.type);
    const title = `<span class="kt">${esc(it.text || (ed ? t.kEmptyText : ""))}</span>`;
    const inner = { break: ed ? `<span class="kl">↵ ${word}</span>` : "", gap: ed ? `<span class="kl">${word}</span>` : "", line: `<i class="kln"></i>`,
      title, linetitle: `${title}<i class="kln"></i>` }[it.type];
    return `<div class="kitem k-${it.type} ${ed ? "ked" : ""} ${sel}" data-kitem="${esc(id)}" data-hub="${esc(hub)}" data-device="${esc(dev)}" data-sid="${esc(sid)}">${inner}</div>`;
  },

  // The draft of the edit mask: nothing is stored before the tick is pressed, the cross throws it away.
  _kDraftOf(s) {
    const e = this._kEdit(s.hub, s.dev);
    if (s.entry.startsWith(SEC)) { const own = e.sections?.[s.entry.slice(SEC.length)]; return { name: own ?? "", hidden: own === "" }; }
    if (isItem(s.entry)) { const it = e.items?.[itemId(s.entry)] || {}; return { type: it.type || "title", text: it.text || "" }; }
    return { name: e.names?.[s.entry] || "", icon: this._kIcon(s.hub, s.dev, s.entry, this._kOverrides()) || "" };
  },

  _kIconCell(ic, cur) { return `<button type="button" class="mini txt kic ${ic === cur ? "sel" : ""}" data-kipick="${esc(ic)}" title="${esc(ic)}"><ha-icon icon="${esc(ic)}"></ha-icon></button>`; },

  // The symbol list of Home Assistant (loaded once); until it is there the search finds the symbols this card knows.
  _mdiNames() {
    if (this._mdiList === undefined) {
      this._mdiList = null;
      fetch("/static/mdi/iconList.json").then((r) => (r.ok ? r.json() : [])).then((l) => { this._mdiList = (Array.isArray(l) ? l : []).map((x) => (x.name ? `mdi:${x.name}` : "")).filter(Boolean); }).catch(() => { this._mdiList = []; });
    }
    const known = new Set([...(this._mdiList || [])]);
    ACTION_ICONS.forEach(([i]) => known.add(i));
    Object.values(ACTIVITY_ICONS).forEach((i) => known.add(i));
    return [...known];
  },

  _kIconResults(q, cur, t) {
    const query = q.trim().toLowerCase().replace(/^mdi:/, "");
    if (!query) return "";
    const hits = this._mdiNames().filter((i) => i.slice(4).includes(query)).sort((x, y) => x.length - y.length).slice(0, 36);
    const direct = /^[a-z0-9-]+$/.test(query) && !hits.includes(`mdi:${query}`) ? `<button type="button" class="mini txt kdirect" data-kipick="mdi:${esc(query)}"><ha-icon icon="mdi:${esc(query)}"></ha-icon><span>${esc(t.kIconDirect.replace("{0}", `mdi:${query}`))}</span></button>` : "";
    return `<div class="kigrid">${hits.map((i) => this._kIconCell(i, cur)).join("")}</div>${direct}${!hits.length && !direct ? `<div class="ehint">${esc(t.kIconNone)}</div>` : ""}`;
  },

  // The bar at the bottom of the editor: what can be done with the marked key, element or title.
  _kBarHtml(t) {
    if (!this._orderMode()) { this._ksel = null; this._kMode = null; this._kDraft = null; return ""; }
    const s = this._ksel;
    if (!s) return "";
    const sec = s.entry.startsWith(SEC);
    const item = isItem(s.entry);
    const btn = (act, icon, label, on = false) => `<button class="mini txt kb ${act === "edit" ? "" : "ico"} ${on ? "sel" : ""}" data-kact="${act}" title="${esc(label)}"><ha-icon icon="${esc(icon)}"></ha-icon><span>${esc(label)}</span></button>`;
    const rev = (what, show) => `<button type="button" class="mini ic krev" data-krev="${what}" title="${esc(t.kRevert)}" ${show ? "" : "hidden"}><ha-icon icon="mdi:undo-variant"></ha-icon></button>`;
    const move = sec ? "" : btn("left", "mdi:chevron-left", t.kLeft) + btn("right", "mdi:chevron-right", t.kRight) + (s.fav ? "" : btn("before", "mdi:table-column-plus-before", t.kBefore, this._kMode === "ins-1") + btn("after", "mdi:table-column-plus-after", t.kAfter, this._kMode === "ins1"));
    const orig = sec ? (s.label || "") : item ? "" : prettyCommand(s.entry);
    const e = this._kEdit(s.hub, s.dev);
    const own = sec ? e.sections?.[s.entry.slice(SEC.length)] : item ? "" : e.names?.[s.entry];
    const shown = sec ? (own !== undefined ? own : orig) : item ? (t.kItems[e.items?.[itemId(s.entry)]?.type] || "") : (own || orig);
    const was = !item && shown !== orig ? ` <small>${esc(t.kOrig.replace("{0}", orig || t.kNoTitle))}</small>` : "";
    const head = `<div class="ksel-name">${sec ? esc(t.kSection) + ": " : ""}${esc(shown || t.kNoTitle)}${was}</div>`;
    let panel = "";
    if (this._kMode === "ins-1" || this._kMode === "ins1") {
      panel = `<div class="krow kins">${ITEM_TYPES.map((k) => `<button class="mini txt kb" data-kins="${k}">${esc(t.kItems[k])}</button>`).join("")}</div>`;
    } else if (this._kMode === "edit") {
      const d = (this._kDraft ||= this._kDraftOf(s));
      const done = `<div class="krow kok"><button class="editcancel" data-kact="cancel" title="${esc(t.kCancel)}"><ha-icon icon="mdi:close"></ha-icon><span>${esc(t.kCancel)}</span></button><button class="editdone" data-kact="ok" title="${esc(t.kOk)}"><ha-icon icon="mdi:check"></ha-icon><span>${esc(t.kOk)}</span></button></div>`;
      if (sec) {
        panel = `<label class="erow"><span>${t.kSecName}</span><input type="text" data-ksecname maxlength="60" value="${esc(d.name)}" placeholder="${esc(s.label || "")}">${rev("name", d.name !== "" || (d.hidden && !d.reset))}</label>
          <div class="krow"><button class="mini txt kb" data-kact="hidetitle">${t.kHideTitle}</button><button class="mini txt kb warn" data-kact="resetsec">${t.kResetSec}</button></div>${done}`;
      } else if (item) {
        panel = `<div class="krow ktype">${ITEM_TYPES.map((k) => `<button class="mini txt kb ${d.type === k ? "sel" : ""}" data-ktype="${k}">${esc(t.kItems[k])}</button>`).join("")}</div>
          ${["title", "linetitle"].includes(d.type) ? `<label class="erow"><span>${t.kText}</span><input type="text" data-ktext maxlength="60" value="${esc(d.text)}"></label>` : ""}
          <div class="krow"><button class="mini txt kb warn" data-kact="delete"><ha-icon icon="mdi:delete-outline"></ha-icon><span>${t.kDelete}</span></button></div>${done}`;
      } else {
        const oi = keyIcon(s.entry, this._kOverrides(), s.dev) || "";
        panel = `<label class="erow"><span>${t.kName}</span><input type="text" data-kname maxlength="60" value="${esc(d.name)}" placeholder="${esc(orig)}">${rev("name", !!d.name && d.name !== orig)}</label>
          <div class="erow kirow"><span>${t.kIcon}</span><span class="kiprev"><ha-icon icon="${esc(d.icon || oi || "mdi:help-circle-outline")}" data-kiprev></ha-icon></span>${rev("icon", d.icon !== oi)}</div>
          <input type="search" class="kisearch" data-kisearch placeholder="${esc(t.kIconSearch)}" autocomplete="off" spellcheck="false">
          <div class="kires" data-kires></div>${done}`;
      }
    }
    return `<div class="kbar">${head}<div class="krow">${move}${this._kMode === "edit" ? "" : btn("edit", "mdi:pencil", t.kEdit)}</div>${panel}</div>`;
  },

  // Hint line of the mode with the button that takes all adaptations of the shown device back.
  _kResetDevHtml(hub, dev, t) {
    if (!this._orderMode() || !dev) return "";
    const has = !!this._settings().keyEdit?.[hub]?.[dev] || !!this._settings().keyOrder?.[hub]?.[dev]?.length;
    return has ? `<button class="kb warn kresetdev" data-kresetdev data-hub="${esc(hub)}" data-device="${esc(dev)}">${t.kResetDev}</button>` : "";
  },

  _kSelect(sel) {
    const same = this._ksel && this._ksel.entry === sel.entry && this._ksel.hub === sel.hub && this._ksel.dev === sel.dev;
    this._ksel = same ? null : sel;
    this._kMode = null; this._kDraft = null;
    this._rerender();
  },

  _kSelectKey(b) {
    this._kSelect({ hub: b.dataset.hub, dev: b.dataset.device, entry: b.dataset.cmd, sid: b.dataset.sid || "", fav: !!b.closest(".block.favs") });
  },

  // Entries of the section of the marked key in the order shown now.
  _kSeq(s) {
    const root = this.shadowRoot;
    const cells = s.fav ? root.querySelector(".block.favs .cells") : [...root.querySelectorAll(".cells[data-cells]")].find((el) => el.dataset.cells === s.sid);
    return cells ? [...cells.querySelectorAll(":scope > [data-kentry], :scope > [data-kitem]")].map((el) => (el.dataset.kitem ? MARK + el.dataset.kitem : el.dataset.kentry)) : [];
  },

  async _kSave(hub, dev, change) {
    const all = JSON.parse(JSON.stringify(this._settings().keyEdit || {}));
    const edit = cloneEdit(all[hub]?.[dev]);
    change(edit);
    const next = tidy(edit);
    if (next) (all[hub] ||= {})[dev] = next;
    else if (all[hub]) { delete all[hub][dev]; if (!Object.keys(all[hub]).length) delete all[hub]; }
    await this._saveSettings({ keyEdit: all });
  },

  async _kMove(s, dir) {
    const seq = this._kSeq(s);
    const next = moveEntry(seq, s.entry, dir);
    if (next.join("\u0002") === seq.join("\u0002")) return;
    this._buzz?.();
    if (s.fav) {       // favourites of the device: their list is the order (in the activities too)
      const all = JSON.parse(JSON.stringify(this._settings().favorites || {}));
      const list = (all[s.hub] ||= {})[s.dev] || [];
      all[s.hub][s.dev] = [...next, ...list.filter((c) => !next.includes(c))];
      return this._saveSettings({ favorites: all });
    }
    return this._kSave(s.hub, s.dev, (e) => { (e.layout ||= {})[s.sid] = next; });
  },

  async _kInsert(s, dir, type) {
    const seq = this._kSeq(s);
    const e0 = this._kEdit(s.hub, s.dev);
    const id = newItemId(e0.items);
    const entry = MARK + id;
    await this._kSave(s.hub, s.dev, (e) => {
      (e.items ||= {})[id] = { type, text: "" };
      (e.layout ||= {})[s.sid] = insertEntry(seq, s.entry, entry, dir);
    });
    this._ksel = { ...s, entry, fav: false };
    this._kMode = ["title", "linetitle"].includes(type) ? "edit" : null; this._kDraft = null;
    this._rerender();
  },

  async _kResetSection(s) {
    const keys = this._kSeq({ ...s, fav: false, sid: s.entry.slice(SEC.length) }).filter((e) => !isItem(e));
    const sid = s.entry.slice(SEC.length);
    const all = JSON.parse(JSON.stringify(this._settings().keyEdit || {}));
    const next = resetSection(all[s.hub]?.[s.dev], sid, keys);
    if (next) (all[s.hub] ||= {})[s.dev] = next; else if (all[s.hub]) { delete all[s.hub][s.dev]; if (!Object.keys(all[s.hub]).length) delete all[s.hub]; }
    const order = JSON.parse(JSON.stringify(this._settings().keyOrder || {}));      // the older order (0.27) of that section
    if (order[s.hub]?.[s.dev]) { order[s.hub][s.dev] = order[s.hub][s.dev].filter((c) => !keys.includes(c)); if (!order[s.hub][s.dev].length) delete order[s.hub][s.dev]; if (!Object.keys(order[s.hub]).length) delete order[s.hub]; }
    this._ksel = null; this._kMode = null;
    await this._saveSettings({ keyEdit: all, keyOrder: order });
  },

  async _kResetDevice(hub, dev) {
    const all = JSON.parse(JSON.stringify(this._settings().keyEdit || {}));
    if (all[hub]) { delete all[hub][dev]; if (!Object.keys(all[hub]).length) delete all[hub]; }
    const order = JSON.parse(JSON.stringify(this._settings().keyOrder || {}));
    if (order[hub]) { delete order[hub][dev]; if (!Object.keys(order[hub]).length) delete order[hub]; }
    this._ksel = null; this._kMode = null;
    await this._saveSettings({ keyEdit: all, keyOrder: order });
  },

  _bindKEdit(root) {
    if (!this._orderMode()) return;
    root.querySelectorAll("[data-ksec]").forEach((el) => el.addEventListener("click", () => this._kSelect({ hub: el.dataset.hub, dev: el.dataset.device, entry: SEC + el.dataset.ksec, sid: el.dataset.ksec, label: el.dataset.label, fav: false })));
    root.querySelectorAll("[data-kitem]").forEach((el) => el.addEventListener("click", () => this._kSelect({ hub: el.dataset.hub, dev: el.dataset.device, entry: MARK + el.dataset.kitem, sid: el.dataset.sid, fav: false })));
    root.querySelectorAll("[data-kresetdev]").forEach((b) => b.addEventListener("click", () => this._kResetDevice(b.dataset.hub, b.dataset.device)));
    const s = this._ksel;
    if (!s) return;
    const mdraft = () => (this._kDraft ||= this._kDraftOf(s));
    const leave = () => { this._kMode = null; this._kDraft = null; this._rerender(); };
    root.querySelectorAll("[data-kact]").forEach((b) => b.addEventListener("click", () => {
      const act = b.dataset.kact;
      if (act === "left") this._kMove(s, -1);
      else if (act === "right") this._kMove(s, 1);
      else if (act === "before" || act === "after") { const m = act === "before" ? "ins-1" : "ins1"; this._kMode = this._kMode === m ? null : m; this._kDraft = null; this._rerender(); }
      else if (act === "edit") { this._kMode = "edit"; this._kDraft = this._kDraftOf(s); this._rerender(); }
      else if (act === "cancel") leave();
      else if (act === "ok") this._kApply(s);
      else if (act === "delete") { this._ksel = null; this._kMode = null; this._kDraft = null; this._kSave(s.hub, s.dev, (e) => { const seq = e.layout?.[s.sid]; if (seq) e.layout[s.sid] = removeEntry(seq, s.entry); if (e.items) delete e.items[itemId(s.entry)]; }); }
      else if (act === "hidetitle") { this._kDraft = null; this._kMode = null; this._kSave(s.hub, s.dev, (e) => { (e.sections ||= {})[s.entry.slice(SEC.length)] = ""; }); }
      else if (act === "resetsec") { this._kDraft = null; this._kResetSection(s); }
    }));
    root.querySelectorAll("[data-kins]").forEach((b) => b.addEventListener("click", () => this._kInsert(s, this._kMode === "ins-1" ? -1 : 1, b.dataset.kins)));
    root.querySelectorAll("[data-ktype]").forEach((b) => b.addEventListener("click", () => { mdraft().type = b.dataset.ktype; this._rerender(); }));
    const typed = (sel, set) => { const el = root.querySelector(sel); el?.addEventListener("input", () => { set(el.value); const r = el.parentElement?.querySelector(".krev"); if (r) r.hidden = !this._kRevShown(s, r.dataset.krev); }); };
    typed("[data-kname]", (v) => { mdraft().name = v.trim(); });
    typed("[data-ksecname]", (v) => { mdraft().name = v.trim(); });
    typed("[data-ktext]", (v) => { mdraft().text = v.trim(); });
    root.querySelectorAll("[data-krev]").forEach((b) => b.addEventListener("click", () => {
      if (b.dataset.krev === "name") { mdraft().name = ""; mdraft().reset = true; }
      else mdraft().icon = keyIcon(s.entry, this._kOverrides(), s.dev) || "";
      this._rerender();
    }));
    const pick = (ic) => { mdraft().icon = ic; const p = root.querySelector("[data-kiprev]"); if (p) p.setAttribute("icon", ic); const r = root.querySelector(".krev[data-krev=icon]"); if (r) r.hidden = !this._kRevShown(s, "icon"); root.querySelectorAll("[data-kipick]").forEach((x) => x.classList.toggle("sel", x.dataset.kipick === ic)); };
    const results = (q) => { const box = root.querySelector("[data-kires]"); if (!box) return; box.innerHTML = this._kIconResults(q, mdraft().icon, this._t()); box.querySelectorAll("[data-kipick]").forEach((b) => b.addEventListener("click", () => pick(b.dataset.kipick))); };
    root.querySelector("[data-kisearch]")?.addEventListener("input", (ev) => results(ev.target.value));
  },

  _kRevShown(s, what) {
    const d = this._kDraft;
    if (!d) return false;
    if (what === "icon") return d.icon !== (keyIcon(s.entry, this._kOverrides(), s.dev) || "");
    return s.entry.startsWith(SEC) ? d.name !== "" || (d.hidden && !d.reset) : !!d.name && d.name !== prettyCommand(s.entry);
  },

  // The tick of the edit mask: stores the draft; fields equal to the original are not stored.
  async _kApply(s) {
    const d = this._kDraft;
    this._kMode = null; this._kDraft = null;
    if (!d) return this._rerender();
    if (s.entry.startsWith(SEC)) {
      const sid = s.entry.slice(SEC.length);
      return this._kSave(s.hub, s.dev, (e) => { if (d.name) (e.sections ||= {})[sid] = d.name; else if (!(d.hidden && !d.reset) && e.sections) delete e.sections[sid]; });
    }
    if (isItem(s.entry)) return this._kSave(s.hub, s.dev, (e) => { const it = e.items?.[itemId(s.entry)]; if (it) { it.type = d.type; it.text = ["title", "linetitle"].includes(d.type) ? d.text : ""; } });
    const oi = keyIcon(s.entry, this._kOverrides(), s.dev) || "";
    return this._kSave(s.hub, s.dev, (e) => {
      if (d.name && d.name !== prettyCommand(s.entry)) (e.names ||= {})[s.entry] = d.name; else if (e.names) delete e.names[s.entry];
      if (d.icon && d.icon !== oi && /^[a-z0-9-]+:[a-z0-9-]+$/.test(d.icon)) (e.icons ||= {})[s.entry] = d.icon; else if (e.icons) delete e.icons[s.entry];
    });
  },
};

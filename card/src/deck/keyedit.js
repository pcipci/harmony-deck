// Mode "Anpassen" of the favourites editor (0.28): the keys of a device page get their own order, names, symbols,
// inserted elements (break, gap, line, title) and section titles. Nothing is marked at first; a tap marks a key, an
// element or a section title and a bar at the bottom offers what can be done with it. The commands a key sends never change.
import { MARK, ITEM_TYPES, isItem, itemId, moveEntry, insertEntry, removeEntry, newItemId, cloneEdit, tidy, resetSection, keyName } from "../shared/keyedit.js";
import { esc } from "../shared/util.js";
import { keyIcon, prettyCommand } from "../shared/commands.js";

const SEC = "sec:";

export const keyEditMixin = {
  _kEdit(hub, dev) { return this._settings().keyEdit?.[hub]?.[dev] || {}; },
  _kLabel(hub, dev, c) { return keyName(this._kEdit(hub, dev), c, prettyCommand(c)); },
  _kIcon(hub, dev, c, overrides) { return this._kEdit(hub, dev).icons?.[c] || keyIcon(c, overrides, dev); },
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

  // The bar at the bottom of the editor: what can be done with the marked key, element or title.
  _kBarHtml(t) {
    if (!this._orderMode()) { this._ksel = null; this._kMode = null; return ""; }
    const s = this._ksel;
    if (!s) return "";
    const sec = s.entry.startsWith(SEC);
    const item = isItem(s.entry);
    const btn = (act, icon, label, on = false, extra = "") => `<button class="kb ${act === "edit" ? "" : "ico"} ${on ? "on" : ""}" data-kact="${act}" title="${esc(label)}" ${extra}><ha-icon icon="${icon}"></ha-icon><span>${esc(label)}</span></button>`;
    const move = sec ? "" : btn("left", "mdi:chevron-left", t.kLeft) + btn("right", "mdi:chevron-right", t.kRight) + (s.fav ? "" : btn("before", "mdi:table-column-plus-before", t.kBefore, this._kMode === "ins-1") + btn("after", "mdi:table-column-plus-after", t.kAfter, this._kMode === "ins1"));
    const name = sec ? (s.label || "") : item ? "" : this._kLabel(s.hub, s.dev, s.entry);
    const head = `<div class="ksel-name">${sec ? esc(t.kSection) : item ? esc(t.kItems[this._kEdit(s.hub, s.dev).items?.[itemId(s.entry)]?.type] || "") : esc(name)}</div>`;
    let panel = "";
    if (this._kMode === "ins-1" || this._kMode === "ins1") {
      panel = `<div class="krow kins">${ITEM_TYPES.map((k) => `<button class="kb" data-kins="${k}">${esc(t.kItems[k])}</button>`).join("")}</div>`;
    } else if (this._kMode === "edit") {
      const e = this._kEdit(s.hub, s.dev);
      if (sec) {
        const sid = s.entry.slice(SEC.length);
        panel = `<label class="erow"><span>${t.kSecName}</span><input type="text" data-ksecname maxlength="60" value="${esc(e.sections?.[sid] ?? "")}" placeholder="${esc(s.label || "")}"></label>
          <div class="krow"><button class="kb" data-kact="hidetitle">${t.kHideTitle}</button><button class="kb warn" data-kact="resetsec">${t.kResetSec}</button></div>`;
      } else if (item) {
        const it = e.items?.[itemId(s.entry)] || {};
        panel = `<div class="krow ktype">${ITEM_TYPES.map((k) => `<button class="kb ${it.type === k ? "on" : ""}" data-ktype="${k}">${esc(t.kItems[k])}</button>`).join("")}</div>
          ${["title", "linetitle"].includes(it.type) ? `<label class="erow"><span>${t.kText}</span><input type="text" data-ktext maxlength="60" value="${esc(it.text || "")}"></label>` : ""}
          <div class="krow"><button class="kb warn" data-kact="delete">${t.kDelete}</button></div>`;
      } else {
        panel = `<label class="erow"><span>${t.kName}</span><input type="text" data-kname maxlength="60" value="${esc(e.names?.[s.entry] || "")}" placeholder="${esc(prettyCommand(s.entry))}"></label>
          <label class="erow"><span>${t.kIcon}</span><input type="text" data-kicon maxlength="90" value="${esc(e.icons?.[s.entry] || "")}" placeholder="mdi:movie-open"></label>
          <div class="ehint">${esc(t.kOriginal.replace("{0}", s.entry))}</div>
          <div class="krow"><button class="kb warn" data-kact="resetkey">${t.kResetKey}</button></div>`;
      }
    }
    return `<div class="kbar">${head}<div class="krow">${move}${btn("edit", "mdi:pencil", t.kEdit, this._kMode === "edit")}</div>${panel}</div>`;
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
    this._kMode = null;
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
    this._kMode = ["title", "linetitle"].includes(type) ? "edit" : null;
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
    root.querySelectorAll("[data-kact]").forEach((b) => b.addEventListener("click", () => {
      const act = b.dataset.kact;
      if (act === "left") this._kMove(s, -1);
      else if (act === "right") this._kMove(s, 1);
      else if (act === "before" || act === "after") { const m = act === "before" ? "ins-1" : "ins1"; this._kMode = this._kMode === m ? null : m; this._rerender(); }
      else if (act === "edit") { this._kMode = this._kMode === "edit" ? null : "edit"; this._rerender(); }
      else if (act === "resetkey") this._kSave(s.hub, s.dev, (e) => { if (e.names) delete e.names[s.entry]; if (e.icons) delete e.icons[s.entry]; });
      else if (act === "delete") { this._ksel = null; this._kMode = null; this._kSave(s.hub, s.dev, (e) => { const seq = e.layout?.[s.sid]; if (seq) e.layout[s.sid] = removeEntry(seq, s.entry); if (e.items) delete e.items[itemId(s.entry)]; }); }
      else if (act === "hidetitle") this._kSave(s.hub, s.dev, (e) => { (e.sections ||= {})[s.entry.slice(SEC.length)] = ""; });
      else if (act === "resetsec") this._kResetSection(s);
    }));
    root.querySelectorAll("[data-kins]").forEach((b) => b.addEventListener("click", () => this._kInsert(s, this._kMode === "ins-1" ? -1 : 1, b.dataset.kins)));
    root.querySelectorAll("[data-ktype]").forEach((b) => b.addEventListener("click", () => this._kSave(s.hub, s.dev, (e) => { const it = e.items?.[itemId(s.entry)]; if (it) it.type = b.dataset.ktype; })));
    const field = (sel, change) => root.querySelector(sel)?.addEventListener("change", (ev) => change(ev.target.value.trim()));
    field("[data-kname]", (v) => this._kSave(s.hub, s.dev, (e) => { if (v) (e.names ||= {})[s.entry] = v; else if (e.names) delete e.names[s.entry]; }));
    field("[data-kicon]", (v) => this._kSave(s.hub, s.dev, (e) => { if (/^[a-z0-9-]+:[a-z0-9-]+$/.test(v)) (e.icons ||= {})[s.entry] = v; else if (e.icons) delete e.icons[s.entry]; }));
    field("[data-ktext]", (v) => this._kSave(s.hub, s.dev, (e) => { const it = e.items?.[itemId(s.entry)]; if (it) it.text = v; }));
    field("[data-ksecname]", (v) => this._kSave(s.hub, s.dev, (e) => { const sid = s.entry.slice(SEC.length); if (v) (e.sections ||= {})[sid] = v; else if (e.sections) delete e.sections[sid]; }));
  },
};

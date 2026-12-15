// Settings > Hub > "Verbindung": the NG connection of one hub (type, data source, status, access token, address).
// Backend: harmony_deck/ng_get (everyone), ng_set and ng_check (administrators). The token is NEVER returned by the backend and
// is never kept here: it exists only in the password field while it is open and is cleared after saving.
import { esc } from "../shared/util.js";
import { fmtText } from "../shared/i18n.js";

// status of the backend -> chip class (ok / warn / err / neutral) and the key of its text
const STATUS = {
  ok: ["ok", "ngStOk"], stale: ["warn", "ngStStale"], mismatch: ["err", "ngStMismatch"], same_host: ["warn", "ngStSameHost"],
  needs_token: ["warn", "ngStNeedsToken"], token_rejected: ["err", "ngStRejected"], unreachable: ["err", "ngStUnreachable"],
  none: ["neutral", "ngStNone"], disabled: ["neutral", "ngStDisabled"], pending: ["neutral", "ngStPending"],
};
const ICON = { ok: "mdi:check-circle-outline", warn: "mdi:alert-outline", err: "mdi:alert-circle-outline", neutral: "mdi:minus-circle-outline" };

export const ngChip = (status) => { const [cls, key] = STATUS[status] || STATUS.pending; return { cls, key, icon: ICON[cls] }; };

export const ngKindKey = (kind) => (kind === "ng" ? "ngKindNg" : kind === "logitech" || kind === "original" || kind === "none" ? "ngKindLogi" : "ngKindUnknown");

// The view of this hub in the answer of ng_get: the hub list of the card has no entry id, only the title (and address) of the Harmony entry.
export function ngPick(ng, meta) {
  if (meta?.entry_id && ng?.hubs?.[meta.entry_id]) return ng.hubs[meta.entry_id];
  const views = Object.values(ng?.hubs || {});
  const byTitle = views.filter((v) => v.title === meta?.name);
  if (byTitle.length > 1) return byTitle.find((v) => v.host === meta?.host) || byTitle[0];
  return byTitle[0] || null;
}

// Which rows and buttons are shown (pure; the page only renders what this says).
export function ngRules(view, admin) {
  const live = !!view && view.status !== "none";
  return {
    enriched: view?.status === "ok" || view?.status === "stale",
    token: !!view?.login_required,
    tokenButtons: !!admin && !!view?.login_required,
    hostButton: !!admin && !!view,
    check: !!admin && !!view,
    mismatch: view?.status === "mismatch",
    sameHost: Array.isArray(view?.same_host_as) ? view.same_host_as : [],
    live,
  };
}

export const ngErrKey = (code) => (code === "invalid_host" ? "ngErrHost" : code === "not_found" ? "ngErrNotFound" : "ngErrGeneric");

const btn = (act, icon, label, cls = "") => `<button type="button" class="hlink ngbtn ${cls}" data-ng="${act}"><ha-icon icon="${icon}"></ha-icon><span>${esc(label)}</span></button>`;
const row = (label, value, cls = "") => `<div class="nrow ${cls}"><span class="nl">${esc(label)}</span><div class="nv">${value}</div></div>`;

// o: {admin, edit ("token" | "delete" | "host" | ""), err (text), busy, loading, nameOf(title)}
export function ngHtml(view, t, o = {}) {
  if (!view) return `<div class="esec ngconn" data-t="misc"><div class="ehint">${esc(o.loading ? t.ngLoading : t.ngNoData)}</div></div>`;
  const rules = ngRules(view, o.admin);
  const chip = ngChip(view.status);
  const edit = o.edit || "";
  const dis = o.busy ? "disabled" : "";
  const mark = (b) => (o.busy ? b.replace("<button ", "<button disabled ") : b);
  const hints = [];
  if (rules.mismatch) hints.push(`<div class="ehint err">${esc(t.ngMismatchHint)}</div>`);
  if (rules.sameHost.length) hints.push(`<div class="ehint err">${fmtText(esc(t.ngSameHost), [esc(rules.sameHost.map((n) => (o.nameOf ? o.nameOf(n) : n)).join(", "))])}</div>`);
  const status = `<span class="stchip st-${chip.cls}"><ha-icon icon="${chip.icon}"></ha-icon><span>${esc(t[chip.key] || view.status)}</span></span>${hints.join("")}`;

  let token = "";
  if (!rules.token) token = row(t.ngToken, esc(t.ngTokenNone));
  else if (edit === "token" && rules.tokenButtons) {
    token = row(t.ngToken, `<input type="password" class="ngin" data-ngtoken autocomplete="new-password" autocapitalize="off" spellcheck="false" ${dis}>
      <div class="nact">${mark(btn("toksave", "mdi:shield-check-outline", t.ngSaveCheck))}${mark(btn("tokcancel", "mdi:close", t.cancel))}</div>`, "stack");
  } else if (edit === "delete" && rules.tokenButtons) {
    token = row(t.ngToken, `<span>${esc(t.ngDelAsk)}</span><div class="nact">${mark(btn("tokdelyes", "mdi:delete-outline", t.ngDelete))}${mark(btn("tokcancel", "mdi:close", t.cancel))}</div>`, "stack");
  } else {
    token = row(t.ngToken, `<span>${esc(view.has_token ? t.ngTokenSet : t.ngTokenUnset)}</span>${rules.tokenButtons ? `<div class="nact">${mark(btn("tokedit", "mdi:pencil-outline", t.ngChange))}${view.has_token ? mark(btn("tokdel", "mdi:delete-outline", t.ngDelete)) : ""}</div>` : ""}`, "stack");
  }

  let addr;
  if (edit === "host" && rules.hostButton) {
    addr = row(t.ngAddr, `<input type="text" class="ngin" data-nghost value="${esc(view.host_override || "")}" placeholder="${esc(view.host || "")}" autocomplete="off" autocapitalize="off" spellcheck="false" ${dis}>
      <div class="ehint">${esc(t.ngAddrHint)}</div><div class="nact">${mark(btn("hostsave", "mdi:content-save-outline", t.ngSaveCheck))}${mark(btn("hostcancel", "mdi:close", t.cancel))}</div>`, "stack");
  } else {
    addr = row(t.ngAddr, `<span>${esc(view.host || "–")}</span>${rules.hostButton ? `<div class="nact">${mark(btn("hostedit", "mdi:pencil-outline", t.ngChange))}</div><div class="ehint">${esc(t.ngAddrHint)}</div>` : ""}`, "stack");
  }

  const rows = [
    row(t.ngType, esc(t[ngKindKey(view.kind)])),
    row(t.ngControl, esc(t.ngControlVal)),
    row(t.ngSource, esc(rules.enriched ? t.ngSrcPubNg : t.ngSrcPub)),
    row(t.ngStatus, status, "stack"),
    token, addr,
  ].join("");
  const check = rules.check ? `<div class="nact">${mark(btn("check", "mdi:refresh", o.busy ? t.ngBusy : t.ngRecheck))}</div>` : "";
  const err = o.err ? `<div class="ehint err" role="alert">${esc(o.err)}</div>` : "";
  return `<div class="esec ngconn" data-t="misc"><div class="nrows infopanel">${rows}</div>${err}${check}<div class="ehint ngexplain">${esc(t.ngExplain)}</div></div>`;
}

export const ngConnMixin = {
  _ngView(h) { return ngPick(this._ng, this._info?.hubs?.[h.id]?.meta); },

  _ngTitleOf(title) {
    const hub = this._hubs().find((x) => this._info?.hubs?.[x.id]?.meta?.name === title);
    return hub ? hub.name : title;
  },

  _ngConnHtml(h, t) {
    return ngHtml(this._ngView(h), t, { admin: !!this._ng?.admin, edit: this._ngEdit, err: this._ngErr, busy: !!this._ngBusy, loading: this._ngLoading || this._ng === undefined, nameOf: (n) => this._ngTitleOf(n) });
  },

  async _ngLoad() {
    if (this._ngLoading) return;
    this._ngLoading = true;
    try { this._ng = await this._hass.callWS({ type: "harmony_deck/ng_get" }); } catch (e) { this._ng = { hubs: {}, admin: false }; }
    this._ngLoading = false;
    if (this._edit) this._rerender();
  },

  // ng_set, then ng_check, then reload harmony_deck/info like the other settings do; the answers hold views only, never a token.
  async _ngSave(h, fields) {
    const view = this._ngView(h);
    if (!view || this._ngBusy) return;
    this._ngBusy = true; this._ngErr = "";
    this._rerender();
    const t = this._t();
    try {
      await this._hass.callWS({ type: "harmony_deck/ng_set", entry_id: view.entry_id, ...fields });
      this._ngEdit = null;
      await this._ngRecheck(view.entry_id);
    } catch (e) {
      this._ngErr = t[ngErrKey(e?.code)] || t.ngErrGeneric;
    }
    this._ngBusy = false;
    this._rerender();
  },

  async _ngRecheck(entryId) {
    const res = await this._hass.callWS({ type: "harmony_deck/ng_check", entry_id: entryId });
    this._ng = { ...res, hubs: { ...(this._ng?.hubs || {}), ...(res?.hubs || {}) } };
    await this._loadInfo();
  },

  async _ngCheck(h) {
    const view = this._ngView(h);
    if (!view || this._ngBusy) return;
    this._ngBusy = true; this._ngErr = "";
    this._rerender();
    try { await this._ngRecheck(view.entry_id); } catch (e) { this._ngErr = this._t()[ngErrKey(e?.code)] || this._t().ngErrGeneric; }
    this._ngBusy = false;
    this._rerender();
  },

  _bindNg(root, h) {
    if (!this._edit || !h) return;
    if (this._ng === undefined && !this._ngLoading && this._etabNow() === "misc") this._ngLoad();
    root.querySelectorAll("[data-hubsub]").forEach((b) => b.addEventListener("click", () => { this._ngEdit = null; this._ngErr = ""; }));
    if (this._hubSub !== "conn") return;
    const val = (sel) => root.querySelector(sel)?.value ?? "";
    const go = (act) => {
      const set = (edit) => { this._ngEdit = edit; this._ngErr = ""; this._rerender(); };
      if (act === "tokedit") set("token");
      else if (act === "tokdel") set("delete");
      else if (act === "tokcancel" || act === "hostcancel") set(null);
      else if (act === "hostedit") set("host");
      else if (act === "check") this._ngCheck(h);
      else if (act === "tokdelyes") this._ngSave(h, { token: "" });
      else if (act === "toksave") {
        const token = val("[data-ngtoken]");
        const inp = root.querySelector("[data-ngtoken]");
        if (!token.trim()) return;
        if (inp) inp.value = "";                       // the field is cleared at once; the token only travels in this one call
        this._ngSave(h, { token: token.trim() });
      } else if (act === "hostsave") this._ngSave(h, { host: val("[data-nghost]").trim() });
    };
    root.querySelectorAll("[data-ng]").forEach((b) => b.addEventListener("click", () => go(b.dataset.ng)));
    root.querySelector("[data-ngtoken]")?.addEventListener("keydown", (e) => { if (e.key === "Enter") go("toksave"); });
    root.querySelector("[data-nghost]")?.addEventListener("keydown", (e) => { if (e.key === "Enter") go("hostsave"); });
    root.querySelector("[data-ngtoken], [data-nghost]")?.focus?.();
  },
};

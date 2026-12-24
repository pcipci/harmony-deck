// "Which app is this?" (0.42.1): the running app of the Fire TV is unknown (only a package name). Administrators get a key next to it,
// pick an app of the list or type a name; the name then holds everywhere and the key of the app starts this package.
import { esc } from "../shared/util.js";
import { assignPackage, findApp, isPackage } from "../shared/fire.js";

export const appAssignMixin = {
  // Only where it can be stored: administrators, a linked Fire TV, not fixed in the card YAML.
  _canAssign(hubId) {
    return this._hass?.user?.is_admin !== false && !this._edit && !this._config.direct?.[hubId] && !!this._fireCfg(hubId)?.entity;
  },

  _assignBtn(hubId, info, raw, t, small = false) {
    if (!info?.unknown || !isPackage(raw) || !this._canAssign(hubId)) return "";
    const attrs = `type="button" data-appassign="${esc(raw)}" data-hub="${esc(hubId)}" title="${esc(t.assignTip)}" aria-label="${esc(t.assignTip)}"`;
    return small ? `<button class="ib" ${attrs}><ha-icon icon="mdi:tag-edit-outline"></ha-icon></button>`
      : `<button class="mini txt" ${attrs}>${esc(t.assignDo)}</button>`;
  },

  // Body of the window: the apps of the list, below a field for another name.
  _assignHtml(hubId, t) {
    const apps = this._appsOf(hubId);
    return `<div class="ehint">${esc(t.assignHint)}</div>
      <div class="plist">${apps.map((a) => `<button type="button" class="mentry" data-appis="${esc(a.name)}">${this._appBadgeHtml({ color: "#546e7a", fg: "#fff", icon: "", abbr: a.name.slice(0, 2), ...a })}<span>${esc(a.name)}</span></button>`).join("")}</div>
      <div class="profnew"><input type="text" data-appname maxlength="40" placeholder="${esc(t.assignOther)}" value="${esc(this._appPick?.name || "")}"><button type="button" class="pbtn pri" data-appok><ha-icon icon="mdi:check"></ha-icon><span>${esc(t.assignDo)}</span></button></div>`;
  },

  // An app that exists already (also "Paramount Plus" for "Paramount+") gets the package, a new name becomes an own app.
  async _assignApp(hubId, name, pkg) {
    const clean = String(name || "").trim();
    if (!clean || !isPackage(pkg)) return;
    await this._patchDirect(hubId, (c) => assignPackage(c, findApp(this._appsOf(hubId), clean), clean, pkg));
  },

  _bindAssign(root) {
    const done = (name) => {
      const pick = this._appPick;
      if (!pick || !String(name || "").trim()) return;
      this._winSet(pick.hub, null);
      this._assignApp(pick.hub, name, pick.pkg);
      this._rerender();
    };
    root.querySelectorAll("[data-appassign]").forEach((b) => b.addEventListener("click", (e) => {
      e.stopPropagation();
      this._winSet(b.dataset.hub, null);
      this._appPick = { hub: b.dataset.hub, pkg: b.dataset.appassign, name: "" };   // keeps this package even if another app starts meanwhile
      this._rerender();
    }));
    root.querySelectorAll("[data-appis]").forEach((b) => b.addEventListener("click", () => done(b.dataset.appis)));
    const field = root.querySelector("input[data-appname]");
    field?.addEventListener("input", () => { if (this._appPick) this._appPick.name = field.value; });
    field?.addEventListener("keydown", (e) => { if (e.key === "Enter") done(field.value); });
    root.querySelector("[data-appok]")?.addEventListener("click", () => done(field?.value));
  },
};

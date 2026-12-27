// "Which app is this?" (0.42.1): the running app of the Fire TV is unknown (only a package name). Administrators get a key next to it,
// pick an app of the list or type a name; the name then holds everywhere and the key of the app starts this package.
import { assignBody, bindAssignBody } from "../shared/assignview.js";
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

  _assignHtml(hubId, t) {
    return assignBody(this._appsOf(hubId), this._appPick?.name, t);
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
    bindAssignBody(root, done, (name) => { if (this._appPick) this._appPick.name = name; });
  },
};

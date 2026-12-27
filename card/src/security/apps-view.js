// Security card, view of the allowed apps and of the package names (administrators).
import { appLabel, knownPackages } from "../shared/fire.js";
import { LAUNCHER } from "./const.js";
import { dayTime } from "./view.js";
import { esc } from "../shared/util.js";
import { fmtText } from "../shared/i18n.js";

export const securityAppsMixin = {
  // Apps to offer: built-in list, what the device has installed, what is allowed already and what runs now.
  _appList(h, t) {
    const own = h.app_names || {};
    const installed = this._data?.packages?.[h.fire_entity]?.list || [];
    const now = this._hass.states?.[h.fire_entity]?.attributes?.app_id || "";
    const all = [...new Set([...knownPackages(), ...installed, ...(h.seen || []), ...h.apps, ...(now ? [now] : [])])].filter((p) => p !== LAUNCHER);
    // Confirmed = installed (read from the device) or seen running on the Fire TV; the others are dimmed.
    const seen = h.seen || [];
    const list = all.map((pkg) => ({ pkg, name: appLabel(pkg, t, own), installed: installed.includes(pkg) || seen.includes(pkg) || pkg === now }));
    // One app, several packages (other countries): the package that is not on this device is left out, unless it is allowed.
    const have = new Set(list.filter((a) => a.installed).map((a) => a.name));
    return list.filter((a) => a.installed || h.apps.includes(a.pkg) || !have.has(a.name)).sort((a, b) => a.name.localeCompare(b.name, undefined, { sensitivity: "base" }));
  },

  _appsHtml(h, t, dis) {
    const s = t.sec;
    const st = this._hass.states?.[h.fire_entity];
    const now = st && !["off", "standby", "unavailable", "unknown"].includes(st.state) ? st.attributes?.app_id : "";
    const on = new Set(h.apps);
    const cache = this._data?.packages?.[h.fire_entity];
    const msg = this._appsMsg?.[h.fire_entity];
    // The start screen comes first; without it the other apps cannot be allowed (the integration clears them).
    const home = on.has(LAUNCHER);
    const launcher = `<label class="fchip seclauncher" title="${esc(LAUNCHER)}"><input type="checkbox" data-allow-app="${esc(LAUNCHER)}" data-launcher ${home ? "checked" : ""} ${dis}><span><ha-icon icon="mdi:home-outline"></ha-icon>${esc(appLabel(LAUNCHER, t, h.app_names || {}))}</span></label>`;
    const all = this._appList(h, t), seen = (a) => a.installed || on.has(a.pkg);
    const chips = (list) => list.map((a) => `<label class="fchip ${a.installed ? "" : "noinst"}" title="${esc(a.pkg)}"><input type="checkbox" data-allow-app="${esc(a.pkg)}" ${on.has(a.pkg) ? "checked" : ""} ${dis || (home ? "" : "disabled")}><span>${esc(a.name)}</span></label>`).join("");
    const more = all.filter((a) => !seen(a));
    return `${now ? `<div class="secnow"><ha-icon icon="mdi:television-play"></ha-icon><span>${esc(fmtText(s.fireNow, [appLabel(now, t, h.app_names || {})]))}</span></div>` : ""}
      <div class="chipbox">${launcher}${chips(all.filter(seen))}</div>
      ${home ? "" : `<div class="ehint secnote err"><ha-icon icon="mdi:home-off-outline"></ha-icon><span>${esc(s.launcherOff)}</span></div>`}
      ${more.length ? `<details class="secmore" data-open="appsmore" ${this._open?.appsmore ? "open" : ""}><summary class="esub"><span>${esc(s.appsMore)} · ${more.length}</span></summary><div class="ehint">${esc(s.appsMoreHint)}</div><div class="chipbox">${chips(more)}</div></details>` : ""}
      <div class="secrel"><button class="pbtn" data-read-apps="${esc(h.fire_entity)}" ${dis}><ha-icon icon="mdi:package-variant"></ha-icon><span>${esc(t.pkgRead)}</span></button><span class="ehint">${esc(msg || (cache?.at ? fmtText(s.appsRead, [dayTime(cache.at)]) : s.appsNever))}</span></div>`;
  },

  // Debug (administrators): the real package names, to copy into the allowed apps or the app table.
  _debugHtml(h, s) {
    const st = this._hass.states?.[h.fire_entity];
    const now = st && !["off", "standby", "unavailable", "unknown"].includes(st.state) ? st.attributes?.app_id || "" : "";
    const all = this._data?.packages?.[h.fire_entity]?.all || this._data?.packages?.[h.fire_entity]?.list || [];
    const row = (pkg) => `<div class="secpkg" data-pkg="${esc(pkg)}"><code>${esc(pkg)}</code><button class="pbtn" data-copy="${esc(pkg)}" title="${esc(s.dbgCopy)}"><ha-icon icon="mdi:content-copy"></ha-icon></button></div>`;
    return `<div class="ehint">${esc(s.dbgHint)}</div>
      <div class="secnow"><ha-icon icon="mdi:television-play"></ha-icon><span>${esc(s.dbgNow)}:</span>${now ? row(now) : `<span>${esc(s.dbgNowNone)}</span>`}</div>
      <div class="esub">${esc(fmtText(s.dbgAll, [all.length]))}</div>
      ${all.length ? `<input class="secsearch" type="search" data-pkg-search placeholder="${esc(s.dbgSearch)}"><div class="secpkgs">${all.map(row).join("")}</div>` : `<div class="ehint">${esc(s.dbgNoList)}</div>`}`;
  },
};

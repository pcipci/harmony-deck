// Settings > page of an activity, "Keys go to": which device gets the volume, navigation, channel and playback keys of each activity.
// Stored as settings.routing = {hub: {activity: {role: device}}}; the integration merges it over its own sources
// (info.hubs[hub].activities = effective routing, activitiesAuto = routing without the user's choice, routingSource = "core" | "public").
// Value convention (shared with the integration): no entry = automatic, ROUTE_NONE ("-") = this role on purpose without a device.
import { esc } from "../shared/util.js";
import { fmtText } from "../shared/i18n.js";

export const ROUTE_ROLES = ["volume", "nav", "channel", "transport"];
export const ROUTE_NONE = "-";

// New routing object with one role set (device or ROUTE_NONE) or back to automatic (""); empty activities and hubs are left out.
export function routingWith(routing, hub, act, role, value) {
  const all = JSON.parse(JSON.stringify(routing || {}));
  const acts = (all[hub] ||= {});
  const roles = (acts[act] ||= {});
  if (value) roles[role] = value; else delete roles[role];
  if (!Object.keys(roles).length) delete acts[act];
  if (!Object.keys(acts).length) delete all[hub];
  return all;
}

export const routingEditorMixin = {
  // Activities of the hub: those the hub lists (attribute activity_list) and those the integration knows a routing or a setup for.
  _setActs(h) {
    const hub = this._info?.hubs?.[h.id] || {};
    return [...new Set([...h.list, ...Object.keys(hub.activitiesAuto || hub.activities || {}), ...Object.keys(hub.setupAuto || {})])].filter((n) => n && n !== "PowerOff");
  },

  _routingEdit(h, t, act) {
    const hub = this._info?.hubs?.[h.id] || {};
    const auto = hub.activitiesAuto || hub.activities || {};
    const own = this._settings().routing?.[h.id] || {};
    const devs = Object.keys(this._devicesRaw(h.id));
    const admin = this._hass?.user?.is_admin !== false;
    const row = (role) => {
      const autoDev = auto[act]?.[role] || "";
      const cur = own[act]?.[role] || "";
      const autoName = autoDev || t.routingNone;
      const all = [...new Set([...devs, ...(cur && cur !== ROUTE_NONE ? [cur] : [])])];
      const mineDevs = this._actOwnDevs(h.id, act, autoDev ? [autoDev] : []).filter((d) => all.includes(d));
      const o = (v, label) => `<option value="${esc(v)}" ${v === cur ? "selected" : ""}>${esc(label)}</option>`;
      const grp = (label, items) => (items.length ? `<optgroup label="${esc(label)}">${items.join("")}</optgroup>` : "");
      const opts = grp(t.routingGrpAct, [o("", fmtText(t.routingAuto, [autoName])), ...mineDevs.map((d) => o(d, d))])
        + grp(t.routingGrpMore, all.filter((d) => !mineDevs.includes(d)).map((d) => o(d, d))) + o(ROUTE_NONE, t.routingNoDevice);
      const was = cur ? ` <small>(${esc(fmtText(t.routingAutoWas, [autoName]))})</small>` : "";
      const rev = cur && admin ? `<button type="button" class="mini ic krev" data-rtrev="${esc(role)}" data-hub="${esc(h.id)}" data-act="${esc(act)}" title="${esc(t.routingRevert)}" aria-label="${esc(t.routingRevert)}"><ha-icon icon="mdi:undo-variant"></ha-icon></button>` : "";
      return `<label class="erow"><span>${t.routingRoles[role]}${was}</span><select data-rtrole="${esc(role)}" data-hub="${esc(h.id)}" data-act="${esc(act)}" ${admin ? "" : "disabled"}>${opts}</select>${rev}</label>`;
    };
    return `<div class="esec rtsec"><div class="etitle">${t.actKeysTitle}</div>${this._grp("", ROUTE_ROLES.map(row).join(""))}</div>`;
  },

  // Saves the whole routing object, then reloads the hub knowledge so the keys follow the new choice at once.
  async _rtSave(hub, act, role, value) {
    await this._saveSettings({ routing: routingWith(this._settings().routing, hub, act, role, value) });
    await this._loadInfo();
  },

  _bindRouting(root) {
    root.querySelectorAll("select[data-rtrole]").forEach((s) => s.addEventListener("change", () => this._rtSave(s.dataset.hub, s.dataset.act, s.dataset.rtrole, s.value)));
    root.querySelectorAll("[data-rtrev]").forEach((b) => b.addEventListener("click", (e) => { e.preventDefault(); this._rtSave(b.dataset.hub, b.dataset.act, b.dataset.rtrev, ""); }));
  },
};

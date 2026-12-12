// Settings tab "Hub", section "Inputs and power on": which devices each activity switches on and to which input.
// Stored as settings.setupEdit = {hub: {activity: [{device, input}]}} (input = the device's input command, e.g. "InputHdmi1", or "").
// An entry replaces the automatic list of that activity completely, [] = switches nothing on, no entry = automatic.
// The integration merges it over its sources: info.hubs[hub].setup = effective list, setupAuto = list without the user's entries.
import { esc } from "../shared/util.js";
import { fmtText } from "../shared/i18n.js";
import { prettyCommand } from "../shared/commands.js";
import { ROUTE_NONE } from "./routing-editor.js";

const norm = (x) => String(x).toLowerCase().replace(/[^a-z0-9]/g, "");

// The input command of a device for a raw input name of the hub ("HDMI1") or a full command name ("InputHdmi1"), or null.
export function matchInput(cmds, raw) {
  const want = raw ? norm(raw) : "";
  if (!want) return null;
  return (cmds || []).find((c) => norm(c) === "input" + want || norm(c) === want || (norm(c).endsWith(want) && norm(c).startsWith("input"))) || null;
}

// Commands of a device that select an input.
export function inputCommands(cmds) { return (cmds || []).filter((c) => /^input/i.test(String(c))); }

// Short label of an input command ("InputHdmi1" -> "Hdmi 1").
export function inputLabel(cmd) { return prettyCommand(cmd).replace(/^Input\s*/i, "") || String(cmd); }

// New setupEdit object with the list of one activity replaced (array) or back to automatic (null); empty hubs are left out.
export function setupWith(setupEdit, hub, act, list) {
  const all = JSON.parse(JSON.stringify(setupEdit || {}));
  const acts = (all[hub] ||= {});
  if (Array.isArray(list)) acts[act] = list.map((it) => ({ device: it.device, input: it.input || "" }));
  else delete acts[act];
  if (!Object.keys(acts).length) delete all[hub];
  return all;
}

export const setupEditorMixin = {
  // The automatic list of an activity as [{device, input command or raw name or ""}]: from the hub data, else the devices of the routing.
  _seAuto(h, act) {
    const hub = this._info?.hubs?.[h.id] || {};
    const items = (hub.setupAuto || hub.setup || {})[act];
    const devs = hub.devices || {};
    if (!Array.isArray(items)) {
      const r = this._roles(h.id, act);
      return [...new Set([r.volume, r.nav, r.channel].filter(Boolean))].map((device) => ({ device, input: "" }));
    }
    const seen = new Set();
    return items.filter((it) => it && it.device && it.power !== false && !seen.has(it.device) && seen.add(it.device))
      .map((it) => ({ device: it.device, input: matchInput(devs[it.device], it.input) || it.input || "" }));
  },

  // Devices that belong to an activity: the given ones (current / automatic setup list), then the per-activity device list of the hub
  // (activityDevices / deviceIds, if the hub data has one), the routing roles and the effective setup list.
  _actOwnDevs(hubId, act, extra = []) {
    const hub = this._info?.hubs?.[hubId] || {};
    const per = (hub.activityDevices || hub.deviceIds || {})[act];
    const all = [...extra, ...(Array.isArray(per) ? per : []), ...Object.values(this._roles(hubId, act) || {}), ...((hub.setup || {})[act] || []).map((i) => i && i.device)];
    return [...new Set(all.filter((d) => d && typeof d === "string" && d !== ROUTE_NONE))];
  },

  _seText(list, t) {
    return list.length ? list.map((it) => (it.input ? `${it.device} ${inputLabel(it.input)}` : it.device)).join(", ") : t.setupNothing;
  },

  _setupEdit(h, t) {
    const hub = this._info?.hubs?.[h.id] || {};
    const own = this._settings().setupEdit?.[h.id] || {};
    const devMap = this._devicesRaw(h.id);
    const acts = [...new Set([...h.list, ...Object.keys(hub.setupAuto || {})])].filter((n) => n && n !== "PowerOff");
    const admin = this._hass?.user?.is_admin !== false;
    const open = this._seOpen || {};
    const dis = admin ? "" : "disabled";
    const body = acts.length ? acts.map((act) => {
      const auto = this._seAuto(h, act);
      const mine = Array.isArray(own[act]) ? own[act] : null;
      const cur = new Map((mine || auto).map((it) => [it.device, it.input || ""]));
      const key = `${h.id}/${act}`;
      const mine_ = this._actOwnDevs(h.id, act, [...cur.keys(), ...auto.map((it) => it.device)]).filter((d) => devMap[d] || cur.has(d));
      const rest = Object.keys(devMap).filter((d) => !mine_.includes(d));
      const more = !!(this._seMore || {})[key] && rest.length;
      const devs = more ? [...mine_, ...rest] : mine_;
      const attrs = (dev) => `data-hub="${esc(h.id)}" data-act="${esc(act)}" data-dev="${esc(dev)}" ${dis}`;
      const rows = devs.map((dev) => {
        const on = cur.has(dev);
        const inp = cur.get(dev) || "";
        const list = [...new Set([...inputCommands(devMap[dev]), ...(inp ? [inp] : [])])];
        const opts = [["", t.setupNoInput], ...list.map((c) => [c, inputLabel(c)])]
          .map(([v, label]) => `<option value="${esc(v)}" ${v === inp ? "selected" : ""}>${esc(label)}</option>`).join("");
        return `<div class="erow sfrow"><span>${esc(dev)}</span><span class="sw" title="${esc(t.setupOn)}"><input type="checkbox" data-seon ${attrs(dev)} aria-label="${esc(`${dev}: ${t.setupOn}`)}" ${on ? "checked" : ""}><i></i></span><select data-sein ${attrs(dev)} title="${esc(t.setupInput)}" aria-label="${esc(`${dev}: ${t.setupInput}`)}">${opts}</select></div>`;
      }).join("");
      const rev = mine && admin ? `<button type="button" class="mini ic krev" data-serev data-hub="${esc(h.id)}" data-act="${esc(act)}" title="${esc(t.setupRevert)}" aria-label="${esc(t.setupRevert)}"><ha-icon icon="mdi:undo-variant"></ha-icon></button>` : "";
      const was = `<div class="erow sfauto"><span class="ehint">(${esc(fmtText(t.setupAuto, [this._seText(auto, t)]))})</span>${rev}</div>`;
      const add = rest.length ? `<button type="button" class="hubmore" data-semore="${esc(key)}" aria-expanded="${more ? "true" : "false"}">${more ? "&minus;" : "+"} ${esc(t.setupAddDevice)}</button>` : "";
      return `<details class="fdev" data-seact="${esc(key)}" ${open[key] ? "open" : ""}><summary>${esc(act)}${mine ? ` · ${esc(t.setupOwn)}` : ""}</summary>${was}${this._grp("", rows)}${add}</details>`;
    }).join("") : `<div class="ehint">${t.routingNoActs}</div>`;
    return `<details class="esec" data-t="misc" data-sesec="${esc(h.id)}" open><summary class="etitle">${t.setupTitle}</summary><div class="ehint">${t.setupHint}</div>${body}</details>`;
  },

  // The list to change: the user's own one, or on the first change the automatic one as the starting point.
  _seBase(h, hub, act) {
    const own = this._settings().setupEdit?.[hub]?.[act];
    return Array.isArray(own) ? own.map((it) => ({ ...it })) : this._seAuto(h, act);
  },

  // Saves the whole setupEdit object, then reloads the hub knowledge so the help list follows at once.
  async _seSave(hub, act, list) {
    await this._saveSettings({ setupEdit: setupWith(this._settings().setupEdit, hub, act, list) });
    await this._loadInfo();
  },

  _seChange(hub, act, dev, on, input) {
    const h = this._hubs().find((x) => x.id === hub);
    if (!h) return;
    const list = this._seBase(h, hub, act);
    const at = list.findIndex((it) => it.device === dev);
    if (!on) { if (at >= 0) list.splice(at, 1); }
    else if (at >= 0) list[at].input = input;
    else list.push({ device: dev, input });
    this._seSave(hub, act, list);
  },

  _bindSetup(root) {
    const keep = (key, on) => { this._seOpen = { ...(this._seOpen || {}), [key]: on }; };
    root.querySelectorAll("details[data-sesec]").forEach((d) => d.addEventListener("toggle", () => keep(d.dataset.sesec, d.open)));
    root.querySelectorAll("details[data-seact]").forEach((d) => d.addEventListener("toggle", () => keep(d.dataset.seact, d.open)));
    const sel = (el) => el.closest(".sfrow")?.querySelector("select[data-sein]");
    root.querySelectorAll("input[data-seon]").forEach((i) => i.addEventListener("change", () => this._seChange(i.dataset.hub, i.dataset.act, i.dataset.dev, i.checked, sel(i)?.value || "")));
    // Choosing an input also switches the device on; "No input" keeps the switch as it is.
    root.querySelectorAll("select[data-sein]").forEach((s) => s.addEventListener("change", () => {
      const on = s.closest(".sfrow")?.querySelector("input[data-seon]")?.checked;
      this._seChange(s.dataset.hub, s.dataset.act, s.dataset.dev, !!(on || s.value), s.value);
    }));
    root.querySelectorAll("[data-semore]").forEach((b) => b.addEventListener("click", (e) => {
      e.preventDefault();
      const k = b.dataset.semore;
      this._seMore = { ...(this._seMore || {}), [k]: !(this._seMore || {})[k] };
      this._rerender();
    }));
    root.querySelectorAll("[data-serev]").forEach((b) => b.addEventListener("click", (e) => { e.preventDefault(); this._seSave(b.dataset.hub, b.dataset.act, null); }));
  },
};

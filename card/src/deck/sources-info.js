// Info area, block "Sources and loaded data": per hub where commands and routing come from, the registered extra
// sources (diagnostics.sources of harmony_deck/info), counts and what each activity switches on (effective setup).
import { esc } from "../shared/util.js";
import { inputLabel, matchInput } from "./setup-editor.js";

export const sourcesInfoMixin = {
  _sourcesHubHtml(h, t) {
    const hub = this._info?.hubs?.[h.id] || {};
    const own = this._settings().setupEdit?.[h.id] || {};
    const devs = hub.devices || {};
    const setup = hub.setup || {};
    const acts = [...new Set([...h.list, ...Object.keys(hub.activities || {})])].filter((n) => n && n !== "PowerOff");
    const cmdSrc = hub.commandSource === "live" ? t.srcLive : !hub.commandSource || hub.commandSource === "none" ? t.srcNone : hub.commandSource;
    const routing = hub.routingSource === "core" ? `${t.srcCore}${hub.sourceName ? ` · ${hub.sourceName}` : ""}` : t.srcPublic;
    const withSetup = acts.filter((a) => Array.isArray(setup[a]) && setup[a].length).length;
    const rows = [
      [t.srcCommands, cmdSrc],
      [t.srcRouting, routing],
      [t.srcCounts, `${Object.keys(devs).length} / ${acts.length} / ${withSetup}`],
    ];
    const item = (it) => {
      if (!it.input) return esc(it.device);
      const cmd = matchInput(devs[it.device], it.input);
      return `${esc(it.device)} (${esc(cmd ? inputLabel(cmd) : it.input)})`;
    };
    const lines = acts.filter((a) => Array.isArray(setup[a])).map((a) => {
      const list = setup[a].filter((it) => it && it.device && it.power !== false);
      const mark = Array.isArray(own[a]) ? ` <small>· ${esc(t.setupOwn)}</small>` : "";
      return `<div class="irow"><span>${esc(a)}${mark}</span><b>${list.length ? list.map(item).join(", ") : esc(t.setupNothing)}</b></div>`;
    }).join("");
    const head = `<summary class="infohead"><b>${esc(h.name)}</b><span></span></summary>`;
    return `<details class="infopanel hubinfo srcinfo">${head}${rows.map(([k, v]) => `<div class="irow"><span>${esc(k)}</span><b>${esc(v)}</b></div>`).join("")}${lines ? `<div class="esub">${esc(t.srcSetup)}</div>${lines}` : ""}</details>`;
  },

  // Section "Sources and loaded data" of the room shown (settings > Erweitert).
  _sourcesInfoHtml(h, t) {
    const names = this._info?.diagnostics?.sources || [];
    const reg = `<div class="ehint">${esc(t.srcRegistered)}: ${esc(names.length ? names.join(", ") : t.srcNone)}</div>`;
    return `<div class="esec"><div class="etitle">${esc(t.srcTitle)}</div>${reg}${this._sourcesHubHtml(h, t)}</div>`;
  },
};

// Help box (devices of an activity) and hold-to-switch-off.
import { esc } from "../shared/util.js";
import { fmtText } from "../shared/i18n.js";
import { keyIcon, prettyCommand, powerCls } from "../shared/commands.js";
import { matchInput } from "./setup-editor.js";

export const helpMixin = {
  // What an activity needs: [{device, input command or null, power command or null}].
  _setupOf(h, act) {
    const info = this._info?.hubs?.[h.id];
    let items = info?.setup?.[act];
    if (!Array.isArray(items)) {
      const r = this._roles(h.id, act);
      items = [...new Set([r.volume, r.nav, r.channel].filter(Boolean))].map((device) => ({ device, input: null }));
    }
    const merged = new Map();
    items.forEach((it) => { const m = merged.get(it.device); if (!m) merged.set(it.device, { ...it }); else if (!m.input && it.input) m.input = it.input; });
    return [...merged.values()].map((it) => {
      const cmds = info?.devices?.[it.device] || [];
      const input = matchInput(cmds, it.input);
      const known = !!info?.devices?.[it.device];
      const power = ["PowerOn", "PowerToggle"].find((c) => (!known && !cmds.length) || cmds.includes(c)) || null;
      return { device: it.device, input: input || null, inputRaw: it.input, power, manual: !!it.manual };
    });
  },

  // Devices of the help list: only those the card can switch (power or input command); the user can hide more per activity.
  _helpItems(h, act) {
    const all = this._setupOf(h, act);
    // A device with a direct (ADB) link can always be woken, even if the hub switches it by hand or has no command for it.
    const withAdb = all.map((it) => ({ ...it, adb: this._linkedFire(h.id, it.device)?.entity || "" }));
    const manual = withAdb.filter((it) => it.manual && !it.adb).map((it) => it.device);
    const items = withAdb.filter((it) => !it.manual || it.adb).map((it) => ({ ...it, manual: false }));
    const hid = new Set(this._settings().helpHide?.[h.id]?.[act] || []);
    return { items, usable: items, hid, visible: items.filter((it) => !hid.has(it.device)), manual };
  },

  // "Also turn off related devices": the devices the Fire TV activity switches on (not the ones another running activity needs, not hidden ones), each with its own PowerOff command.
  async _offRelated(hubId) {
    if (!this._settings().offRelated?.[hubId]) return;
    const h = this._hubs().find((x) => x.id === hubId);
    if (!h) return;
    const act = this._fireActivity(h);
    if (!act) return;
    const fire = this._fireInfo(hubId)?.cfg?.device || "";
    const busy = new Set(h.current && h.current !== "PowerOff" && h.current !== act ? this._setupOf(h, h.current).map((it) => it.device) : []);
    const devs = this._devicesOf(hubId);
    for (const it of this._helpItems(h, act).visible) {
      if (it.device === fire || busy.has(it.device) || !(devs[it.device] || []).includes("PowerOff")) continue;
      this._call("remote", "send_command", { entity_id: hubId, device: it.device, command: "PowerOff" });
      await new Promise((r) => setTimeout(r, 500));
    }
  },

  // Held long enough: switch off (Harmony activity, else the Fire TV and, if enabled, the related devices). The header stays as it is until nothing is open any more.
  _holdOff(b) {
    this._buzz(35);
    const hub = b.dataset.hub;
    const hh = this._hubs().find((x) => x.id === hub);
    const f = this._fireInfo(hub);
    const fireLive = !!f && (f.mode === "on" || f.mode === "playing");
    if (b.dataset.hold === "fire") { this._adb(b.dataset.entity || f?.entity, "input keyevent 223"); this._offRelated(hub); }
    else if (hh?.current && hh.current !== "PowerOff") this._call("remote", "turn_off", { entity_id: hub });
    else if (fireLive) { this._adb(f.entity, "input keyevent 223"); this._offRelated(hub); }
    else this._call("remote", "turn_off", { entity_id: hub });
    if (b.dataset.hold !== "fire") { this._winSet(hub, null); if (this._offAt(hub)) this._timerDo(hub, "stop"); }
    (this._offPend ||= {})[hub] = Date.now();
    setTimeout(() => this._redrawSoft(), 8200);
    setTimeout(() => this._rerender(), 350); // let the red flash be seen first
  },

  // One device row of the help box (also used by the action panel): switch keys and the way to that device's remote.
  _helpRow(h, it, act, t, { hid, edit, names, overrides, devs }) {
      const viaNet = !!it.power && !!this._directRoute(h.id, it.device, it.power);
      const pw = it.power ? `<button class="key helpkey ${powerCls(it.power)} ${viaNet ? "viadirect" : ""}" data-hub="${esc(h.id)}" data-device="${esc(it.device)}" data-cmd="${esc(it.power)}" title="${esc(it.device)}${viaNet ? ` · ${esc(t.keyDirectTip)}` : ""}"><ha-icon icon="mdi:power"></ha-icon>${viaNet ? '<ha-icon class="dmark" icon="mdi:lan-connect"></ha-icon>' : ""}</button>` : "";
      const ap = !it.power && it.adb ? `<button class="key helpkey pon" data-adb="${esc(it.adb)}" data-adbcmd="input keyevent 224" title="${esc(it.device)}"><ha-icon icon="mdi:power"></ha-icon></button>` : "";
      const ic = it.input ? keyIcon(it.input, overrides, it.device) || "mdi:import" : "";
      const inp = it.input ? `<button class="key helpkey inp" data-hub="${esc(h.id)}" data-device="${esc(it.device)}" data-cmd="${esc(it.input)}"><ha-icon icon="${esc(ic)}"></ha-icon><b>${esc(prettyCommand(it.input).replace(/^Input\s*/i, ""))}</b></button>` : "";
      const state = `${t.on}${it.inputRaw ? ` · ${it.input ? prettyCommand(it.input).replace(/^Input\s*/i, "") : it.inputRaw}` : ""}`;
      const sw = edit ? `<label class="hsw" title="${esc(t.helpShowDev)}"><input type="checkbox" data-helphide data-hub="${esc(h.id)}" data-act="${esc(act)}" data-device="${esc(it.device)}" ${hid.has(it.device) ? "" : "checked"}><i></i></label>` : "";
      const note = !it.power && !it.input && !it.adb ? ` · ${t.helpNoCmd}` : "";
      // The device name leads to the remote of that device (only navigation, nothing is switched).
      const go = !edit && devs[it.device];
      const dev = `<ha-icon icon="${esc(this._deviceIcon(it.device, h.id))}"></ha-icon>${names ? `<span>${esc(it.device)}<small>${esc(state + note)}</small></span>` : ""}${go ? `<ha-icon class="golink" icon="mdi:chevron-right"></ha-icon>` : ""}`;
      return `<div class="hrow ${hid.has(it.device) ? "dim" : ""}" title="${esc(it.device)}">${sw}${go ? `<button class="hdev go" data-gotodev="${esc(it.device)}" data-hub="${esc(h.id)}" title="${esc(fmtText(t.helpGoDev, [it.device]))}">${dev}</button>` : `<div class="hdev">${dev}</div>`}
        <div class="hkeys">${edit ? "" : pw + ap + inp}${!pw && !ap && !inp && !names ? `<small class="nocmd">${esc(state + note)}</small>` : ""}</div></div>`;
  },

  _helpHtml(h, act, t) {
    const open = !!this._helpOpen?.[h.id];
    if (!open) return "";
    const { usable, hid, visible, manual } = this._helpItems(h, act);
    const edit = !!this._helpEdit?.[h.id];
    const shown = edit ? usable : visible;
    const names = this._helpNames();
    const overrides = { ...(this._settings().keyIcons || {}), ...(this._config.key_icons || {}) };
    const devs = this._config.compact ? {} : this._devicesOf(h.id);
    const cards = shown.map((it) => this._helpRow(h, it, act, t, { hid, edit, names, overrides, devs })).join("");
    const all = visible.length && !edit ? `<button class="helpall" title="${t.helpAll}" data-helpall="${esc(h.id)}" data-act="${esc(act)}"><ha-icon icon="mdi:power"></ha-icon><span>${t.helpAll}</span></button>` : "";
    const lm = this._layoutMode(h.id, act);
    const foot = this._config.compact ? "" : `<div class="hfoot"><button class="hlink ${edit ? "on" : ""}" data-helpedit="${esc(h.id)}"><ha-icon icon="mdi:tune-variant"></ha-icon><span>${edit ? t.helpDone : t.helpAdjust}</span></button>
      ${act === h.current ? `<label class="hlink hsel"><span>${t.layoutMode}</span><select data-layoutmode data-hub="${esc(h.id)}" data-act="${esc(act)}">${[["auto", t.layoutAuto], ["remote", t.layoutRemote], ["keypad", t.layoutKeypad]].map(([k, v]) => `<option value="${k}" ${k === lm ? "selected" : ""}>${esc(v)}</option>`).join("")}</select><i aria-hidden="true">&#9662;</i></label>` : ""}</div>`;
    const none = (manual.length && !edit && this._settings().helpManual ? `<div class="hint nocl">${fmtText(t.helpManual, [esc(manual.join(", "))])}</div>` : "");
    return `<div class="helpbox"><div class="htitle">${t.helpTitle}</div>${cards ? `<div class="hlist">${cards}</div>${cards.includes("viadirect") ? `<div class="hint nocl dleg"><ha-icon icon="mdi:lan-connect"></ha-icon><span>${esc(t.helpDirectLegend)}</span></div>` : ""}${all}` : `<div class="hint">${t.helpNone}</div>`}${none}${foot}</div>`;
  },

  // Help box -> remote of one device; the device view then offers the way back to the activity.
  _gotoDevice(hub, dev) {
    this._buzz();
    this._winSet(hub, null);
    this._modeState = "devices";
    this._device = { ...(this._device || {}), [hub]: dev };
    if (this._collapseOn()) this._hdrCollapsed = { ...(this._hdrCollapsed || {}), [hub]: true };
    this._scrollRemote = true; this._scrollAt = Date.now();
    this._rerender();
  },

  _gotoActivity(hub) {
    this._buzz();
    this._modeState = "activities";
    if (this._collapseOn()) this._hdrCollapsed = { ...(this._hdrCollapsed || {}), [hub]: true };
    this._scrollRemote = true; this._scrollAt = Date.now();
    this._rerender();
  },

  // Events of the help box and of hold-to-switch-off.
  _bindHelp(root) {
    root.querySelectorAll("[data-gotodev]").forEach((b) => b.addEventListener("click", () => this._gotoDevice(b.dataset.hub, b.dataset.gotodev)));
    root.querySelectorAll("[data-gotoact]").forEach((b) => b.addEventListener("click", () => this._gotoActivity(b.dataset.gotoact)));
    root.querySelectorAll("[data-help]").forEach((b) => b.addEventListener("click", () => { this._buzz(); this._winToggle(b.dataset.help, "help"); this._rerender(); }));
    root.querySelectorAll("[data-helpedit]").forEach((b) => b.addEventListener("click", () => { this._helpEdit = { ...(this._helpEdit || {}), [b.dataset.helpedit]: !this._helpEdit?.[b.dataset.helpedit] }; this._rerender(); }));
    root.querySelectorAll("input[data-helphide]").forEach((i) => i.addEventListener("change", () => {
      const all = JSON.parse(JSON.stringify(this._settings().helpHide || {}));
      const cur = new Set(all[i.dataset.hub]?.[i.dataset.act] || []);
      if (i.checked) cur.delete(i.dataset.device); else cur.add(i.dataset.device);
      ((all[i.dataset.hub] ||= {})[i.dataset.act]) = [...cur];
      this._saveSettings({ helpHide: all });
    }));
    root.querySelectorAll("select[data-layoutmode]").forEach((sel) => sel.addEventListener("change", () => {
      const all = JSON.parse(JSON.stringify(this._settings().layoutMode || {}));
      ((all[sel.dataset.hub] ||= {})[sel.dataset.act]) = sel.value;
      this._saveSettings({ layoutMode: all });
    }));
    root.querySelectorAll("[data-hold]").forEach((b) => {
      let raf = 0, t0 = 0, done = false;
      // While the key is down no state may redraw it (the redrawn key would lose the release); held-back states are drawn afterwards.
      const free = () => { if (this._holdingTile !== stop) return; this._holdingTile = null; setTimeout(() => { this.hass = this._hass; }, 350); };
      const reset = () => { cancelAnimationFrame(raf); raf = 0; b.classList.remove("holding"); b.style.removeProperty("--p"); };
      const stop = () => { if (raf) reset(); free(); };
      const step = (now) => {
        const p = Math.min(100, ((now - t0) / 700) * 100);
        b.style.setProperty("--p", p.toFixed(1));
        if (p >= 100) { done = true; stop(); b.classList.add("fired"); setTimeout(() => b.classList.remove("fired"), 500); this._holdOff(b); return; }
        raf = requestAnimationFrame(step);
      };
      const start = (e) => {
        if (e.type === "pointerdown" && e.button > 0) return;
        if (raf) return;
        this._holdingTile?.();
        done = false; t0 = performance.now(); b.classList.add("holding"); this._buzz(8); this._holdingTile = stop; raf = requestAnimationFrame(step);
      };
      const isKey = (e) => ["Enter", " "].includes(e.key);
      b.addEventListener("pointerdown", start);
      ["pointerup", "pointerleave", "pointercancel"].forEach((ev) => b.addEventListener(ev, stop));
      // Tap = a click that did not switch off (a scroll that begins on the key makes no click). Keys: a short press is a tap, too.
      b.addEventListener("click", () => { if (done) { done = false; return; } this._offTap(b); });
      b.addEventListener("keydown", (e) => { if (!isKey(e)) return; e.preventDefault(); if (!e.repeat) start(e); });
      b.addEventListener("keyup", (e) => { if (!isKey(e)) return; e.preventDefault(); const tap = !!raf; stop(); if (tap) this._offTap(b); });
      b.addEventListener("contextmenu", (e) => e.preventDefault());
    });
    root.querySelectorAll("[data-helpall]").forEach((b) => b.addEventListener("click", async () => {
      this._buzz(25);
      const h = this._hubs().find((x) => x.id === b.dataset.helpall);
      for (const it of this._helpItems(h, b.dataset.act).visible) {
        if (it.power) this._call("remote", "send_command", { entity_id: h.id, device: it.device, command: it.power });
        else if (it.adb) this._adb(it.adb, "input keyevent 224");
        if (it.input) { await new Promise((r) => setTimeout(r, 900)); this._call("remote", "send_command", { entity_id: h.id, device: it.device, command: it.input }); }
        await new Promise((r) => setTimeout(r, 400));
      }
    }));
  },
};

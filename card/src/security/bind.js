// Security card, events: every change is sent to the integration at once.
import { bindAssignBody } from "../shared/assignview.js";
import { bindTimeBlock } from "../shared/countdown.js";
import { LAUNCHER } from "./const.js";

export const securityBindMixin = {
  _bind() {
    const root = this.shadowRoot;
    const hub = this._hubSel;
    const h = this._hubs().find((x) => x.id === hub);
    const goRoom = (id) => { this._hubSel = id; this._logAll = false; this._clearAsk = false; this._hubMenuOpen = false; this._redraw(); };
    root.querySelectorAll("[data-hubtab]").forEach((b) => b.addEventListener("click", () => goRoom(b.dataset.hubtab)));
    root.querySelectorAll("[data-hubpick]").forEach((b) => b.addEventListener("click", () => goRoom(b.dataset.hubpick)));
    root.querySelectorAll("[data-hubmenu]").forEach((b) => b.addEventListener("click", () => { this._appPick = null; this._hubMenuOpen = !this._hubMenuOpen; this._redraw(); }));
    root.querySelector("[data-winclose]")?.addEventListener("click", () => this._winClose());
    bindAssignBody(root, (name) => this._assignApp(name), (name) => { if (this._appPick) this._appPick.name = name; });
    root.querySelectorAll("[data-info]").forEach((b) => b.addEventListener("click", (e) => {
      e.preventDefault();       // inside a summary: the fold stays as it is
      this._info = { ...(this._info || {}), [b.dataset.info]: !this._info?.[b.dataset.info] };
      this._redraw();
    }));
    root.querySelectorAll("details[data-open]").forEach((d) => d.addEventListener("toggle", () => { this._open = { ...(this._open || {}), [d.dataset.open]: d.open }; }));
    // Debug: filter the package rows in place (no re-render, so the typed text stays) and copy a name.
    root.querySelector("[data-pkg-search]")?.addEventListener("input", (e) => {
      const q = e.target.value.trim().toLowerCase();
      root.querySelectorAll(".secpkgs .secpkg").forEach((r) => { r.hidden = !!q && !r.dataset.pkg.toLowerCase().includes(q); });
    });
    root.querySelectorAll("[data-copy]").forEach((b) => b.addEventListener("click", () => this._copy(b)));
    if (!h) return;
    root.querySelectorAll("[data-mode]").forEach((b) => b.addEventListener("click", () => this._set(hub, { mode: b.dataset.mode })));
    root.querySelector("[data-test]")?.addEventListener("click", () => this._test(hub));
    bindTimeBlock(root, (name, act, minutes) => {
      if (name === "off") this._offTimer(hub, act, minutes);
      else this._call("release", act === "stop" ? { hub, end: true } : { hub, minutes, extend: act === "more" });
    });
    root.querySelector("[data-logopen]")?.addEventListener("click", () => {
      this._open = { ...(this._open || {}), log: true };
      this._redraw();
      root.querySelector('details[data-open="log"]')?.scrollIntoView({ block: "start", behavior: "smooth" });
    });
    root.querySelectorAll("[data-appassign]").forEach((b) => b.addEventListener("click", () => this._assignOpen(hub, b.dataset.appassign)));
    const checked = (attr) => [...root.querySelectorAll(`input[${attr}]:checked`)].map((i) => i.getAttribute(attr));
    root.querySelectorAll("input[data-allow-act]").forEach((i) => i.addEventListener("change", () => {
      // Activities the hub does not report right now stay on the list.
      const hidden = h.activities.filter((a) => !h.all_activities.includes(a));
      this._set(hub, { activities: [...checked("data-allow-act"), ...hidden] });
    }));
    root.querySelectorAll("input[data-off-dev]").forEach((i) => i.addEventListener("change", () => this._set(hub, { off_devices: checked("data-off-dev") })));
    root.querySelectorAll("input[data-allow-app]").forEach((i) => i.addEventListener("change", () => {
      // Taking the start screen off also takes every other app off: ask first.
      if (i.hasAttribute("data-launcher") && !i.checked) {
        const t = this._text;
        if (!window.confirm(t.sec.launcherAsk)) { i.checked = true; return; }
        this._set(hub, { apps: [] });
        return;
      }
      this._set(hub, { apps: checked("data-allow-app") });
    }));
    root.querySelectorAll("[data-read-apps]").forEach((b) => b.addEventListener("click", () => this._readApps(b.dataset.readApps)));
    // Schedule: the windows are read back from the form, changed and sent as a whole.
    const windows = () => [...root.querySelectorAll("[data-win]")].map((w) => ({
      days: [...w.querySelectorAll("input[data-day]:checked")].map((i) => Number(i.dataset.day)),
      from: w.querySelector("[data-from]").value || "00:00",
      to: w.querySelector("[data-to]").value || "00:00",
    }));
    // A window without a day would be dropped by the integration; it stays in the form as a draft until a day is chosen.
    const sendWindows = (list) => {
      if (list.every((w) => w.days.length)) { this._draft = null; this._set(hub, { schedule: list }); } else { this._draft = { hub, list }; this._redraw(); }
    };
    root.querySelectorAll("[data-win] input").forEach((i) => i.addEventListener("change", () => sendWindows(windows())));
    root.querySelectorAll("[data-win-del]").forEach((b) => b.addEventListener("click", () => sendWindows(windows().filter((_, n) => n !== Number(b.dataset.winDel)))));
    root.querySelector("[data-win-add]")?.addEventListener("click", () => {
      this._open = { ...(this._open || {}), schedule: true };
      sendWindows([...windows(), { days: [0, 1, 2, 3, 4, 5, 6], from: "20:00", to: "07:00" }]);
    });
    root.querySelector("[data-log-all]")?.addEventListener("click", () => { this._logAll = !this._logAll; this._redraw(); });
    root.querySelectorAll("[data-log-clear]").forEach((b) => b.addEventListener("click", () => {
      const what = b.dataset.logClear;
      this._clearAsk = what === "ask";
      if (what === "yes") this._call("clear_log", { hub }); else this._redraw();
    }));
    root.querySelectorAll("[data-allow-pkg]").forEach((b) => b.addEventListener("click", () => this._set(hub, { apps: [...new Set([...(h.apps.includes(LAUNCHER) ? [] : [LAUNCHER]), ...h.apps, b.dataset.allowPkg])] })));
    root.querySelectorAll("[data-allow-name]").forEach((b) => b.addEventListener("click", () => this._set(hub, { activities: [...new Set([...h.activities, b.dataset.allowName])] })));
  },
};

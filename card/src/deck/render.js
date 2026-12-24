// Rendering of the main card: frame, hub section, collapse animation, scroll keeping.
import { lookClasses } from "../shared/look-options.js";
import { esc } from "../shared/util.js";
import { SKINS } from "../shared/skins.js";
import { fmtText } from "../shared/i18n.js";
import { hubIcon } from "../shared/hubs.js";
import { pageHead } from "../shared/head.js";
import { drawStyled } from "../shared/style-layers.js";

export const renderMixin = {
  // Remember the scroll position of the page (and scrollable parents) so that a re-render does not jump to the top.
  _scrollState() {
    const els = new Set([document.scrollingElement]);
    let n = this;
    while (n) { if (n.scrollHeight > n.clientHeight + 1) els.add(n); n = n.parentElement || n.getRootNode?.().host || null; }
    const saved = [...els].filter(Boolean).map((e) => [e, e.scrollTop]);
    return () => saved.forEach(([e, y]) => { if (Math.abs(e.scrollTop - y) > 1) e.scrollTop = y; });
  },

  // On first render: jump to the hub where something is running (activity, or a linked device that is on); with several, the one used last.
  _autoJump(hubs) {
    if (this._jumped || !this._info) return;
    this._jumped = true;
    if (this._edit || this._editMode || !this._jumpOn()) return;
    const run = (h) => h.current && h.current !== "PowerOff";
    const fireOn = (h) => { const f = this._fireInfo(h.id); return !!f && (f.mode === "on" || f.mode === "playing"); };
    const running = hubs.filter((h) => run(h) || fireOn(h) || this._links(h).some((l) => l.entity && this._entityOn(l.entity)));
    if (!running.length) return;
    let last = "";
    try { last = localStorage.getItem("harmony_deck_last_hub") || ""; } catch (e) { /* no storage */ }
    const pick = running.find((h) => h.id === last) || running[0];
    this._hubSel = pick.id;
    if ((run(pick) || fireOn(pick)) && this._collapseOn()) { this._hdrCollapsed = { ...(this._hdrCollapsed || {}), [pick.id]: true }; this._scrollRemote = true; this._scrollAt = Date.now(); }
  },

  _render(hubs) {
    if (hubs && this._info && !this._viewTried) this._viewRestore(hubs);
    if (hubs && !this._jumped) this._autoJump(hubs);
    const t = this._t();
    const skin = this._skin();
    const vars = { ...(SKINS[skin] || {}), ...(this._config.skin_vars || {}) };
    if (this._noBlur()) vars["--hr-blur"] = "none";
    const cols = Number(this._config.columns) || 3;
    if (cols !== 3) vars["--hr-cols"] = cols;
    const varCss = Object.entries(vars).map(([k, v]) => `${k}:${v}`).join(";");
    const hiddenHubs = new Set(this._settings().hiddenHubs || []);
    let vis = this._editMode === "settings" || this._config.entity ? hubs : hubs.filter((h) => !hiddenHubs.has(h.id));
    if (!vis.length) vis = hubs;
    if (!vis.some((h) => h.id === this._hubSel)) this._hubSel = vis[0]?.id;
    const sel = vis.find((h) => h.id === this._hubSel);
    this._visHubs = vis;
    const wide = vis.length > 1 ? `<div class="hubtabs wide"><span class="rooms-lab">${t.rooms}</span>${vis.map((h) => `<button class="${h.id === this._hubSel ? "sel" : ""} ${h.current && h.current !== "PowerOff" ? "live" : ""} ${hiddenHubs.has(h.id) ? "off" : ""}" data-hubtab="${esc(h.id)}"><span class="ico"><ha-icon icon="${esc(hubIcon({ icon: h.areaIcon }, h.name))}"></ha-icon>${this._fireDot(h.id, t)}</span><span class="rn">${this._roomName(h.name)}</span>${h.current && h.current !== "PowerOff" ? `<small>${esc(h.current)}</small>` : ""}</button>`).join("")}</div>` : "";
    const tabs = wide ? wide + this._hubStoneHtml(t, true) : "";
    this._roomTabs = wide;
    this._stoneOnly = wide ? this._hubStoneHtml(t, false) : "";
    this._tabsShown = !!tabs;
    // The note floats: in the head of the remote (_hubHtml, _headRow) or under the title of a settings page. It never moves anything.
    const warn = (this._edit || !sel ? `<div class="notepin">${this._edit && this._closeAsk ? this._closeAskHtml(t) : this._noticeHtml(t)}</div>` : "") + this._hubDownHtml(t);
    const blocks = warn + (sel ? this._hubHtml(sel, t, 0, tabs) : "");
    drawStyled(this.shadowRoot, skin, `
      <ha-card lang="${esc(this._lang())}" style="${esc(varCss)}" data-skin="${esc(skin)}" class="${lookClasses(this._config, this._settings())} ${this._fillView() ? "fv" : ""} ${this._stoneAlways() ? "stone" : ""} ${this._swipeOn() && !this._edit ? "hswipe" : ""} ${this._fadeIn ? "fadein" : ""} ${this._colorful() ? "colorful" : ""} g-${this._glow()} ks-${this._keyStyle()} lay-${this._layout()} as-${this._activeStyle()} hl-${this._labels()} ${this._edit ? `ed et-${this._etabNow()}` : ""}">
        ${this._editTool(t)}
        ${this._skinHead(skin, sel)}${blocks || `<p class="empty">${t.empty}</p>`}${this._skinTail(skin)}
      </ha-card>`);
    this._bind();
    this._fitApply();
    if (this._focusProfName) {
      this._focusProfName = false;
      requestAnimationFrame(() => { const i = this.shadowRoot.querySelector("input[data-prof-name]"); i?.scrollIntoView({ block: "center" }); i?.focus(); });
    }
    if (this._expandHub) {
      const id = this._expandHub; this._expandHub = null;
      this._animSection(id, "expand");
    }
    if (this._scrollRemote) {
      // Only once the layout is final: collapsed header, or a device remote, or collapsing is off.
      const ready = this.shadowRoot.querySelector("section.collapsed, section.cbs") || this._mode() === "devices" || !this._collapseOn();
      if (ready) { this._scrollRemote = false; requestAnimationFrame(() => this._scrollToRemote()); }
      else if (Date.now() - (this._scrollAt || 0) > 8000) this._scrollRemote = false;
    }
  },

  // Header of the modes on the card (favourites, actions, info, profiles): back = leave the page without discarding (to the settings page it was
  // opened from, else out of the mode), close = leave the mode. The settings draw their own head on each page (settings-editor.js, _setHead).
  _editTool(t) {
    if (!this._edit || this._editMode === "settings") return "";
    const m = this._editMode;
    const back = this._retPage || m === "favs" || m === "actions" ? { attr: 'data-edit="back"', label: t.navBack } : undefined;
    return `<div class="edittool">${pageHead(this._edModeHtml(t), { back, close: { attr: 'data-edit="off"', label: t.winClose } })}</div>`;
  },

  // To the very start of the remote (below the Home Assistant header, see scroll-margin-top in the style).
  _scrollToRemote() { this.shadowRoot.querySelector("section > .below")?.scrollIntoView({ behavior: "smooth", block: "start" }); },

  // Soft collapse / expand of the header parts above the remote (height and opacity), then `done` swaps the markup.
  _animSection(hubId, how, done) {
    const sec = this.shadowRoot.querySelector("section");
    let parts = [];
    try {
      if (sec && !window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) {
        parts = [...sec.querySelectorAll(":scope > .hdr > *, :scope > .stripcap, :scope > .pager, :scope > .linkbar, :scope > .infopanel, :scope > .helpbox, :scope > .grid")];
      }
    } catch (e) { parts = []; }
    if (!parts.length) { done?.(); return; }
    const clear = (el) => { ["maxHeight", "overflow", "opacity", "transition", "marginTop", "marginBottom"].forEach((k) => { el.style[k] = ""; }); };
    if (how === "collapse") {
      parts.forEach((el) => { el.style.overflow = "hidden"; el.style.maxHeight = `${el.offsetHeight}px`; });
      void sec.offsetHeight;
      parts.forEach((el) => { el.style.transition = "max-height .22s ease, opacity .2s ease, margin .22s ease"; el.style.maxHeight = "0"; el.style.opacity = "0"; el.style.marginTop = "0"; el.style.marginBottom = "0"; });
      setTimeout(() => done?.(), 230);
    } else {
      const heights = parts.map((el) => el.scrollHeight);
      parts.forEach((el) => { el.style.overflow = "hidden"; el.style.maxHeight = "0"; el.style.opacity = "0"; });
      void sec.offsetHeight;
      parts.forEach((el, i) => { el.style.transition = "max-height .22s ease, opacity .22s ease"; el.style.maxHeight = `${heights[i]}px`; el.style.opacity = "1"; });
      setTimeout(() => parts.forEach(clear), 260);
    }
  },

  // Room name for the tab: the selected room in full, the others by their first word (CSS shows the rest only on the selected tab).
  _roomName(name) {
    const m = String(name ?? "").match(/^(\S+)(\s+[\s\S]*)?$/);
    return m && m[2] ? `${esc(m[1])}<span class="rn2">${esc(m[2])}</span>` : esc(name);
  },

  _mode() { return ["settings", "profiles", "actions", "info"].includes(this._editMode) ? "activities" : this._editMode === "favs" ? "devices" : this._config.compact ? "activities" : (this._modeState || "activities"); },

  _hubHtml(h, t, index = 0, tabs = "") {
    const busy = !!h.starting;
    const cur = h.current && h.current !== "PowerOff" ? h.current : null;
    const mode = this._mode();
    const compact = !!this._config.compact;
    const hasDevices = !compact && Object.keys(this._devicesOf(h.id)).length > 0;
    const p = mode === "devices" ? 1 : 0;
    const viewBtn = hasDevices && !this._edit ? this._viewBtn(mode, t) : "";
    const pend = !!this._offPend?.[h.id] && Date.now() - this._offPend[h.id] < 8000;
    const fi = this._fireInfo(h.id);
    const fireOnly = !cur && !!fi && (fi.mode === "on" || fi.mode === "playing");
    const helpAct = cur || (fireOnly ? this._fireActivity(h) : null);
    const helpBtn = this._edit || (compact && !helpAct) ? "" : `<button class="ib ${this._helpOpen?.[h.id] ? "sel" : "hl"}" data-help="${esc(h.id)}" title="${esc(helpAct ? t.help : t.helpOff)}" ${helpAct ? "" : "disabled"}><ha-icon icon="mdi:lifebuoy"></ha-icon></button>`;
    const infoBtn = this._edit ? "" : this._gearBtn(h, t);
    const openNow = mode === "devices" ? this._device?.[h.id] : cur || fireOnly;
    const collapseBtn = !this._edit && !compact ? `<button class="ib subtle" data-hdrcollapse="${esc(h.id)}" title="${esc(openNow ? t.collapseNow : t.collapseOff)}" ${openNow ? "" : "disabled"}><ha-icon icon="mdi:chevron-up"></ha-icon></button>` : "";
    const nameTxt = this._config.title ?? h.name;
    const parts = this._statusParts(h, t, cur, busy);
    // Tools (lock, profile, help, info, collapse) sit right in the row of the room tabs, apart from the device controls.
    const tools = `<div class="bbtns">${this._lockMark(h.id, t)}${this._profChip(t)}${viewBtn}${helpBtn}${infoBtn}${collapseBtn}${this._edit ? "" : this._fsBtn(t)}</div>`;
    const top = `<div class="toprow">${this._winHtml(h, t, helpAct)}${this._edit ? "" : this._noticeHtml(t)}${tabs || (nameTxt ? `<div class="hub">${esc(nameTxt)}</div>` : '<span class="hub"></span>')}${tools}</div>`;
    // Status chips only where they add to the head: starting / switching off, Fire TV. No chip = no bar.
    const chips = parts.map((x) => x.html).filter(Boolean).join("");
    const bar = chips ? `<div class="bar"><div class="chips">${chips}</div></div>` : "";
    const boxes = "";
    // Compact status bar (option of the profile): one slim row while an activity runs.
    if (!this._edit && !compact && this._compactOn() && (cur || busy || fireOnly)) {
      return this._cbarSection(h, t, { cur, busy, fireOnly, helpAct, helpBtn, infoBtn, bar, viewBtn, pend, mode, index });
    }
    let body;
    if (this._edit || !hasDevices) {
      body = mode === "devices" ? this._devicesView(h, cur, t) : this._activitiesView(h, cur, busy, t, index);
    } else {
      body = `<div class="pager" data-pager data-p="${p}"><div class="track" style="transform: translateX(${-p * 100}%)">
          <div class="pane" data-pane="0">${this._activitiesView(h, cur, busy, t, index, "grid")}</div>
          <div class="pane" data-pane="1">${this._devicesView(h, cur, t, "list")}</div></div></div>
        <div class="below">${this._edit ? "" : this._seqPanel(h, t)}${mode === "devices" ? this._devicesView(h, cur, t, "below") : this._activitiesView(h, cur, busy, t, index, "below")}${this._edit ? "" : this._actionsBlock(h, cur, t)}</div>`;
    }
    // Settings: the room is chosen under "Räume und Geräte", so no room tabs above the pages.
    if (this._edit) return `<section class="editview">${this._editMode === "settings" ? "" : `<div class="hdr">${tabs}</div>`}${this._editBody(h, t, body)}</section>`;
    const cap = hasDevices && !this._edit ? `<div class="stripcap">${mode === "devices" ? t.devicesTab : t.activities}</div>` : "";
    // Big remote open and auto-collapse on: show only one line (room, what runs, arrow, tools) plus the remote.
    if (!this._edit && !compact && openNow && this._hdrCollapsed?.[h.id]) {
      const below = mode === "devices" ? this._devicesView(h, cur, t, "below") : this._activitiesView(h, cur, busy, t, index, "below");
      // The step list of an action opens below the action keys here, so the remote stays where it is.
      const hdr = this._foldedRow(h, t, { cur, busy, fireOnly, helpAct, helpBtn, infoBtn, pend, mode, parts, room: tabs ? "" : nameTxt });
      return `<section class="collapsed"><div class="hdr">${hdr}</div><div class="fitbox">${boxes}${below}${this._actionsBlock(h, cur, t)}</div>${this._seqPanel(h, t)}</section>`;
    }
    return `<section><div class="hdr">${top}${bar}</div>${boxes}${cap}${body}</section>`;
  },

  // What runs in a room: short texts (collapsed head, "all off") and, where they add something, chips (html).
  // A start or switching off shows on its tile (slow press); the chip is only for a starting activity whose tile is hidden. Linked network devices have texts only.
  _statusParts(h, t, cur, busy) {
    const out = [];
    if (busy || cur) {
      const st = busy ? fmtText(t.harmonyStarting, [h.starting]) : cur;
      const chipText = busy && h.starting !== "PowerOff" && this._hidden(h.id).has(h.starting) ? st : "";
      const html = chipText ? `<span class="status chip active ${busy ? "busy" : ""}" title="${esc(busy ? t.starting(h.starting) : t.running(cur))}"><ha-icon icon="mdi:remote"></ha-icon><span class="ct">${esc(t.harmonyLabel)}: ${esc(chipText)}</span></span>` : "";
      out.push({ text: st, html });
    }
    const fi = this._fireInfo(h.id);
    const fbar = this._fireBar(h.id, t);
    if (fbar) out.push({ text: fi.appInfo ? `${t.fireLabel} ${fi.appInfo.name}` : t.fireLabel, html: fbar });
    for (const [dev, link] of Object.entries(this._settings().directDevices?.[h.id] || {}).sort(([a], [b]) => a.localeCompare(b))) {
      if (!link?.entity || link.fire || (fi && link.entity === fi.entity)) continue;
      const st = this._hass?.states?.[link.entity];
      if (!st || ["off", "standby", "unavailable", "unknown"].includes(st.state)) continue;
      const src = st.attributes?.source;
      out.push({ text: src ? `${dev} ${src}` : dev, html: "" });
    }
    return out;
  },

  // Events of the frame: room tabs, slider, collapsing.
  _bindFrame(root) {
    this._bindView();
    this._syncPress(root);
    root.querySelectorAll("[data-note]").forEach((b) => b.addEventListener("click", () => { clearTimeout(this._noteT); this._note = null; this._redraw(true); }));
    root.querySelectorAll("[data-hdrcollapse]").forEach((b) => b.addEventListener("click", () => {
      const hub = b.dataset.hdrcollapse;
      this._animSection(hub, "collapse", () => { this._hdrCollapsed = { ...(this._hdrCollapsed || {}), [hub]: true }; this._scrollRemote = true; this._scrollAt = Date.now(); this._rerender(); });
    }));
    root.querySelectorAll("[data-hdr]").forEach((b) => b.addEventListener("click", () => { this._hdrCollapsed = { ...(this._hdrCollapsed || {}), [b.dataset.hdr]: false }; this._expandHub = b.dataset.hdr; this._rerender(); }));
  },

  // Key in the head for the other view (activities / devices). It shows where it leads to.
  _viewBtn(mode, t) {
    const to = mode === "devices" ? "activities" : "devices";
    const tip = to === "devices" ? t.devicesTab : t.activities;
    return `<button class="ib vsw" data-view="${to}" title="${esc(tip)}" aria-label="${esc(tip)}"><ha-icon icon="${to === "devices" ? "mdi:devices" : "mdi:remote"}"></ha-icon></button>`;
  },

  // The two lists lie side by side in the pager; the key above slides to the other one.
  _bindView() {
    const root = this.shadowRoot;
    const pager = root.querySelector("[data-pager]"), track = pager?.querySelector(".track");
    const panes = pager ? [...pager.querySelectorAll(".pane")] : [];
    const apply = (p, animate) => {
      if (!pager) return;
      track.style.transition = animate ? "transform .22s ease" : "none";
      track.style.transform = `translateX(${-p * 100}%)`;
      pager.style.transition = animate ? "height .22s ease" : "none";
      pager.style.height = `${panes[p].offsetHeight}px`;
    };
    let p = Number(pager?.dataset.p || 0);
    this._ro?.disconnect();
    if (pager) {
      apply(p, false);
      this._ro = new ResizeObserver(() => apply(p, false));
      panes.forEach((e) => this._ro.observe(e));
    }
    root.querySelectorAll("[data-view]").forEach((b) => b.addEventListener("click", () => {
      const mode = b.dataset.view;
      this._buzz();
      if (pager) { this._ro?.disconnect(); p = mode === "devices" ? 1 : 0; apply(p, true); }
      setTimeout(() => { if (mode !== this._mode()) { this._modeState = mode; this._rerender(); } }, pager ? 230 : 0);
    }));
  },

  // A redraw replaces the tiles: the slow press of a starting activity goes on where it was instead of starting again.
  _syncPress(root) {
    root.querySelectorAll(".tile.going").forEach((e) => e.getAnimations?.({ subtree: true }).forEach((a) => {
      if (/^hdpress/.test(a.animationName || "")) a.startTime = 0;
    }));
  },
};

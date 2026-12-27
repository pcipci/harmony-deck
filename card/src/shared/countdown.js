// Time block shared by both cards: the switch-off timer (main card, security card) and the release of the lock.
// Minutes to choose from, or what is left with "+30 min" and an end key. The minutes are updated in place, never by a redraw.
import { esc } from "./util.js";
import { fmtText } from "./i18n.js";

export const MORE = 30;
export const TIMER_MINUTES = [15, 30, 45, 60, 90, 120];
const MIN = 60000;

/** End as a number (ms) or null; an end that passed a moment ago still counts, the integration is about to act. */
export function endTime(iso, now = Date.now()) {
  const at = Date.parse(iso || "");
  return Number.isFinite(at) && at > now - 30000 ? at : null;
}

export const minutesLeft = (end, now = Date.now()) => Math.max(1, Math.ceil((end - now) / MIN));

/** "22:45", on another day with the day in front (days: names of the chosen language, Monday first). */
export function clockTime(at, days = [], now = Date.now()) {
  const d = new Date(at);
  if (isNaN(d)) return "";
  const time = d.toLocaleTimeString(undefined, { hour: "2-digit", minute: "2-digit" });
  return new Date(now).toDateString() === d.toDateString() ? time : `${days[(d.getDay() + 6) % 7] || ""} ${time}`.trim();
}

/** Text with the minutes left ({0} in fmt); tickLeft keeps it up to date. */
export const leftHtml = (tag, end, fmt, cls = "") => `<${tag} class="${cls}" data-left="${end}" data-leftfmt="${esc(fmt)}">${esc(fmtText(fmt, [minutesLeft(end)]))}</${tag}>`;

/**
 * The block. name: what the keys belong to (data-zt="<name>:<action>"), end: running until (ms) or null,
 * stop: {label, icon} of the end key, dis: "disabled" or "".
 */
export function timeBlock(t, { name, minutes, end, stop, dis = "" }) {
  const key = (act, icon, label, min = "") => `<button type="button" class="pbtn" data-zt="${name}:${act}" ${min ? `data-min="${min}"` : ""} ${dis}>${icon ? `<ha-icon icon="${icon}"></ha-icon>` : ""}<span>${esc(label)}</span></button>`;
  if (!end) return `<div class="zt"><div class="ztg">${minutes.map((m) => key("start", "", fmtText(t.minShort, [m]), m)).join("")}</div></div>`;
  return `<div class="zt run"><div class="ztl zt-${name}">${leftHtml("b", end, t.minShort)}<span>${esc(fmtText(t.timerAt, [clockTime(end, t.sec?.days)]))}</span></div>
    <div class="ztk">${key("more", "mdi:plus", fmtText(t.minShort, [MORE]), MORE)}${key("stop", stop.icon, stop.label)}</div></div>`;
}

/** root.querySelectorAll of the keys: cb(name, action, minutes, button). */
export function bindTimeBlock(root, cb) {
  root.querySelectorAll("[data-zt]").forEach((b) => b.addEventListener("click", (e) => {
    e.stopPropagation();
    const [name, act] = b.dataset.zt.split(":");
    cb(name, act, Number(b.dataset.min) || 0, b);
  }));
}

/** Writes the minutes left where they changed. Returns the ms until the next change (null: nothing runs), changed: something was written. */
export function tickLeft(root, now = Date.now()) {
  let next = null, changed = false;
  root?.querySelectorAll("[data-left]").forEach((el) => {
    const end = Number(el.dataset.left), text = fmtText(el.dataset.leftfmt, [minutesLeft(end, now)]);
    const shown = el.querySelector("[data-segtxt]")?.getAttribute("aria-label") ?? el.textContent;
    if (shown !== text) { el.textContent = text; changed = true; }
    const rest = end - now;
    if (rest > 0) next = Math.min(next ?? Infinity, (rest % MIN || MIN) + 30);
  });
  return { next, changed };
}

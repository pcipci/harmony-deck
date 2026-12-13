// One header for every sub page (0.37): "back" (one level up), centred title, "close" (leave the page).
// `title` is HTML (the caller escapes it). `back` / `close` are {attr, label}: attr = the data attribute the page's own handler
// listens for (e.g. `data-hubsub=""`), label = tooltip and accessible name. Without back or close an empty slot keeps the title centred.
import { esc } from "./util.js";

export function pageHead(title, { back, close } = {}) {
  const btn = (cls, o, icon) => (o
    ? `<button type="button" class="phbtn ${cls}" ${o.attr || ""} title="${esc(o.label || "")}" aria-label="${esc(o.label || "")}"><ha-icon icon="${icon}"></ha-icon></button>`
    : '<span class="phgap"></span>');
  return `<div class="phead">${btn("phback", back, "mdi:chevron-left")}<div class="phtitle">${title}</div>${btn("phclose", close, "mdi:close")}</div>`;
}

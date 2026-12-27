// Room switch of both cards: wide = tabs with names; narrow = one stone (icon and name) that opens a small menu.
import { esc } from "./util.js";

export const stoneIco = ({ icon, tag, extra = "" }) => `<span class="ico"><ha-icon icon="${esc(icon)}"></ha-icon>${extra}${tag ? `<i class="stag">${esc(tag)}</i>` : ""}</span>`;

/** The stone of the room shown. ico: stoneIco(...), withName: the name stands next to it. */
export const stoneHtml = ({ name, live, ico }, { label, open, withName }) => `<div class="hubtabs stonebox"><button type="button" class="sel ${live ? "live" : ""}" data-hubmenu title="${esc(name)}" aria-label="${esc(`${label}: ${name}`)}" aria-haspopup="menu" aria-expanded="${!!open}">${ico}${withName ? `<span class="rn stname">${esc(name)}</span>` : ""}</button></div>`;

/** Small vertical menu under the stone: rows of {id, name, sub, live, on, ico, mark} (mark = symbol at the end of the row). */
export const roomMenuHtml = (rows) => `<div class="hmenu win hubmenu" data-kind="hubs" role="menu"><div class="wbody">${rows.map((h) => `<button type="button" class="mentry hubpick ${h.on ? "on" : ""} ${h.live ? "live" : ""}" data-hubpick="${esc(h.id)}" title="${esc(h.name)}">${h.ico}<span class="hpn"><b>${esc(h.name)}</b>${h.sub ? `<small>${esc(h.sub)}</small>` : ""}</span>${h.mark ? `<ha-icon class="hpmark" icon="${esc(h.mark)}"></ha-icon>` : ""}</button>`).join("")}</div></div>`;

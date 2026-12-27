// Body of the window "Which app is this?" (main card and security card): the apps of the list, below a field for another name.
import { esc } from "./util.js";

export const appBadge = (info) => (info
  ? `<i class="appbadge" style="--c:${esc(info.color)};--fg:${esc(info.fg)}">${info.icon ? `<ha-icon icon="${esc(info.icon)}"></ha-icon>` : `<b>${esc(info.abbr)}</b>`}</i>`
  : '<ha-icon icon="mdi:television-play"></ha-icon>');

export const assignBody = (apps, name, t) => `<div class="ehint">${esc(t.assignHint)}</div>
      <div class="plist">${apps.map((a) => `<button type="button" class="mentry" data-appis="${esc(a.name)}">${appBadge({ color: "#546e7a", fg: "#fff", icon: "", abbr: a.name.slice(0, 2), ...a })}<span>${esc(a.name)}</span></button>`).join("")}</div>
      <div class="profnew"><input type="text" data-appname maxlength="40" placeholder="${esc(t.assignOther)}" value="${esc(name || "")}"><button type="button" class="pbtn pri" data-appok><ha-icon icon="mdi:check"></ha-icon><span>${esc(t.assignDo)}</span></button></div>`;

// done(name): an app was picked or a name typed; typed(text): the field changed.
export function bindAssignBody(root, done, typed) {
  root.querySelectorAll("[data-appis]").forEach((b) => b.addEventListener("click", () => done(b.dataset.appis)));
  const field = root.querySelector("input[data-appname]");
  field?.addEventListener("input", () => typed(field.value));
  field?.addEventListener("keydown", (e) => { if (e.key === "Enter") done(field.value); });
  root.querySelector("[data-appok]")?.addEventListener("click", () => done(field?.value));
}

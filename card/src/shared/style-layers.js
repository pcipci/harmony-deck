// Draws a card with only the style sheets it needs: the base, the skin shown and what the card adds itself, in this order.
// Each one is a <style> of its own that stays in place while the markup behind it is replaced, so an ordinary redraw does not
// touch the CSS. Plain <style> instead of adoptedStyleSheets: works in every webview, and styles added from outside (card-mod)
// keep their place in the cascade behind these.
import { BASE_CSS } from "./base-css.js";
import { SKIN_CSS } from "./skins/index.js";

const SLOTS = ["base", "skin", "card"];

// The frame (ha-card) stays as well and only gets new attributes and content. A new one has no height until it has drawn itself,
// a moment after the draw: everything below jumped up and back with every redraw, and heights measured right after it were 0.
function fillFrame(frame, next) {
  for (const { name } of [...frame.attributes]) if (!next.hasAttribute(name)) frame.removeAttribute(name);
  for (const { name, value } of [...next.attributes]) if (frame.getAttribute(name) !== value) frame.setAttribute(name, value);
  const foreign = [...frame.children].filter((el) => el.localName === "card-mod");   // put in once by card-mod, not ours
  frame.replaceChildren(...next.childNodes, ...foreign);
}

/** root: shadow root of the card, skin: key of the skin shown, html: markup of the card, extra: CSS of this card only. */
export function drawStyled(root, skin, html, extra = "") {
  let styles = root._hrStyles;
  if (!styles || styles.some((s) => s.parentNode !== root)) {
    styles = SLOTS.map((slot) => { const s = document.createElement("style"); s.dataset.hr = slot; return s; });
    root.replaceChildren(...styles);
    root._hrStyles = styles;
  }
  const last = styles[styles.length - 1];
  [BASE_CSS, SKIN_CSS[skin] || "", extra].forEach((css, i) => { if (styles[i]._css !== css) { styles[i]._css = css; styles[i].textContent = css; } });
  const frame = last.nextElementSibling;
  if (frame?.localName === "ha-card") {
    const box = document.createElement("template");
    box.innerHTML = html;
    fillFrame(frame, box.content.querySelector("ha-card"));
    return;
  }
  while (last.nextSibling) last.nextSibling.remove();
  last.insertAdjacentHTML("afterend", html);
}

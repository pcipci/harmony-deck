// Skins with segment letters (trait segFont): every short text of a card in segment letters. The normal text stays as aria-label;
// longer texts or characters the segment font lacks keep the normal font.
import { segSvg } from "./segfont.js";

// A long name with a hyphen or space ("Panasonic-Mini-System") is split there into two larger lines instead of one tiny one.
const TWO_MIN = 12;
export function splitTwo(text) {
  const str = String(text ?? "").trim();
  if (str.length < TWO_MIN) return null;
  const cuts = [];
  for (let i = 1; i < str.length - 1; i++) { if (str[i] === "-" || str[i] === " ") cuts.push(i); }
  if (!cuts.length) return null;
  const mid = str.length / 2;
  const at = cuts.reduce((best, c) => (Math.abs(c - mid) < Math.abs(best - mid) ? c : best), cuts[0]);
  const first = (str[at] === "-" ? str.slice(0, at + 1) : str.slice(0, at)).trim(), second = str.slice(at + 1).trim();
  return first && second ? [first, second] : null;
}

const WRAP = ".tnote > span, .secstate, .etitle, .shead b, .seclog > span, .stwo b";

// Walks all text nodes, skipping form fields, so keys, labels, tabs and tiles are covered.
export function segNames(root) {
  const card = root.querySelector("ha-card");
  if (!card) return;
  const skip = "select, option, textarea, input, style, script, svg, code, .setrow small, [data-segtxt]";
  const walker = card.ownerDocument.createTreeWalker(card, 4);
  const nodes = [];
  for (let n = walker.nextNode(); n; n = walker.nextNode()) { if (n.nodeValue.trim() && !n.parentElement.closest(skip)) nodes.push(n); }
  nodes.forEach((n) => {
    // Lines that may be long: word by word, so they can wrap.
    if (n.parentElement.closest(WRAP)) {
      const words = n.nodeValue.trim().split(/\s+/).map((w) => segSvg(w.replace(/[.,]$/, ""), 12));
      if (words.some((w) => !w)) return;
      const line = card.ownerDocument.createElement("span");
      line.dataset.segtxt = "1"; line.className = "segline"; line.setAttribute("aria-label", n.nodeValue.trim()); line.innerHTML = words.join(" ");
      n.replaceWith(line);
      return;
    }
    const inTile = !!n.parentElement.closest(".tile"), big = !!n.parentElement.closest(".ztl b");
    let svg = segSvg(n.nodeValue, big ? 22 : inTile ? 16 : 12);
    const two = inTile && svg && !n.parentElement.closest(".offin") ? splitTwo(n.nodeValue) : null;
    if (two) { const a = segSvg(two[0], 16), b = segSvg(two[1], 16); if (a && b) svg = `${a}<br>${b}`; }
    if (!svg) return;
    const sp = card.ownerDocument.createElement("span");
    sp.dataset.segtxt = "1"; sp.setAttribute("aria-label", n.nodeValue.trim()); sp.innerHTML = svg;
    n.replaceWith(sp);
  });
}

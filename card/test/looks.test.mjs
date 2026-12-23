// Guards for display bugs that were found by looking at the card (0.41): each check names what broke.
import assert from "node:assert/strict";
import { hubMenuMixin } from "../src/deck/hubmenu.js";
import { BASE_CSS } from "../src/shared/base-css.js";
import { SKIN_CSS } from "../src/shared/skins/index.js";

// --- changing to a room with another skin fades in once; later redraws do not blink
{
  const fades = [], timers = [];
  globalThis.window = { matchMedia: () => ({ matches: false }) };
  const realTimeout = globalThis.setTimeout;
  globalThis.setTimeout = (fn) => { timers.push(fn); };
  const c = Object.assign(Object.create(hubMenuMixin), {
    shadowRoot: { querySelector: () => ({ style: {} }) }, _hubSel: "a", _skinFor: (id) => (id === "b" ? "paper" : "dark"), _skin: () => "dark", _rerender() { fades.push(!!this._fadeIn); },
  });
  c._hubGo("b"); timers.forEach((f) => f());
  c._rerender(); c._hubGo("b");
  globalThis.setTimeout = realTimeout;
  assert.deepEqual(fades, [true, false, false], "only the draw after the room change fades");
}

// --- the edit bar is position: sticky; overflow: hidden on the card would take it out of view
for (const [skin, css] of Object.entries(SKIN_CSS)) {
  const card = [...css.matchAll(/(?:^|\})\s*ha-card\[data-skin="\w+"\]\s*\{([^}]*)\}/gm)].map((m) => m[1]).join(";");
  const last = [...card.matchAll(/(?:^|[;\s])overflow:\s*(\w+)/g)].at(-1)?.[1];
  assert.notEqual(last, "hidden", `${skin}: overflow: clip instead of hidden on the card`);
}

// --- skins with activities as a list: the off tile must not open new columns with its span
for (const [skin, css] of Object.entries(SKIN_CSS)) {
  if (/\.grid \{ grid-template-columns: 1fr/.test(css)) assert.match(css, /\.grid > \* \{ grid-column: auto !important; \}/, skin);
}

// --- a skin that hides the key symbols keeps the star and the eye
assert.match(SKIN_CSS.thermal, /ha-icon:not\(\.star\) \{ display: none; \}/);

// --- the arrow of an action keeps its symbol where tile symbols are hidden, and the dot leaves its corner
assert.match(BASE_CSS, /\.actbtn \.actmore ha-icon \{ display: block !important;/);
assert.match(BASE_CSS, /\.acttile:has\(> \.actmore\) \.acttag \{ right: auto;/);

// --- tap areas: the shared rule covers the small controls, and thermal's slanted colour keys do not cut theirs off
const tap = BASE_CSS.match(/:is\(([^{]*)\)::before \{ content: ""; position: absolute;\s*inset: clamp/)?.[1] || "";
for (const c of [".ib", ".steplab", ".pchip", ".fchip", ".fitlink", ".pnudge", ".pbtn", ".dname.ksec", "summary"]) assert.ok(tap.includes(c), `${c} lost its tap area`);
assert.match(BASE_CSS, /\.key\.color[^{]*::before \{[^}]*50% - 18px/);
assert.match(SKIN_CSS.thermal, /\.key\.color:enabled:not\(\.locked\) \{ clip-path: polygon\(-5px -14px/);

console.log("looks ok");

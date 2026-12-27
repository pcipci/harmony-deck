// The card is drawn again when a listed field or value changes (deck/redraw.js) or when asked for: never by hand on the draw key.
import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { DRAW_FIELDS, DRAW_STATES, redrawMixin } from "../src/deck/redraw.js";
import { DRAW_FIELDS as SEC_FIELDS } from "../src/security/view.js";

const src = new URL("../src/", import.meta.url);
const files = readdirSync(src, { recursive: true }).map(String).filter((f) => f.endsWith(".js")).map((f) => [f.replaceAll("\\", "/"), readFileSync(new URL(f, src), "utf8")]);

// --- only these places write the draw key; no draw is forced around _redraw
const writers = files.flatMap(([f, text]) => [...text.matchAll(/\._key\s*=(?!=).*/g)].map((m) => `${f}: ${m[0]}`)).sort();
assert.deepEqual(writers, [
  "deck/card.js: ._key = key;",
  'deck/redraw.js: ._key = soft ? "soft" : ""; },',
  "security/view.js: ._key = \"\"; this._render(); },",
  "security/view.js: ._key = key;",
], "use _redraw, _rerender or _stale");

// --- every listed field exists as a state of the card
for (const [dir, fields] of [["deck/", DRAW_FIELDS], ["security/", SEC_FIELDS]]) {
  const text = files.filter(([f]) => f.startsWith(dir)).map(([, x]) => x).join("\n");
  assert.equal(new Set(fields).size, fields.length);
  for (const f of fields) assert.ok(new RegExp(`(this|c)\\.${f}\\s*(\\|\\||\\?\\?)?=(?!=)|\\b${f}:`).test(text), `${dir}${f} is never set`);
}

// --- each of them changes the key
const hubs = [{ id: "remote.a", name: "A", state: "on", current: "TV", starting: null, list: ["TV"] }];
const make = () => Object.assign(Object.create(redrawMixin), {
  _hass: { states: { "light.x": { state: "off" } } }, w: 1, m: 1, f: { mode: "a", app: "b" }, l: false, sl: new Set(), s: { state: "idle" },
  _offAt() { return this.o; }, _watched() { return this.w; }, _mediaSig() { return this.m; }, _fireInfo() { return this.f; }, _lockInfo() { return this.l; }, _secLocked() { return this.sl; }, _seqState() { return this.s; },
  _actionList: () => [{ steps: [{ type: "ha", entity: "light.x" }, { type: "wait" }] }],
});
const base = make()._drawKey(hubs);
assert.equal(make()._drawKey(hubs), base);
for (const f of DRAW_FIELDS) { const c = make(); c[f] = "changed"; assert.notEqual(c._drawKey(hubs), base, f); }
const CHANGES = {
  hubs: [(c, h) => { h.name = "B"; }, (c, h) => { h.state = "off"; }, (c, h) => { h.current = ""; }, (c, h) => { h.starting = "TV"; }, (c, h) => { h.list = []; }],
  watched: [(c) => { c.w = 2; }], media: [(c) => { c.m = 2; }], fire: [(c) => { c.f = null; }, (c) => { c.f.app = "c"; }],
  lock: [(c) => { c.l = true; }, (c) => { c.sl = new Set(["TV"]); }], actionStates: [(c) => { c._hass.states["light.x"].state = "on"; }],
  timer: [(c) => { c.o = 5; }],
  sequence: [(c) => { c.s = { state: "running" }; }, (c) => { c.s.step = 2; }],
};
assert.deepEqual(Object.keys(CHANGES), Object.keys(DRAW_STATES), "a new entry of DRAW_STATES needs its change here");
for (const [name, list] of Object.entries(CHANGES)) for (const change of list) { const c = make(), h = { ...hubs[0] }; change(c, h); assert.notEqual(c._drawKey([h]), base, name); }

// --- the real card: an update without a change does not draw; a listed field, _stale and _redraw do
globalThis.HTMLElement = globalThis.HTMLElement || class {};
globalThis.requestAnimationFrame = globalThis.requestAnimationFrame || ((fn) => setTimeout(fn, 0));
const { HarmonyDeckCard } = await import("../src/deck/card.js");
{
  const c = Object.create(HarmonyDeckCard.prototype);
  const hass = { language: "en", states: { "remote.a": { state: "on", attributes: { friendly_name: "A", activity_list: ["PowerOff", "TV"], current_activity: "TV" } } }, callWS: async () => ({}) };
  let draws = 0;
  Object.assign(c, { _config: {}, _hass: hass, _text: {}, _textLang: "en", _info: { hubs: {}, settings: {} }, _render() { draws++; }, _mmWatch() {}, _slWatch() {}, _eyeUpdate() {}, _viewSave() {}, _scrollState: () => null });
  const after = (fn) => { const n = draws; fn(); return draws - n; };
  c.hass = hass;
  assert.equal(draws, 1);
  assert.equal(after(() => { c.hass = { ...hass }; }), 0, "nothing changed");
  assert.equal(after(() => { c._noSuchField = 1; c.hass = hass; }), 0);
  for (const f of DRAW_FIELDS.filter((x) => x !== "_info")) assert.equal(after(() => { c[f] = { a: f }; c.hass = hass; }), 1, f);
  assert.equal(after(() => c._redraw()), 1);
  assert.equal(after(() => c._rerender()), 1);
  assert.equal(after(() => c._stale()), 0, "only marked");
  assert.equal(after(() => { c.hass = hass; }), 1, "drawn with the next update");
  c._pressed = true; c._drawLater = () => {};
  assert.equal(after(() => c._redraw(true)), 0, "a soft redraw waits");
  assert.equal(after(() => c._redraw()), 1, "a redraw the user asked for does not");
}
console.log("redraw ok");

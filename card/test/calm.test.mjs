// 0.41.1: the cards register only when Home Assistant is ready, a redraw keeps the frame (no jump), the time fields of the
// security card are not replaced while they are used, and the step list of an action also opens under a folded head.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { whenFrontendReady } from "../src/shared/ready.js";
import { cbarMixin } from "../src/deck/cbar.js";
import { securityViewMixin } from "../src/security/view.js";

const src = (p) => readFileSync(new URL(`../src/${p}`, import.meta.url), "utf8");

// --- registration waits for the main element, on another page for the time limit
{
  const waiting = {};
  const registry = { whenDefined: (n) => new Promise((r) => { waiting[n] = r; }) };
  let ready = false;
  const p = whenFrontendReady(registry, 60000).then(() => { ready = true; });
  await new Promise((r) => setTimeout(r, 5));
  assert.equal(ready, false);
  waiting["home-assistant"]();
  await p;
  assert.equal(ready, true);
  setTimeout(() => {}, 20);
  await whenFrontendReady({ whenDefined: () => new Promise(() => {}) }, 5);
  assert.match(src("index.js"), /whenFrontendReady\(\)\.then\(register\)/);
}

// --- the frame stays in place
{
  const s = src("shared/style-layers.js");
  assert.match(s, /fillFrame\(frame, /);
  assert.match(s, /"card-mod"/, "styles put in by card-mod survive a redraw");
}

// --- security card: a time being entered holds the redraw, then it is made up for
{
  const c = Object.create(securityViewMixin);
  let active = { localName: "input", type: "time" }, draws = 0;
  Object.defineProperty(c, "shadowRoot", { value: { get activeElement() { return active; } } });
  c._redraw = () => { if (!c._holdDraw()) draws++; };
  c._enteredAt = Date.now();
  c._redraw();
  assert.equal(draws, 0);
  active = null; c._pressed = true;
  await new Promise((r) => { setTimeout(r, 350); });
  assert.equal(draws, 0, "the button under the finger stays");
  c._pressed = false;
  await new Promise((r) => { setTimeout(r, 350); });
  assert.equal(draws, 1);
  active = { localName: "input", type: "checkbox" };
  assert.equal(c._holdDraw(), false);
  active = { localName: "input", type: "time" }; c._enteredAt = Date.now() - 60000;
  assert.equal(c._holdDraw(), false, "a forgotten field does not hold for ever");
}

// --- one device, several devices
{
  const c = Object.create(cbarMixin);
  const n = (k) => { Object.assign(c, { _cbOpen: () => false, _offAt: () => null, _winKeep: () => "", _offTip: (h, t, p) => p, _fireInfo: () => null, _setupOf: () => Array(k).fill({}), _cbSev: () => "", _actIcon: () => "", _winHtml: () => "", _noticeHtml: () => "", _lockMark: () => "", _profChip: () => "", _fsBtn: () => "", _activitiesView: () => "", _seqPanel: () => "", _actionsBlock: () => "" });
    return c._cbarSection({ id: "a" }, { cbarDevice: "{0} Gerät", cbarDevices: "{0} Geräte" }, { cur: "TV", mode: "activities" }); };
  assert.match(n(1), /<small>1 Gerät<\/small>/);
  assert.match(n(2), /<small>2 Geräte<\/small>/);
}

// --- folded head: the step list is there too, below the remote
assert.match(src("deck/render.js"), /<section class="collapsed">[^`]*_actionsBlock\(h, cur, t\)\}<\/div>\$\{this\._seqPanel\(h, t\)\}<\/section>/);
console.log("calm ok");

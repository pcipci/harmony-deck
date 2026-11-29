// Regression test: "hold to switch" (hold_switch) must start exactly the held activity, nothing else.
//   NODE_PATH=/opt/node-tools/node_modules node /tmp/bugfix/test.mjs [cardDir]
// cardDir defaults to /tmp/bugfix/card (patched); pass /tmp/bugfix/card.orig to see the failures of 0.28.0.
// Hub, translations and Home Assistant are faked; touches go through CDP (Chromium touch emulation).
import { createRequire } from "module";
import { execFileSync } from "child_process";
import fs from "fs";
import os from "os";
import path from "path";

const require = createRequire(import.meta.url);
const { chromium } = require("playwright");
const CARD = path.resolve(process.argv[2] || "/tmp/bugfix/card");
const TR = "/mnt/project-files/harmony-deck/custom_components/harmony_deck/frontend/translations/";
const BUNDLE = path.join(fs.mkdtempSync(path.join(os.tmpdir(), "hdtest-")), "card.js");
if (!fs.existsSync(path.join(CARD, "node_modules"))) fs.symlinkSync("/tmp/bugfix/card/node_modules", path.join(CARD, "node_modules"));
execFileSync(process.execPath, [path.join(CARD, "build.mjs"), BUNDLE], { stdio: "ignore" });

const ACTS = ["PowerOff", "Fernsehen", "Bluray", "Radio", "Spiele", "Musik", "Apple TV"];

async function setup(browser, o = {}) {
  const ctx = await browser.newContext({ viewport: { width: 460, height: 1400 }, hasTouch: !!o.touch, isMobile: !!o.touch });
  const p = await ctx.newPage();
  const errs = []; p.on("pageerror", (e) => errs.push(String(e)));
  await p.route("http://hd.test/**", async (r) => {
    const u = new URL(r.request().url());
    if (u.pathname.startsWith("/harmony_deck/translations/")) return r.fulfill({ body: fs.readFileSync(TR + u.pathname.split("/").pop()), contentType: "application/json" });
    return r.fulfill({ body: "<html><body style=\"margin:0\"></body></html>", contentType: "text/html" });
  });
  await p.goto("http://hd.test/");
  await p.evaluate(() => customElements.define("ha-icon", class extends HTMLElement {}));
  await p.addScriptTag({ path: BUNDLE });
  await p.evaluate(async (o) => {
    const hubs = o.hubs;
    const c = document.createElement("harmony-deck-card"); document.body.appendChild(c);
    c.setConfig({ type: "custom:harmony-deck-card", language: "de", hold_switch: true, collapse_header: o.collapse ?? false });
    const ih = {};
    for (const id of Object.keys(hubs)) ih[id] = { name: id, devices: { TV: ["PowerOn", "PowerOff", "VolumeUp", "VolumeDown"] }, setup: {}, deviceMeta: {}, area: { name: hubs[id].area || id } };
    const info = { hubs: ih, settings: { holdSwitch: true }, profile: { active: "P", names: ["P"], assigned: "P", usersOf: {} }, users: [], assign: {}, lock: {}, packages: {}, diagnostics: {}, version: "x" };
    const states = {};
    for (const [id, h] of Object.entries(hubs)) states[id] = { state: h.cur ? "on" : "off", attributes: { friendly_name: id, activity_list: h.acts, current_activity: h.cur || "PowerOff", activity_starting: null } };
    window.__calls = [];
    window.__set = (id, st, attrs) => { const s = c._hass.states[id]; c.hass = { ...c._hass, states: { ...c._hass.states, [id]: { state: st ?? s.state, attributes: { ...s.attributes, ...attrs } } } }; };
    // Fake hub: after remote.turn_on it reports "starting", optionally a short PowerOff, then the new activity.
    window.__hubBlip = !!o.blip;
    c.hass = { language: "de", user: { is_admin: true }, states, entities: {}, devices: {}, areas: {}, connection: {},
      callWS: async (m) => (m.type === "harmony_deck/info" ? JSON.parse(JSON.stringify(info)) : {}),
      callService: async (d, s, data) => {
        window.__calls.push([d, s, { ...data }]);
        if (s !== "turn_on" || !o.hubSim) return;
        const id = data.entity_id, act = data.activity;
        setTimeout(() => __set(id, "on", { activity_starting: act }), 80);
        if (window.__hubBlip) setTimeout(() => __set(id, "off", { current_activity: "PowerOff", activity_starting: "PowerOff" }), 250);
        setTimeout(() => __set(id, "on", { current_activity: act, activity_starting: null }), 900);
      } };
    await new Promise((r) => setTimeout(r, 400));
    c._hdrCollapsed = {}; c._key = ""; c.hass = c._hass;          // header open: the tiles are visible
    await new Promise((r) => setTimeout(r, 100));
  }, o);
  return { p, ctx, errs };
}

const card = (p, fn, arg) => p.evaluate(([f, a]) => new Function("c", "a", f)(document.querySelector("harmony-deck-card"), a), [fn, arg]);
const redraw = (p) => card(p, "c._rerender();");
const started = async (p) => (await p.evaluate(() => window.__calls)).filter((c) => c[1] === "turn_on").map((c) => `${c[2].entity_id}:${c[2].activity}`);
async function center(p, act, hub) {
  const bb = await p.locator(`harmony-deck-card >> button.tile[data-act="${act}"]${hub ? `[data-hub="${hub}"]` : ""}`).boundingBox();
  return { x: bb.x + bb.width / 2, y: bb.y + bb.height / 2 };
}
// Press, run `during` while the finger is down, release after `ms` in total.
async function press(p, { act, hub, ms, touch, during }) {
  const c = await center(p, act, hub);
  const t0 = Date.now();
  let cdp;
  if (touch) { cdp = await p.context().newCDPSession(p); await cdp.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [{ x: c.x, y: c.y }] }); }
  else { await p.mouse.move(c.x, c.y); await p.mouse.down(); }
  if (during) await during();
  await p.waitForTimeout(Math.max(0, ms - (Date.now() - t0)));
  if (touch) await cdp.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] }); else await p.mouse.up();
  await p.waitForTimeout(1500);
}

const ONE = { "remote.wz": { acts: ACTS, cur: "Musik" } };
const TWO = { "remote.a": { acts: ACTS, cur: "Fernsehen", area: "A" }, "remote.b": { acts: ACTS, cur: "Musik", area: "B" } };
const CASES = [
  ["hold (mouse) starts the held activity", { hubs: ONE }, (p) => press(p, { act: "Spiele", ms: 1000 }), ["remote.wz:Spiele"]],
  ["hold (touch) starts the held activity", { hubs: ONE, touch: true }, (p) => press(p, { act: "Spiele", ms: 1000, touch: true }), ["remote.wz:Spiele"]],
  ["hold (touch), hub reports 'starting': no second start on release", { hubs: ONE, touch: true, hubSim: true }, (p) => press(p, { act: "Spiele", ms: 1050, touch: true }), ["remote.wz:Spiele"]],
  ["hold (touch), hub reports PowerOff briefly: release must not start the tile that moved under the finger", { hubs: ONE, touch: true, hubSim: true, blip: true }, (p) => press(p, { act: "Spiele", ms: 1050, touch: true }), ["remote.wz:Spiele"]],
  ["same with collapse_header (default look)", { hubs: ONE, touch: true, hubSim: true, blip: true, collapse: true }, (p) => press(p, { act: "Spiele", ms: 1050, touch: true }), ["remote.wz:Spiele"]],
  ["short press (300 ms) with a redraw meanwhile starts nothing (touch)", { hubs: ONE, touch: true }, (p) => press(p, { act: "Spiele", ms: 300, touch: true, during: async () => { await p.waitForTimeout(150); await redraw(p); } }), []],
  ["short press (300 ms) with a redraw meanwhile starts nothing (mouse)", { hubs: ONE }, (p) => press(p, { act: "Spiele", ms: 300, during: async () => { await p.waitForTimeout(150); await redraw(p); } }), []],
  ["press cancelled by scrolling (pointercancel) after a redraw starts nothing", { hubs: ONE, touch: true }, async (p) => {
    const c = await center(p, "Spiele"); const cdp = await p.context().newCDPSession(p);
    await cdp.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [{ x: c.x, y: c.y }] });
    await p.waitForTimeout(150); await redraw(p); await p.waitForTimeout(100);
    await cdp.send("Input.dispatchTouchEvent", { type: "touchCancel", touchPoints: [] });
    await p.waitForTimeout(1200);
  }, []],
  ["hold with a state change meanwhile still starts once, and the state is drawn afterwards", { hubs: ONE }, async (p) => {
    await press(p, { act: "Spiele", ms: 1000, during: async () => { await p.waitForTimeout(300); await p.evaluate((l) => __set("remote.wz", "on", { activity_list: [...l, "Neu"] }), ACTS); } });
    const hasNew = await card(p, "return c._hass.states['remote.wz'].attributes.activity_list.includes('Neu') && c._key.includes('Neu');");
    if (!hasNew) throw new Error("held-back state was not drawn");
  }, ["remote.wz:Spiele"]],
  ["two hubs, same names: hold in the second room starts on that hub", { hubs: TWO, touch: true, hubSim: true, blip: true }, async (p) => {
    await card(p, "c._hubSel = 'remote.b'; c._hdrCollapsed = {}; c._rerender();"); await p.waitForTimeout(200);
    await press(p, { act: "Spiele", hub: "remote.b", ms: 1050, touch: true });
  }, ["remote.b:Spiele"]],
  ["nothing running: a plain tap still starts", { hubs: { "remote.wz": { acts: ACTS, cur: null } }, touch: true }, (p) => press(p, { act: "Bluray", ms: 80, touch: true }), ["remote.wz:Bluray"]],
  ["nothing running: keyboard click (detail 0) still starts", { hubs: { "remote.wz": { acts: ACTS, cur: null } } }, async (p) => { await card(p, "c.shadowRoot.querySelector('button.tile[data-act=\"Radio\"]').click();"); await p.waitForTimeout(300); }, ["remote.wz:Radio"]],
];

const browser = await chromium.launch();
let fails = 0;
for (const [name, opts, run, want] of CASES) {
  const s = await setup(browser, opts);
  let got, err = "";
  try { await run(s.p); got = await started(s.p); } catch (e) { err = e.message.split("\n")[0]; got = await started(s.p).catch(() => null); }
  const ok = !err && JSON.stringify(got) === JSON.stringify(want) && !s.errs.length;
  if (!ok) fails++;
  console.log(`${ok ? "PASS" : "FAIL"}  ${name}${ok ? "" : `\n      expected ${JSON.stringify(want)}, got ${JSON.stringify(got)} ${err} ${s.errs.join("; ")}`}`);
  await s.ctx.close();
}
await browser.close();
console.log(`\n${CASES.length - fails}/${CASES.length} passed (${CARD})`);
process.exit(fails ? 1 : 0);

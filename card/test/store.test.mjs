// 0.40.1: saving sends only what changed, a failed load never wipes anything, a failed save is taken back and said,
// typing holds redraws, a held key does not pile up commands, unknown favourites stay stored.
import assert from "node:assert/strict";
import { storeMixin } from "../src/deck/store.js";
import { redrawMixin } from "../src/deck/redraw.js";
import { panelMixin } from "../src/deck/panel.js";
import { favoritesMixin } from "../src/deck/favorites.js";

globalThis.window = Object.assign(new EventTarget(), {});
const tick = (ms = 0) => new Promise((r) => setTimeout(r, ms));

function card(server, { profile = "Standard" } = {}) {
  const c = Object.assign(Object.create(redrawMixin), storeMixin);
  c.sent = []; c.draws = 0;
  Object.assign(c, {
    _settings() { return this._info?.settings || {}; },
    _prof() { return this._info?.profile || { active: "Standard" }; },
    _profileReq: () => "", _takePackages() {}, _platzMove() {},
    _hass: { callWS: async (m) => { c.sent.push(m); return server(m); } },
  });
  Object.defineProperty(c, "hass", { set() { c.draws++; } });
  c.load = (settings = {}) => { c._info = { hubs: {}, settings, profile: { active: profile }, rev: 1 }; };
  return c;
}
const saves = (c) => c.sent.filter((m) => m.type.endsWith("save_settings"));

// the first answer fails: nothing is saved, a note is shown, the next answer makes it work
{
  let up = false;
  const c = card((m) => { if (!up) throw new Error("starting"); return m.type.endsWith("info") ? { hubs: {}, settings: { skin: "glass" }, profile: { active: "Standard" }, rev: 1 } : { settings: { skin: "glass", helpNames: false }, rev: 2 }; });
  await c._loadInfo();
  assert.equal(c._infoReady(), false);
  assert.equal(await c._saveSettings({ helpNames: false }), false);
  assert.equal(saves(c).length, 0, "nothing is sent without data");
  assert.ok(c._noticeHtml({ saveWait: "wait" }).includes("wait"));
  up = true;
  await c._loadInfo();
  assert.equal(c._infoReady(), true);
  assert.equal(await c._saveSettings({ helpNames: false }), true);
  assert.deepEqual(saves(c)[0].settings, { helpNames: false }, "only the changed key");
  up = false;
  await c._loadInfo();
  assert.equal(c._settings().skin, "glass", "a later failure keeps what is known");
  assert.equal(c._infoReady(), true);
}

// a failed save: the old value is back, with a note
{
  const c = card((m) => { if (m.type.endsWith("save_settings")) throw Object.assign(new Error("x"), { code: "unknown_profile" }); throw new Error("down"); });
  c.load({ skin: "glass" });
  assert.equal(await c._saveSettings({ skin: "dark", glow: "soft" }), false);
  assert.deepEqual(c._settings(), { skin: "glass" });
  assert.equal(c._note, "saveProfile");
  await c._saveSettings({ skin: "dark" }, { quiet: true });
  clearTimeout(c._noteT);
}

// discard: only the keys changed here; what another device changed meanwhile stays
{
  let stored = { skin: "glass", names: { a: "WZ" } };
  const c = card((m) => {
    if (!m.type.endsWith("save_settings")) return {};
    stored = { ...stored, ...m.settings };
    (m.remove || []).forEach((k) => delete stored[k]);
    return { settings: { ...stored }, rev: 2 };
  });
  c.load({ ...stored });
  c._snapStart();
  stored.names = { a: "Phone" };                 // changed on the phone
  await c._saveSettings({ skin: "dark" });
  assert.deepEqual(c._settings().names, { a: "Phone" }, "the answer brings the change of the other device");
  await c._saveSettings({ glow: "soft" });
  assert.deepEqual((await c._discard()).sort(), ["glow", "skin"]);
  assert.deepEqual(stored, { skin: "glass", names: { a: "Phone" } });
  assert.deepEqual(c._settings(), stored);
}

// an info answer that was on its way while something was saved does not bring the old value back
{
  let answer;
  const c = card((m) => (m.type.endsWith("info") ? new Promise((r) => { answer = r; }) : {}));
  c.load({ skin: "glass" });
  const loading = c._loadInfo({ soft: true });
  await c._saveSettings({ skin: "dark" });
  answer({ hubs: { h: {} }, settings: { skin: "glass" }, profile: { active: "Standard" }, rev: 1 });
  await loading;
  assert.equal(c._settings().skin, "dark");
  assert.ok(c._info.hubs.h, "the hub data is taken");
}

// a change elsewhere: read again, but not for our own save
{
  const c = card(() => ({ hubs: {}, settings: {}, profile: { active: "Standard" }, rev: 7 }));
  c.load();
  c._changedMsg({ what: "settings", rev: 1 });
  await tick(450);
  assert.equal(c.sent.length, 0);
  c._changedMsg({ what: "settings", rev: 7 });
  await tick(450);
  assert.equal(c.sent.length, 1);
}

// typing holds a redraw that nobody asked for; it is made up for after the field was left
{
  const c = card(() => ({}));
  c.shadowRoot = { activeElement: { tagName: "INPUT", type: "password" } };
  c._typedAt = Date.now();
  c._key = "x";
  assert.equal(c._holdDraw(), true);
  c._key = "";
  assert.equal(c._holdDraw(), false, "a redraw the user asked for is not held");
  c._key = "x";
  c.shadowRoot.activeElement = null; c._pressed = true;
  await tick(350);
  assert.equal(c.draws, 0, "still held while the button is pressed");
  c._pressed = false;
  await tick(350);
  assert.equal(c.draws, 1);
  c.shadowRoot.activeElement = { tagName: "INPUT", type: "checkbox" };
  assert.equal(c._holdDraw(), false);
}

// a held key on a slow hub: no command piles up behind the one on its way
{
  let running = 0, most = 0, sent = 0;
  const on = {};
  const b = { dataset: { hub: "h", device: "TV", cmd: "VolumeUp" }, classList: { contains: () => false }, addEventListener: (ev, fn) => { on[ev] = fn; } };
  const c = Object.assign(Object.create(panelMixin), { isConnected: true, _buzz() {}, _sendCmd: async () => { sent++; running++; most = Math.max(most, running); await tick(600); running--; } });
  c._bindKey(b);
  on.pointerdown({ preventDefault() {} });
  await tick(2000);
  on.pointerup();
  const atRelease = sent;
  await tick(800);
  assert.equal(most, 1);
  assert.equal(sent, atRelease, "nothing goes on after the release");
  assert.ok(sent >= 2, "holding still repeats");
}

// favourites the hub does not know now are left out, not deleted
{
  const fav = { h: { TV: ["Mute", "Old"], Gone: ["X"] } };
  let known = { TV: ["Mute"] };
  const c = Object.assign(Object.create(favoritesMixin), { _settings: () => ({ favorites: fav }), _devicesRaw: () => known });
  assert.deepEqual(c._favs("h", "TV"), ["Mute"]);
  assert.deepEqual(c._favs("h", "Gone"), []);
  known = {};
  assert.deepEqual(c._favs("h", "TV"), ["Mute", "Old"], "no list known: show them");
}
console.log("store ok");
process.exit(0);

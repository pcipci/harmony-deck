// 0.43: switch-off timer on the off key, the shared time block, the log of the security card, windows without a day.
import assert from "node:assert/strict";
import { clockTime, endTime, minutesLeft, timeBlock, tickLeft } from "../src/shared/countdown.js";
import { fireCfg, fireCfgPatch } from "../src/shared/firelink.js";
import { unknownPkg } from "../src/shared/fire.js";
import { infoMixin } from "../src/deck/info.js";
import { offTimerMixin } from "../src/deck/offtimer.js";
import { securityViewMixin } from "../src/security/view.js";
import { WIN_KEEP } from "../src/shared/win.js";
import { segSvg } from "../src/shared/segfont.js";

const now = Date.parse("2026-12-27T20:00:00Z"), min = 60000;
const t = { minShort: "{0} min", timerAt: "at {0}", timerIn: "in {0} min", timerNote: "{0} off in {1} min.", fireLabel: "Fire TV", holdHint: "hold" };

// --- numbers
assert.equal(endTime("unknown", now), null);
assert.equal(endTime(new Date(now - 60 * 1000).toISOString(), now), null);
assert.equal(endTime(new Date(now + min).toISOString(), now), now + min);
assert.equal(minutesLeft(now + 42 * min, now), 42);
assert.equal(minutesLeft(now + 41 * min + 1, now), 42);
assert.equal(minutesLeft(now - 5, now), 1);
assert.equal(clockTime("x"), "");
assert.match(clockTime(new Date(2026, 0, 6, 7, 0).getTime(), ["Mon", "Tue"], new Date(2026, 0, 5, 20, 0).getTime()), /^Tue /, "day name in the language of the card");

// --- the block: choose or what is left
{
  const choose = timeBlock(t, { name: "off", minutes: [15, 30], end: null, stop: {} });
  assert.equal((choose.match(/data-zt="off:start"/g) || []).length, 2);
  const run = timeBlock(t, { name: "rel", minutes: [], end: Date.now() + 5 * min, stop: { label: "Lock now", icon: "i" } });
  assert.match(run, /5 min/); assert.match(run, /rel:more/); assert.match(run, /rel:stop/); assert.match(run, /Lock now/);
}

// --- once a minute only the text changes
{
  const el = { dataset: { left: String(now + 90 * 1000), leftfmt: "in {0} min" }, textContent: "in 3 min", querySelector: () => null };
  const root = { querySelectorAll: () => [el] };
  const r = tickLeft(root, now);
  assert.equal(el.textContent, "in 2 min"); assert.equal(r.changed, true); assert.equal(r.next, 30030);
  assert.equal(tickLeft(root, now).changed, false);
}

// --- the off key
{
  const calls = [];
  const card = (over) => Object.assign(Object.create(null), infoMixin, offTimerMixin, {
    _info: { lock: { r: { entities: { switch_off_at: "sensor.x" } } } }, _hubSel: "r", _visHubs: [], _hass: { states: {} },
    _hubs: () => [{ id: "r", current: "Movie" }], _fireInfo: () => null, _buzz() {}, _rerender() { calls.push("draw"); }, _notice(k) { calls.push(k); },
    _call: async (...a) => { calls.push(a.slice(1)); return true; },
  }, over);
  const key = { dataset: { hub: "r", hold: "tile" } };
  const c = card();
  c._offTap(key);
  assert.equal(c._winKind("r"), "timer"); assert.equal(c._winAny(), true); assert.equal(c._winKeep("r"), "data-winkeep");
  c._offTap(key);
  assert.equal(c._winKind("r"), "timer", "a double tap does not close it at once");
  c._timerAt -= 1000; c._offTap(key);
  assert.equal(c._winKind("r"), null);
  assert.ok(WIN_KEEP.includes("[data-winkeep]"));
  // nothing runs, an old integration or the key of the Fire TV alone: only the hint, no window
  for (const [over, hold] of [[{ _hubs: () => [{ id: "r", current: "PowerOff" }] }, "tile"], [{ _info: {} }, "tile"], [{}, "fire"]]) {
    const n = card(over);
    n._offTap({ dataset: { hub: "r", hold } });
    assert.equal(n._winKind("r"), null);
  }
  await c._timerDo("r", "more", 30);
  assert.deepEqual(calls.at(-1), ["start_off_timer", { hub: "r", minutes: 30, extend: true }]);
  // the note: only in the last two minutes, not over a window, gone for this end once it was tapped away
  c._hass = { states: { "sensor.x": { state: new Date(Date.now() + 100000).toISOString() } } };
  assert.match(c._timerNoteHtml(t), /Movie off in 2 min\./);
  c._timerSeen = c._offAt("r"); assert.equal(c._timerNoteHtml(t), ""); c._timerSeen = 0;
  c._winSet("r", "timer"); assert.equal(c._timerNoteHtml(t), ""); c._winSet("r", null);
  c._hass = { states: { "sensor.x": { state: new Date(Date.now() + 200000).toISOString() } } };
  assert.equal(c._timerNoteHtml(t), "");
}

// --- the entry of the gear menu: the device shown, else the running Fire TV, only if it has a page
{
  const links = { r: { "Fire Stick": { entity: "media_player.f", fire: {} }, TV: { entity: "media_player.tv" } } };
  const c = { ...infoMixin, _settings: () => ({ directDevices: links }), _mode: () => c.m, _device: { r: "TV" }, _fireInfo: () => ({ mode: "on", entity: "media_player.f", cfg: { device: "Fire Stick" } }) };
  c.m = "activities"; assert.equal(c._openDev({ id: "r" }), "Fire Stick");
  c.m = "devices"; assert.equal(c._openDev({ id: "r" }), "TV");
  c._device = {}; c._fireInfo = () => ({ mode: "off", cfg: {} }); assert.equal(c._openDev({ id: "r" }), null);
}

// --- security card
{
  const v = securityViewMixin;
  const log = ["a", "a", "b", "a"].map((what, i) => ({ kind: "fire", what, at: String(i) })).concat({ kind: "release", what: "30", at: "4" }, { kind: "release", what: "30", at: "5" });
  assert.deepEqual(v._logRows(log).map((e) => [e.what, e.n, e.at]), [["30", 1, "5"], ["30", 1, "4"], ["a", 1, "3"], ["b", 1, "2"], ["a", 2, "1"]]);
  const s = { stateOn: "on", stateOnUntil: "until {0}", stateFree: "free {0}", stateOff: "off", stateIdle: "idle", stateIdleFrom: "from {0}" };
  const at = new Date(Date.now() + min).toISOString();
  assert.equal(v._stateOf({ effective: true, mode: "always" }, s).text, "on");
  assert.match(v._stateOf({ effective: true, mode: "schedule", next_change: at }, s).text, /^until .*\d/);
  assert.match(v._stateOf({ mode: "schedule", next_change: at }, s).text, /^from .*\d/);
  assert.equal(v._stateOf({ mode: "schedule" }, s).text, "idle");
  assert.deepEqual(v._windows.call({ _draft: { hub: "r", list: [1] } }, { id: "r", schedule: [2] }), [1]);
  assert.deepEqual(v._windows.call({ _draft: { hub: "r", list: [1] } }, { id: "q", schedule: [2] }), [2]);
  assert.equal(unknownPkg("com.example.kids"), true); assert.equal(unknownPkg("com.example.kids", { "com.example.kids": "Kids" }), false);
  assert.equal(unknownPkg("com.netflix.ninja"), false); assert.equal(unknownPkg("com.amazon.tv.launcher"), false);
}

// --- Fire TV settings: one place for both cards
{
  const set = { directDevices: { r: { Stick: { entity: "e", fire: { pkgs: { A: "a.b" } } } } }, direct: { r: { entity: "e", model: "cube" } } };
  const cfg = fireCfg(set, "r");
  assert.deepEqual(cfg, { entity: "e", model: "cube", pkgs: { A: "a.b" }, device: "Stick" });
  assert.deepEqual(fireCfgPatch(set, "r", cfg), { directDevices: { r: { Stick: { entity: "e", fire: { model: "cube", pkgs: { A: "a.b" } } } } }, direct: {} });
  assert.deepEqual(fireCfgPatch({}, "r", { entity: "e" }), { direct: { r: { entity: "e" } } });
}
for (const x of ["APPS · 2", "1/4", "9 EINGRIFFE ›", "4×"]) assert.ok(segSvg(x), x);
console.log("off timer ok");

// Fit to screen (0.36): scale calculation.
import assert from "node:assert/strict";
import { fitScale, fitOverflows, fitNatural, fitKeep, PLATZ_DEFAULTS, platzRead, platzMigrate, platzStrip } from "../src/shared/fit.js";

assert.equal(fitScale(1000, 780, 70, "auto"), 0.78);
assert.equal(fitScale(1000, 780, 0.7, "auto"), 0.78);
assert.equal(fitScale(1000, 1200, 70, "auto"), 1);             // fits already: never enlarged
assert.equal(fitScale(1000, 400, 70, "auto"), 0.7);            // clamped to the smallest size
assert.equal(fitScale(1000, 400, 60, "auto"), 0.6);
assert.equal(fitScale(1000, 779, 70, "auto"), 0.77);           // rounded down
assert.equal(fitScale(0, 800, 70, "auto"), 1);                 // nothing measured yet
assert.equal(fitScale(1000, 0, 70, "auto"), 1);
assert.equal(fitScale(1000, 400, 70, "90"), 0.9);              // fixed modes ignore the screen
assert.equal(fitScale(1000, 400, 70, "100"), 1);
assert.equal(fitScale(1000, 400, 70, "x"), 1);
assert.equal(fitScale(1000, 800, undefined, "auto"), 0.8);
assert.equal(fitOverflows(700, 600), true);
assert.equal(fitOverflows(700, 700), false);
assert.equal(fitOverflows(700, 0), false);
assert.equal(fitNatural(780, 0.78), 1000);                    // shown height / applied scale = full-size height
assert.equal(fitNatural(1000, 1), 1000);
assert.equal(fitNatural(0, 0.8), 0);
assert.equal(fitNatural(500, 0), 0);
assert.equal(fitKeep(0.78), 0.78);                             // re-applied at once after a redraw
assert.equal(fitKeep(1), 1);
assert.equal(fitKeep(undefined), 1);
assert.equal(fitKeep(0), 1);

// Platz in the profile (0.40): defaults are the behaviour before (no stored value = 100 %, smallest 70 %, compact bar and swipe off).
assert.deepEqual(platzRead(undefined), { fitMode: "100", fitMin: 70, compactBar: false, swipeRows: false });
assert.deepEqual(platzRead({}), PLATZ_DEFAULTS);
assert.deepEqual(platzRead({ fitMode: "auto", fitMin: 60, compactBar: true, swipeRows: true }), { fitMode: "auto", fitMin: 60, compactBar: true, swipeRows: true });
assert.deepEqual(platzRead({ fitMode: "55", fitMin: 65, compactBar: "1", swipeRows: 1 }), PLATZ_DEFAULTS, "invalid values fall back");
assert.equal(platzRead({ fitMin: "80" }).fitMin, 80);
assert.deepEqual(platzStrip({ fitMode: "100", compactBar: false, skin: "x", swipeRows: true }), { skin: "x", swipeRows: true });

// First start: the old browser values become one patch for the profile.
const none = { fit: null, min: null, swipe: null, compact: null };
assert.equal(platzMigrate({}, none), null, "no old values: nothing to write");
assert.deepEqual(platzMigrate({ skin: "glass" }, { ...none, fit: "auto", compact: "1" }), { fitMode: "auto", compactBar: true });
assert.deepEqual(platzMigrate({}, { fit: "90", min: "60", swipe: "1", compact: "0" }), { fitMode: "90", fitMin: 60, swipeRows: true, compactBar: false });
assert.equal(platzMigrate({ compactBar: false }, { ...none, fit: "auto" }), null, "the profile has its own values: never overwritten");
assert.equal(platzMigrate({ fitMin: 80 }, { ...none, compact: "1" }), null);
assert.equal(platzMigrate({}, { ...none, fit: "junk", min: "5", swipe: "yes" }), null, "invalid old values are dropped");
assert.equal(platzMigrate(null, undefined), null);

// The move itself (card side): once per browser, one write, old keys removed, the mark set; nothing for non-admins or failed writes.
{
  const store = new Map();
  globalThis.localStorage = { getItem: (k) => (store.has(k) ? store.get(k) : null), setItem: (k, v) => store.set(k, String(v)), removeItem: (k) => store.delete(k) };
  const { fitMixin } = await import("../src/deck/fit.js");
  const fake = (settings, { admin = true, ok = true } = {}) => {
    const c = Object.assign(Object.create(fitMixin), { writes: [], _hass: { user: { is_admin: admin } }, _info: { settings, profile: { active: "Standard" } } });
    c._settings = () => c._info.settings;
    c._saveSettings = async (patch) => { c.writes.push(patch); if (ok) c._info.settings = { ...c._info.settings, ...patch }; return ok; };
    return c;
  };
  store.set("harmony_deck_fit", "auto"); store.set("harmony_deck_compact", "1"); store.set("harmony_deck_compact_list", "{}");
  let c = fake({ skin: "glass" }, { admin: false });
  await c._platzMove();
  assert.equal(c.writes.length, 0, "non-admin: nothing");
  assert.equal(store.get("harmony_deck_fit"), "auto");
  c = fake({ skin: "glass" }, { ok: false });
  await c._platzMove();
  assert.equal(store.get("harmony_deck_fit"), "auto", "failed write keeps the old values");
  assert.equal(store.has("harmony_deck_platz_done"), false);
  c = fake({ skin: "glass" });
  await c._platzMove();
  assert.deepEqual(c.writes, [{ fitMode: "auto", compactBar: true }]);
  assert.equal(c._compactOn(), true); assert.equal(c._fitMode(), "auto");
  assert.ok(!store.has("harmony_deck_fit") && !store.has("harmony_deck_compact"), "old keys removed");
  assert.equal(store.get("harmony_deck_compact_list"), "{}", "fold states stay in the browser");
  assert.equal(store.get("harmony_deck_platz_done"), "1");
  store.set("harmony_deck_swipe", "1");
  c = fake({});
  await c._platzMove();
  assert.equal(c.writes.length, 0, "only once per browser");
  store.clear(); store.set("harmony_deck_fit", "90");
  c = fake({ fitMode: "auto" });
  await c._platzMove();
  assert.equal(c.writes.length, 0, "profile values are never overwritten");
  assert.ok(!store.has("harmony_deck_fit") && store.get("harmony_deck_platz_done") === "1");
  // _fitSave writes through the profile settings.
  c = fake({});
  c._fitSave("compactBar", true); c._fitSave("fitMin", "60"); c._fitSave("fitMode", "bogus");
  assert.deepEqual(c.writes, [{ compactBar: true }, { fitMin: 60 }]);
}
console.log("fit ok");

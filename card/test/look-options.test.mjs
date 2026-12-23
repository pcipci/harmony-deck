// One table for the options of the skins: the same keys as the backend, the same result in both cards.
import assert from "node:assert";
import { readFileSync } from "node:fs";
import { LOOK_OPTIONS, lookClasses, lookOption } from "../src/shared/look-options.js";
import { optionsMixin } from "../src/deck/options.js";

const py = (f) => readFileSync(new URL(`../../custom_components/harmony_deck/${f}`, import.meta.url), "utf8");
const tuple = (name) => [...py("const.py").match(new RegExp(`^${name} = \\(([^)]*)\\)`, "m"))[1].matchAll(/"(\w+)"/g)].map((m) => m[1]);

assert.deepEqual(Object.keys(LOOK_OPTIONS).sort(), tuple("LOOK_KEYS").sort());
const stored = tuple("SETTING_KEYS");
for (const key of Object.keys(LOOK_OPTIONS)) assert.ok(stored.includes(key), `${key} is not in SETTING_KEYS`);
for (const key of ["glassAccent", "glassPress"]) {      // values the backend accepts when saving
  const allowed = [...py("websocket.py").match(new RegExp(`"${key}", \\(([^)]*)\\)`))[1].matchAll(/"(\w+)"/g)].map((m) => m[1]);
  assert.deepEqual(allowed.sort(), [...LOOK_OPTIONS[key].values].sort());
}

assert.equal(lookClasses({}, {}), "gl-c ga-violet gp-blue gb-dark pp-a pb-c pf-light");
assert.equal(lookClasses({}, null), lookClasses(undefined, undefined));
assert.equal(lookClasses({ glass_accent: "pink" }, { glassAccent: "cyan", glassPress: "warm", pebblePaint: "off" }), "gl-c ga-pink gp-warm gb-dark pp-off pb-c pf-light");
assert.equal(lookOption("glassBg", {}, { glassBg: "nonsense" }), "dark");
for (const key of Object.keys(LOOK_OPTIONS)) {
  for (const value of LOOK_OPTIONS[key].values) {
    assert.equal(optionsMixin[`_${key}`].call({ _config: {}, _settings: () => ({ [key]: value }) }), value);
  }
}
console.log("look options ok");

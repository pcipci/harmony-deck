// One table for the simple settings: the same keys, values and defaults as the backend, the same result in both cards, texts for
// every value, a place in the settings pages, and no second list of the values anywhere in the sources.
import assert from "node:assert";
import { readdirSync, readFileSync } from "node:fs";
import { SETTINGS, YAML_NAMES, settingControl, settingDefault, settingValue, skinOf } from "../src/shared/settings-table.js";
import { LOOK_OPTIONS, lookClasses } from "../src/shared/look-options.js";
import { FIT_MODES, FIT_MINS, PLATZ_DEFAULTS } from "../src/shared/fit.js";
import { SETTINGS_MAP } from "../src/deck/settings-nav.js";
import { optionsMixin } from "../src/deck/options.js";

const py = (f) => readFileSync(new URL(`../../custom_components/harmony_deck/${f}`, import.meta.url), "utf8");
const words = (s) => [...s.matchAll(/"(\w+)"/g)].map((m) => m[1]);
const tuple = (file, name) => words(py(file).match(new RegExp(`^${name} = \\(([^)]*)\\)`, "m"))[1]);
const sorted = (a) => [...a].sort();

// --- keys: every stored key is in the table or one of these, which hold lists and maps with an editor of their own
const STRUCTURED = ["names", "hidden", "hiddenHubs", "devices", "favorites", "keyIcons", "links", "direct", "deviceIcons", "activityFavs", "actions", "activityIcons",
  "helpHide", "layoutMode", "offRelated", "hideKeys", "irVolume", "directDevices", "directSuggest", "roomSkins", "activityPlayers", "hideGroups", "keyOrder", "keyEdit", "routing", "setupEdit"];
assert.deepEqual(sorted([...Object.keys(SETTINGS), ...STRUCTURED]), sorted(tuple("const.py", "SETTING_KEYS")), "table and SETTING_KEYS differ");
assert.deepEqual(sorted(Object.keys(LOOK_OPTIONS)), sorted(tuple("const.py", "LOOK_KEYS")));

// --- values and defaults the backend knows as well
const saved = [...py("websocket.py").match(/for key, allowed in \((.*)\):/)[1].matchAll(/\("(\w+)", \(([^)]*)\)\)/g)];
assert.ok(saved.length >= 2, "no value lists read from websocket.py");
for (const [, key, list] of saved) assert.deepEqual(sorted(words(list)), sorted(SETTINGS[key].values), key);
assert.deepEqual(sorted(tuple("profiles.py", "FIT_MODES")), sorted(FIT_MODES));
assert.deepEqual(py("profiles.py").match(/^FIT_MINS = \(([^)]*)\)/m)[1].split(",").map(Number), FIT_MINS);
const platz = py("profiles.py").match(/^PLATZ_DEFAULTS.*= (\{.*\})/m)[1].replace(/True/g, "true").replace(/False/g, "false");
assert.deepEqual(JSON.parse(platz), PLATZ_DEFAULTS);
assert.equal(Number(py("values.py").match(/^DEFAULT_VOLUME_CAP\b.*= (\d+)/m)[1]), settingDefault("volumeCap"));

// --- the table itself: names used once, texts for every row and every value in every language
const yaml = YAML_NAMES;
assert.equal(new Set(yaml).size, yaml.length);
const controls = Object.keys(SETTINGS).map(settingControl);
assert.equal(new Set(controls).size, controls.length);
for (const lang of ["de", "en", "ru"]) {
  const t = JSON.parse(py(`frontend/translations/${lang}.json`));
  for (const [key, o] of Object.entries(SETTINGS)) {
    assert.ok(t[o.label], `${lang}: label of ${key}`);
    if (o.tip) assert.ok(t.tips[o.tip], `${lang}: tip of ${key}`);
    if (o.values && o.opts !== "%") assert.deepEqual(sorted(Object.keys(t[o.opts])), sorted(o.values.map(String)), `${lang}: values of ${key}`);
  }
}
for (const [key, o] of Object.entries(SETTINGS)) {
  if (o.values) assert.ok(o.values.includes(settingDefault(key)), `default of ${key}`);
  assert.equal(SETTINGS_MAP[key]?.mark, o.attr || `data-setting="${key}"`, `settings-nav.js: mark of ${key}`);
  assert.equal(SETTINGS_MAP[key].skin, o.skin, `settings-nav.js: skin of ${key}`);
}

// --- reading: YAML, then the stored setting, then the default
for (const [key, o] of Object.entries(SETTINGS)) {
  if (key === "skin") continue;
  const def = settingDefault(key);
  assert.equal(settingValue(key, {}, {}), def);
  assert.equal(settingValue(key, undefined, null), def);
  for (const v of o.values || [true, false]) {
    assert.equal(settingValue(key, {}, { [key]: v }), v, `${key} stored`);
    if (o.yaml) assert.equal(settingValue(key, { [o.yaml]: v }, { [key]: (o.values || [true, false]).find((x) => x !== v) }), v, `${key} in the YAML`);
  }
  if (o.values && !o.any) assert.equal(settingValue(key, {}, { [key]: "nonsense" }), def, `${key} unknown value`);
}
assert.equal(settingValue("volumeCap", {}, { volumeCap: 65 }), 65, "values between the steps are kept");
assert.equal(settingValue("rememberView", {}, { rememberView: "30" }), 30);
assert.equal(skinOf({}, { skin: "nord", roomSkins: { a: "glass" } }, "a"), "glass");
assert.equal(skinOf({ skin: "paper" }, { skin: "nord", roomSkins: { a: "glass" } }, "a"), "paper");
assert.equal(skinOf({}, null, undefined), "homebase");

// The getters of the card read their own key.
const GETTERS = { _tileStyle: "tileStyle", _colorful: "colorIcons", _helpNames: "helpNames", _layout: "layout", _activeStyle: "activeStyle", _keyStyle: "keyStyle", _labels: "labels", _glow: "glow", _collapseOn: "collapseHeader",
  _jumpOn: "jumpRunning", _fillView: "fillView", _noBlur: "noBlur", _holdSwitchOn: "holdSwitch", _vibrateOn: "vibrate", _keyboardOn: "keyboardControl", _viewMinutes: "rememberView" };
for (const [name, key] of Object.entries(GETTERS)) {
  for (const v of SETTINGS[key].values || [true, false]) assert.equal(optionsMixin[name].call({ _config: {}, _settings: () => ({ [key]: v }) }), v, name);
}

// --- classes of ha-card
assert.equal(lookClasses({}, {}), "gl-c ga-violet gp-blue gb-dark pp-a pb-c pf-light");
assert.equal(lookClasses(undefined, null), lookClasses({}, {}));
assert.equal(lookClasses({ glass_accent: "pink" }, { glassAccent: "cyan", glassPress: "warm", pebblePaint: "off" }), "gl-c ga-pink gp-warm gb-dark pp-off pb-c pf-light");

// --- the card dialog: every option that the YAML can fix is listed with a name, and given back on a tap
globalThis.HTMLElement = globalThis.HTMLElement || class {};
const { HarmonyDeckCardEditor } = await import("../src/config-editor/editor.js");
assert.deepEqual(HarmonyDeckCardEditor.FIXABLE, [...yaml, "profile"]);
{
  const e = Object.create(HarmonyDeckCardEditor.prototype);
  const buttons = [];
  const sent = [];
  const t = JSON.parse(py("frontend/translations/en.json"));
  e._txt = t;
  e._config = { type: "x", columns: 4, ...Object.fromEntries(HarmonyDeckCardEditor.FIXABLE.map((k) => [k, "v"])) };
  e._fixed = { innerHTML: "", querySelectorAll() { return [...this.innerHTML.matchAll(/data-release="([^"]+)"/g)].map((m) => { const b = { dataset: { release: m[1] }, addEventListener(_, fn) { this.click = fn; } }; buttons.push(b); return b; }); } };
  e._setConfig = (c) => sent.push(c);
  e._renderFixed(t.cardEditor.labels);
  for (const k of HarmonyDeckCardEditor.FIXABLE) {
    assert.notEqual(e._fixedLabel(k, t.cardEditor.labels), k, `${k} has no name`);
    buttons.find((b) => b.dataset.release === k).click();
    assert.ok(!(k in sent.at(-1)) && Object.keys(sent.at(-1)).length === Object.keys(e._config).length - 1, k);
  }
  assert.ok(e._fixed.innerHTML.includes(`${t.skins.pebble}: ${t.pebbleBg}`), "options of one skin name the skin");
  buttons.find((b) => b.dataset.release === "*").click();
  assert.deepEqual(sent.at(-1), { type: "x", columns: 4 });
}

// --- the YAML names are read through the table only
const src = new URL("../src/", import.meta.url);
const again = [];
for (const f of readdirSync(src, { recursive: true }).map(String).filter((x) => x.endsWith(".js") && !x.endsWith("settings-table.js"))) {
  const text = readFileSync(new URL(f, src), "utf8");
  // tile_style: an empty value counts as none (options.js).
  for (const y of yaml) if (new RegExp(`_config\\??\\.${y}\\b`).test(text) && !(y === "tile_style" && f.endsWith("options.js"))) again.push(`${f}: ${y}`);
}
assert.deepEqual(again, [], "YAML names read past the table");
console.log("settings table ok");

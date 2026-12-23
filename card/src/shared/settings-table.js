// Every simple setting (a switch or a choice from a list) once: its key in the integration (const.py SETTING_KEYS), its name
// in the card YAML, its values and default, its row in the settings. Reading (options.js), the rows with their (i) bubbles,
// locks and events (settings-editor.js), the security card and the card dialog of Home Assistant all follow this table.
//
//   yaml    name in the card YAML (it wins over the stored setting); missing = cannot be fixed in the YAML
//   label   text key of the row; opts = text key of the names of the values, "%" = percentages; tip = key in the texts "tips"
//   values  allowed values, the first one is the default unless `def` says otherwise; missing = a switch (default off)
//   attr    attribute of the row's control (data-setting="<key>" when missing)
//   number  stored as a number; any = the integration accepts more values than the list offers
//   skin    only for this skin (trait "<skin>Look"); css = prefix of the class on ha-card
//   own     has its own event handler in settings-editor.js
import { FIT_MINS, FIT_MODES, PLATZ_DEFAULTS, platzRead } from "./fit.js";
import { skinKey } from "./skins.js";

export const SETTINGS = {
  skin: { yaml: "skin", label: "skin", attr: "data-skin", tip: "skin", own: true },   // read by skinOf, values: skins.js
  // Glass: a = plate lights, b = text lights, c = mix.
  glassLook: { yaml: "glass_look", skin: "glass", css: "gl", values: ["c", "a", "b"], label: "glassLook", opts: "glassLooks", attr: "data-glasslook", tip: "glassLook" },
  // Glass: the one colour of activities and the light of a pressed normal key.
  glassAccent: { yaml: "glass_accent", skin: "glass", css: "ga", values: ["violet", "cyan", "pink", "amber"], label: "glassAccent", opts: "glassAccents", attr: "data-glassacc", tip: "glassAccent" },
  glassPress: { yaml: "glass_press", skin: "glass", css: "gp", values: ["blue", "white", "warm"], label: "glassPress", opts: "glassPresses", attr: "data-glasspress", tip: "glassPress" },
  glassBg: { yaml: "glass_bg", skin: "glass", css: "gb", values: ["dark", "carbon", "alu", "board"], label: "glassBg", opts: "glassBgs", attr: "data-glassbg", tip: "glassBg" },
  // Pebble: painted lettering off / a one colour / b rainbow / c painted pictograms.
  pebblePaint: { yaml: "pebble_paint", skin: "pebble", css: "pp", values: ["a", "off", "b", "c"], label: "pebblePaint", opts: "pebblePaints", attr: "data-pebblepaint", tip: "pebblePaint" },
  // Pebble background: a slate, b warm anthracite, c dark teal, d river bed.
  pebbleBg: { yaml: "pebble_bg", skin: "pebble", css: "pb", values: ["c", "a", "b", "d"], label: "pebbleBg", opts: "pebbleBgs", attr: "data-pebblebg", tip: "pebbleBg" },
  pebbleFlaw: { yaml: "pebble_flaw", skin: "pebble", css: "pf", values: ["light", "clean", "strong"], label: "pebbleFlaw", opts: "pebbleFlaws", attr: "data-pebbleflaw", tip: "pebbleFlaw" },
  glassActColors: { yaml: "glass_act_colors", skin: "glass", values: ["off", "on"], label: "glassActColors", opts: "glassActColorsOpts", attr: "data-glassac", tip: "glassActColors" },
  tileStyle: { yaml: "tile_style", values: ["icon_text", "icon", "text"], label: "tileStyle", opts: "tileStyles", attr: "data-tilestyle", tip: "tileStyle" },
  colorIcons: { yaml: "colored_icons", def: true, label: "colorIcons", tip: "colorIcons" },
  fillView: { yaml: "fill_view", label: "fillView", tip: "fillView" },
  layout: { yaml: "layout", values: ["auto", "narrow", "wide"], label: "layout", opts: "layouts", attr: "data-layout", tip: "layout" },
  activeStyle: { yaml: "active_style", values: ["ring", "fill", "icon"], label: "activeStyle", opts: "activeStyles", attr: "data-activestyle", tip: "activeStyle" },
  keyStyle: { yaml: "key_style", values: ["skin", "flat", "raised"], label: "keyStyle", opts: "keyStyles", attr: "data-keystyle", tip: "keyStyle" },
  glow: { yaml: "glow", values: ["see", "ring", "glow", "both", "fill"], label: "glow", opts: "glows", attr: "data-glow", tip: "glow" },
  labels: { yaml: "labels", values: ["auto", "always", "never"], label: "labels", opts: "labelOpts", attr: "data-labels", tip: "labels" },
  noBlur: { yaml: "no_blur", label: "noBlur" },
  // "Platz" (fit.js holds values and defaults)
  fitMode: { values: FIT_MODES, def: PLATZ_DEFAULTS.fitMode, label: "fitSize", opts: "%", attr: "data-fit", own: true },
  fitMin: { values: FIT_MINS, def: PLATZ_DEFAULTS.fitMin, number: true, label: "fitSmallest", opts: "%", attr: "data-fitmin", own: true },
  compactBar: { def: PLATZ_DEFAULTS.compactBar, label: "compactBar", attr: "data-compactbar", own: true },
  swipeRows: { def: PLATZ_DEFAULTS.swipeRows, label: "swipeRows", attr: "data-swipe", own: true },
  // Behaviour
  vibrate: { yaml: "vibrate", label: "vibrate", tip: "vibrate" },
  // Switching from a running activity to another needs a long press.
  holdSwitch: { yaml: "hold_switch", label: "holdSwitch", tip: "holdSwitch" },
  keyboardControl: { yaml: "keyboard_control", label: "keyCtl", tip: "keyCtl" },
  jumpRunning: { yaml: "jump_running", def: true, label: "jumpRunning", tip: "jumpRunning" },
  rememberView: { yaml: "remember_view", values: [0, 30, 120, 360], def: 120, number: true, label: "rememberView", opts: "rememberViewOpts", attr: "data-remview", tip: "rememberView", own: true },   // minutes, 0 = off
  collapseHeader: { yaml: "collapse_header", def: true, label: "collapseHeader", tip: "collapseHeader" },
  helpNames: { yaml: "help_names", def: true, label: "helpNames", tip: "helpNames" },
  helpManual: { label: "helpManualSet", tip: "helpManual" },
  volumeCap: { values: [50, 60, 70, 80, 90, 100], def: 80, number: true, any: true, label: "volumeCap", opts: "%", attr: "data-volcap" },
  trafficLog: { label: "trafficLog", tip: "trafficLog" },
};

/** Names of the settings that the card YAML can fix. */
export const YAML_NAMES = Object.values(SETTINGS).map((o) => o.yaml).filter(Boolean);

/** Default of one setting. */
export const settingDefault = (key) => { const { def, values } = SETTINGS[key]; return def ?? (values ? values[0] : false); };

/** Value of one setting: the card YAML, then the stored setting, then the default (also for an unknown value). */
export function settingValue(key, config, settings) {
  if (key in PLATZ_DEFAULTS) return platzRead(settings)[key];
  const { yaml, values, number, any } = SETTINGS[key];
  const raw = (yaml ? config?.[yaml] : undefined) ?? settings?.[key];
  if (!values) return !!(raw ?? settingDefault(key));
  const v = number ? Number(raw) : raw;
  return (any ? v : values.includes(v)) ? v : settingDefault(key);
}

/** Skin of a room (hub): the card YAML, then the skin of the room (0.18), then the default skin. */
export const skinOf = (config, settings, hubId) => skinKey(config?.skin || settings?.roomSkins?.[hubId] || settings?.skin || "homebase");

/** Selector of the control of one setting in the settings pages. */
export const settingControl = (key) => { const { attr, values } = SETTINGS[key]; return attr ? `${values || key === "skin" ? "select" : "input"}[${attr}]` : `input[data-setting="${key}"]`; };

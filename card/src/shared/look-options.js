// The options of the skins that become a class of the card, in one place for the main card and the security card:
// setting key (const.py LOOK_KEYS) -> name in the card YAML, class prefix, values (the first one is the default).
export const LOOK_OPTIONS = {
  // Glass: a = plate lights, b = text lights, c = mix.
  glassLook: { yaml: "glass_look", css: "gl", values: ["c", "a", "b"] },
  // Glass: the one colour of activities and the light of a pressed normal key.
  glassAccent: { yaml: "glass_accent", css: "ga", values: ["violet", "cyan", "pink", "amber"] },
  glassPress: { yaml: "glass_press", css: "gp", values: ["blue", "white", "warm"] },
  glassBg: { yaml: "glass_bg", css: "gb", values: ["dark", "carbon", "alu", "board"] },
  // Pebble: painted lettering off / a one colour / b rainbow / c painted pictograms.
  pebblePaint: { yaml: "pebble_paint", css: "pp", values: ["a", "off", "b", "c"] },
  // Pebble background: a slate, b warm anthracite, c dark teal, d river bed.
  pebbleBg: { yaml: "pebble_bg", css: "pb", values: ["c", "a", "b", "d"] },
  pebbleFlaw: { yaml: "pebble_flaw", css: "pf", values: ["light", "clean", "strong"] },
};

/** Value of one option: the card YAML, then the stored setting, then the default (also for an unknown value). */
export const lookOption = (key, config, settings) => {
  const { yaml, values } = LOOK_OPTIONS[key];
  const v = config?.[yaml] ?? settings?.[key];
  return values.includes(v) ? v : values[0];
};

/** Classes of ha-card for all of them. */
export const lookClasses = (config, settings) => Object.entries(LOOK_OPTIONS).map(([key, o]) => `${o.css}-${lookOption(key, config, settings)}`).join(" ");

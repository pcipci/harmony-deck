// The options of the skins that become a class of the card, the same for the main card and the security card (const.py LOOK_KEYS).
import { SETTINGS, settingValue } from "./settings-table.js";

export const LOOK_OPTIONS = Object.fromEntries(Object.entries(SETTINGS).filter(([, o]) => o.css));

/** Classes of ha-card for all of them. */
export const lookClasses = (config, settings) => Object.entries(LOOK_OPTIONS).map(([key, o]) => `${o.css}-${settingValue(key, config, settings)}`).join(" ");

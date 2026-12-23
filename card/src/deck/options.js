// Display options: card YAML wins over the shared settings, then the default (table: shared/settings-table.js).
import { settingValue, skinOf } from "../shared/settings-table.js";
import { skinTrait } from "../shared/skin-traits.js";

const option = (key) => function value() { return settingValue(key, this._config, this._settings()); };

export const optionsMixin = {
  _trait(name, fallback = false) { return skinTrait(this._skin(), name, fallback); },
  // Skin of the room (hub) shown.
  _skinFor(hubId) { return skinOf(this._config, this._settings(), hubId); },
  _skin() { return this._skinFor(this._hubSel); },

  // An empty value in the YAML counts as none here.
  _tileStyle() { return settingValue("tileStyle", { tile_style: this._config.tile_style || undefined }, this._settings()); },
  _colorful: option("colorIcons"),
  _helpNames: option("helpNames"),
  _layout: option("layout"),
  _activeStyle: option("activeStyle"),
  _keyStyle: option("keyStyle"),
  _labels: option("labels"),
  _glow: option("glow"),
  _collapseOn: option("collapseHeader"),
  _jumpOn: option("jumpRunning"),
  _fillView: option("fillView"),
  _noBlur: option("noBlur"),
  _holdSwitchOn: option("holdSwitch"),
  _vibrateOn: option("vibrate"),
  _keyboardOn: option("keyboardControl"),
  _viewMinutes: option("rememberView"),

  _actColors() { return settingValue("glassActColors", this._config, this._settings()) === "on"; },
  // Colour of an activity when "colour per activity" is on: a fixed place in the full list, colours the function colours do not use
  _actColor(h, n) {
    if (!this._actColors() || !this._trait("glassLook")) return "";
    const pal = ["#9b7bff", "#2fd8e8", "#ff5fd2", "#ff9a3a", "#8fa0ff"];
    const i = (h.list || []).filter((x) => x !== "PowerOff").indexOf(n);
    return i < 0 ? "" : pal[i % pal.length];
  },

  _layoutMode(hubId, act) { const m = this._settings().layoutMode?.[hubId]?.[act]; return m === "remote" || m === "keypad" ? m : "auto"; },
};

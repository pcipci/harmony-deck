// Settings (0.40): the main list, the way back through the pages and "did anything change since opening".
// Pure functions and tables only (tested in card/test/settings-nav.test.mjs); the card renders what they say.
import { platzStrip } from "../shared/fit.js";

// The five entries of the main list, then (admins) "Security" apart, then the footer row "Info and diagnostics".
// title / info are text keys; the info of "profiles" is built from the profile names (see settingsList).
export const SETTINGS_ENTRIES = [
  { id: "look", icon: "mdi:palette-outline", title: "setLook", info: "setLookInfo" },
  { id: "behave", icon: "mdi:gesture-tap", title: "setBehave", info: "setBehaveInfo" },
  { id: "rooms", icon: "mdi:sofa-outline", title: "setRooms", info: "setRoomsInfo" },
  { id: "keys", icon: "mdi:gamepad-variant-outline", title: "setKeys", info: "setKeysInfo" },
  { id: "profiles", icon: "mdi:account-circle-outline", title: "setProfiles", info: "" },
];
export const SETTINGS_SECURITY = { id: "security", icon: "mdi:lock-outline", title: "setSecurity", info: "setSecurityInfo" };
export const SETTINGS_FOOTER = { id: "info", icon: "mdi:information-outline", title: "setInfo", info: "setInfoInfo" };

// Rows of one room ("Räume und Geräte" > room): sub page id, title key, info key. "Verbindung" stays the last row.
export const ROOM_ROWS = [
  ["disp", "hubDispTitle", "hubDispInfo"],
  ["acts", "roomActsTitle", "roomActsInfo"],
  ["devs", "roomDevsTitle", "roomDevsInfo"],
  ["dd", "roomDdTitle", "roomDdInfo"],
  ["keys", "routingTitle", "hubKeysInfo"],
  ["setup", "setupTitle", "hubSetupInfo"],
  ["src", "srcTitle", "hubSrcInfo"],
  ["conn", "ngTitle", "ngRowInfo"],
];

// Sub pages of a room that are sections of the old "Hub" tab (they share its section tag "misc").
export const MISC_SUBS = ["disp", "keys", "setup", "src", "conn"];

// The list model: groups "main", "security" (admins only), "footer". profiles = {active, names}.
export function settingsList({ admin = true, profiles = null } = {}) {
  const prof = profiles || { active: "", names: [] };
  const more = Math.max(0, (prof.names || []).length - 1);
  const main = SETTINGS_ENTRIES.map((e) => (e.id === "profiles" ? { ...e, infoArgs: [prof.active, more], info: more ? "setProfilesMore" : "setProfilesOne" } : { ...e }));
  return { main, security: admin ? [{ ...SETTINGS_SECURITY }] : [], footer: [{ ...SETTINGS_FOOTER }] };
}

// Which section tag ("tab" of the old settings) a page shows: look, behave, devs, acts, dd, misc, or "nav" (a page of rows only).
export function settingsTab({ page = null, sub = null } = {}) {
  if (page === "look" || page === "behave") return page;
  if (page === "rooms" && sub) return MISC_SUBS.includes(sub) ? "misc" : sub;
  return "nav";
}

// One level up: a room's sub page -> the room, a room -> the list of rooms (only with several rooms), an entry page -> the main list.
// Nothing is discarded on the way up. state = {page, room, sub}; rooms = number of rooms.
export function navUp(state, rooms) {
  const s = { page: null, room: null, sub: null, ...state };
  if (s.page === "rooms" && s.sub) return { ...s, sub: null };
  if (s.page === "rooms" && s.room && rooms > 1) return { ...s, room: null };
  return { page: null, room: null, sub: null };
}

// Deep comparison that ignores the order of object keys (the integration may return the settings in another order).
// A Platz value equal to its default counts as missing (switched on and off again is no change).
const canon = (v) => {
  if (Array.isArray(v)) return v.map(canon);
  if (v && typeof v === "object") return Object.fromEntries(Object.keys(v).sort().map((k) => [k, canon(v[k])]));
  return v;
};
export function settingsChanged(snap, now) {
  if (!snap) return false;
  return JSON.stringify(canon(platzStrip(snap))) !== JSON.stringify(canon(platzStrip(now)));
}

// Where every setting of the inventory (plan/PLAN_Einstellungen_Struktur.md, section 1) lives now.
// page: entry of the main list; sub: sub page of a room; mark: a string the rendered page holds (checked by the test);
// adv: lives in the shared closed "Advanced" fold at the end of the page (<details class="esec fold adv">); firePage: on the Fire TV device page;
// via: reached through another mode or window (unchanged, the page links to it); yaml: card YAML only, no row.
export const SETTINGS_MAP = {
  // A Darstellung
  skin: { page: "look", mark: "data-skin" },
  roomSkins: { page: "look", mark: "data-roomonly", rooms: 2 },
  fillView: { page: "look", mark: 'data-setting="fillView"' },
  noBlur: { page: "look", mark: 'data-setting="noBlur"', adv: true },
  colorIcons: { page: "look", mark: 'data-setting="colorIcons"' },
  tileStyle: { page: "look", mark: "data-tilestyle" },
  layout: { page: "look", mark: "data-layout" },
  activeStyle: { page: "look", mark: "data-activestyle" },
  keyStyle: { page: "look", mark: "data-keystyle" },
  labels: { page: "look", mark: "data-labels", adv: true },
  glow: { page: "look", mark: "data-glow" },
  pebblePaint: { page: "look", mark: "data-pebblepaint", skin: "pebble" },
  pebbleFlaw: { page: "look", mark: "data-pebbleflaw", skin: "pebble" },
  pebbleBg: { page: "look", mark: "data-pebblebg", skin: "pebble" },
  glassLook: { page: "look", mark: "data-glasslook", skin: "glass" },
  glassBg: { page: "look", mark: "data-glassbg", skin: "glass" },
  glassAccent: { page: "look", mark: "data-glassacc", skin: "glass" },
  glassPress: { page: "look", mark: "data-glasspress", skin: "glass" },
  glassActColors: { page: "look", mark: "data-glassac", skin: "glass" },
  // I Platz (in the profile since 0.40)
  fitMode: { page: "look", mark: "data-fit" },
  fitMin: { page: "look", mark: "data-fitmin" },
  swipeRows: { page: "look", mark: "data-swipe" },
  compactBar: { page: "look", mark: "data-compactbar" },
  // B Bedienung
  vibrate: { page: "behave", mark: 'data-setting="vibrate"' },
  holdSwitch: { page: "behave", mark: 'data-setting="holdSwitch"' },
  keyboardControl: { page: "behave", mark: 'data-setting="keyboardControl"' },
  collapseHeader: { page: "behave", mark: 'data-setting="collapseHeader"' },
  jumpRunning: { page: "behave", mark: 'data-setting="jumpRunning"' },
  rememberView: { page: "behave", mark: "data-remview" },
  helpNames: { page: "behave", mark: 'data-setting="helpNames"' },
  helpManual: { page: "behave", mark: 'data-setting="helpManual"' },
  volumeCap: { page: "behave", mark: "data-volcap", adv: true },
  // C Hub -> Räume und Geräte > room
  names: { page: "rooms", sub: "disp", mark: "data-hubname" },
  hiddenHubs: { page: "rooms", sub: "disp", mark: "data-hubvis" },
  offRelated: { page: "rooms", sub: "disp", mark: "data-offrel" },
  trafficLog: { page: "info", mark: 'data-setting="trafficLog"' },
  routing: { page: "rooms", sub: "keys", mark: "data-rtsec" },
  setupEdit: { page: "rooms", sub: "setup", mark: "data-sesec" },
  sources: { page: "rooms", sub: "src", mark: "srcinfo" },
  connection: { page: "rooms", sub: "conn", mark: "ngconn" },
  // D Geräte und Aktivitäten -> room
  deviceIcons: { page: "rooms", sub: "devs", mark: 'data-iconopen="dev|' },
  activityIcons: { page: "rooms", sub: "acts", mark: 'data-iconopen="act|' },
  hidden: { page: "rooms", sub: "acts", mark: "data-vis" },
  activityPlayers: { page: "rooms", sub: "acts", mark: "mpedit" },
  links: { page: "rooms", sub: "acts", mark: "linkbox" },
  // E Netzwerksteuerung -> room > Netzwerkgeräte (device page E2 to E11 behind the cog of a linked device, unchanged)
  directDevices: { page: "rooms", sub: "dd", mark: "data-ddent" },
  directSuggest: { page: "rooms", sub: "dd", mark: "data-ddsugon", adv: true },
  // Fire TV device page: model and way (E6), E8, E10 in "Advanced"; E11 (color keys) has no row of its own (set through the apps, kept as is)
  fireModel: { page: "rooms", sub: "dd", mark: 'data-direct="model"', adv: true, firePage: true },
  fireWay: { page: "rooms", sub: "dd", mark: 'data-direct="prefer"', adv: true, firePage: true },
  fireOfflineLock: { page: "rooms", sub: "dd", mark: 'data-direct="offlock"', adv: true, firePage: true },
  fireHideKeys: { page: "rooms", sub: "dd", mark: "data-hide-key", adv: true, firePage: true },
  direct: { page: "rooms", sub: "dd", mark: "data-ddpage", via: "device page" },
  // F, G Tasten und Aktionen (modes on the card)
  favorites: { page: "keys", mark: 'data-sgo="favs:dev"', via: "favs mode" },
  activityFavs: { page: "keys", mark: 'data-sgo="favs:act"', via: "favs mode" },
  hideKeys: { page: "keys", mark: 'data-sgo="favs:hide"', via: "favs mode" },
  keyEdit: { page: "keys", mark: 'data-sgo="favs:order"', via: "favs mode" },
  keyIcons: { page: "keys", mark: 'data-sgo="favs:order"', via: "favs mode" },
  hideGroups: { page: "keys", mark: 'data-sgo="favs:dev"', via: "device view" },
  helpHide: { page: "keys", mark: "keyshelp", via: "help window" },
  layoutMode: { page: "keys", mark: "keyshelp", via: "help window" },
  actions: { page: "keys", mark: 'data-sgo="actions"', via: "actions mode" },
  // H Profile
  profiles: { page: "profiles", mark: "data-prof-name" },
  assign: { page: "profiles", mark: "data-prof-assign", adv: true },
  harmony_deck_profile: { page: "profiles", mark: "profnow", via: "profile window" },
  // K Sicherheit (security card, linked)
  security: { page: "security", mark: "secpage" },
  // M Info
  info: { page: "info", mark: "data-copyraw" },
};

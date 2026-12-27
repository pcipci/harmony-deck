// Settings (0.44): search on top, then the room shown (its activities and devices, one page each), then the card. Two levels at most.
// Pure functions and tables only (tested in card/test/settings-nav.test.mjs); the card renders what they say.
import { platzStrip } from "../shared/fit.js";

// The rows of the room shown. title / info are text keys; activities and devices list their names instead of an info.
export const ROOM_ENTRIES = [
  { id: "acts", icon: "mdi:remote", title: "activities", info: "" },
  { id: "devs", icon: "mdi:devices", title: "devicesTab", info: "" },
  { id: "room", icon: "mdi:sofa-outline", title: "roomDispTitle", info: "roomDispInfo" },
  { id: "adv", icon: "mdi:tune-variant", title: "advanced", info: "roomAdvInfo" },
];
// The rows of the card (for all rooms). The info of "profiles" is built from the profile names (see settingsList).
export const CARD_ENTRIES = [
  { id: "look", icon: "mdi:palette-outline", title: "setLook", info: "setLookInfo" },
  { id: "behave", icon: "mdi:gesture-tap", title: "setBehave", info: "setBehaveInfo" },
  { id: "keys", icon: "mdi:gamepad-variant-outline", title: "setKeys", info: "setKeysInfo" },
  { id: "profiles", icon: "mdi:account-circle-outline", title: "setProfiles", info: "" },
  { id: "security", icon: "mdi:lock-outline", title: "setSecurity", info: "setSecurityInfo", admin: true },
  { id: "info", icon: "mdi:information-outline", title: "setInfo", info: "setInfoInfo" },
];
export const entryOf = (page) => [...ROOM_ENTRIES, ...CARD_ENTRIES].find((e) => e.id === page);

// The list model: groups "room" and "card" (security for admins only). profiles = {active, names}.
export function settingsList({ admin = true, profiles = null } = {}) {
  const prof = profiles || { active: "", names: [] };
  const more = Math.max(0, (prof.names || []).length - 1);
  const card = CARD_ENTRIES.filter((e) => admin || !e.admin).map((e) => (e.id === "profiles" ? { ...e, infoArgs: [prof.active, more], info: more ? "setProfilesMore" : "setProfilesOne" } : { ...e }));
  return { room: ROOM_ENTRIES.map((e) => ({ ...e })), card };
}

// One level up: the page of an activity or device -> its list, every other page -> the main list. Nothing is discarded on the way up.
export function navUp({ page = null, item = null } = {}) { return item ? { page, item: null } : { page: null, item: null }; }

// ---- Search. An entry of the index: {title, path, words, icon, go: {page, item, hub, mark}}.
const fold = (x) => String(x ?? "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/ß/g, "ss").replace(/[-‑]/g, " ");
// Every word of the query has to occur in the title, the path or the other words; matches in the title come first, else the order of the index.
export function searchSettings(index, query) {
  const words = fold(query).split(/\s+/).filter(Boolean);
  if (!words.length) return [];
  const rank = (e) => {
    const title = fold(e.title), all = `${title} ${fold(e.path)} ${fold(e.words)}`;
    const flat = all.replace(/ /g, "");      // "mediaplayer" finds "Media player"
    if (!words.every((w) => all.includes(w) || flat.includes(w))) return -1;
    return title.startsWith(words[0]) ? 0 : words.every((w) => title.includes(w)) ? 1 : words.some((w) => title.includes(w)) ? 2 : 3;
  };
  return index.map((e, i) => [rank(e), i, e]).filter((x) => x[0] >= 0).sort((a, b) => a[0] - b[0] || a[1] - b[1]).map((x) => x[2]);
}
// The part of a title the query names: [start, length] or null.
export function searchHit(title, query) {
  const f = fold(title);
  if (f.length !== title.length) return null;
  for (const w of [fold(query).trim(), ...fold(query).split(/\s+/)].filter(Boolean)) { const i = f.indexOf(w); if (i >= 0) return [i, w.length]; }
  return null;
}
// CSS selector of a mark of SETTINGS_MAP: a data attribute, the start of one, or a class.
export function markSelector(mark) {
  const part = /^(data-[\w-]+)="([^"]*)$/.exec(mark);
  return part ? `[${part[1]}^="${part[2]}"]` : mark.startsWith("data-") ? `[${mark}]` : `.${mark}`;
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
// page: entry of the main list; item: "act" | "dev" = on the page of each activity / device; mark: a string the rendered page holds (checked by the test,
// the search jumps to it); title: text key of its name in the search (simple settings take it from settings-table.js, no title = not found on its own);
// adv: lives in the shared closed "Advanced" fold at the end of the page (<details class="esec fold adv">); firePage: on the Fire TV device page;
// via: reached through another mode or window (unchanged, the page links to it); yaml: card YAML only, no row.
export const SETTINGS_MAP = {
  // A Darstellung
  skin: { page: "look", mark: "data-skin" },
  roomSkins: { page: "look", mark: "data-roomonly", rooms: 2, title: "roomOnly" },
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
  // C the room shown
  names: { page: "room", mark: "data-hubname", title: "hubName" },
  hiddenHubs: { page: "room", mark: "data-hubvis", title: "hubShown" },
  offRelated: { page: "room", mark: "data-offrel", title: "offRelated" },
  trafficLog: { page: "info", mark: 'data-setting="trafficLog"' },
  routing: { page: "acts", item: "act", mark: "data-rtrole", title: "actKeysTitle" },
  setupEdit: { page: "acts", item: "act", mark: "sesec", title: "setupTitle" },
  sources: { page: "adv", mark: "srcinfo", title: "srcTitle" },
  connection: { page: "adv", mark: "ngconn", title: "ngTitle" },
  // D one page per activity / device
  deviceIcons: { page: "devs", item: "dev", mark: 'data-iconopen="dev|', title: "actIcon" },
  activityIcons: { page: "acts", item: "act", mark: 'data-iconopen="act|', title: "actIcon" },
  hidden: { page: "acts", item: "act", mark: "data-vis", title: "actShown" },
  activityPlayers: { page: "acts", item: "act", mark: "data-mpact", title: "mediaPlayer" },
  links: { page: "acts", item: "act", mark: "linkbox", adv: true, title: "linkFold" },
  // E network device: on the page of the device
  directDevices: { page: "devs", item: "dev", mark: "data-ddent", title: "devNet" },
  directSuggest: { page: "adv", mark: "data-ddsugon", title: "ddSuggestShow" },
  // Fire TV device page: model and way (E6), E8, E10 in "Advanced"; E11 (color keys) has no row of its own (set through the apps, kept as is)
  fireModel: { page: "devs", item: "dev", mark: 'data-direct="model"', adv: true, firePage: true, title: "directModel" },
  fireWay: { page: "devs", item: "dev", mark: 'data-direct="prefer"', adv: true, firePage: true, title: "directPrefer" },
  fireOfflineLock: { page: "devs", item: "dev", mark: 'data-direct="offlock"', adv: true, firePage: true, title: "offlineLock" },
  fireHideKeys: { page: "devs", item: "dev", mark: "data-hide-key", adv: true, firePage: true, title: "directShowKeys" },
  direct: { page: "devs", item: "dev", mark: "data-hide-app", firePage: true, title: "fireApps" },
  fireInActs: { page: "devs", item: "dev", mark: 'data-direct="inact"', firePage: true, title: "directAct" },
  fireOwnApps: { page: "devs", item: "dev", mark: "pkgbox", firePage: true, title: "pkgCustom" },
  fireTest: { page: "devs", item: "dev", mark: "data-adbtest", adv: true, firePage: true, title: "fireConn" },
  deviceOffCheck: { page: "devs", item: "dev", mark: "data-ddoff", firePage: true, title: "ddOffCheck" },
  volumeDirect: { page: "devs", item: "dev", mark: "data-ddvol", caps: ["volume_set"], title: "ddVolDirect" },
  // F, G Tasten und Aktionen (modes on the card)
  favorites: { page: "keys", mark: 'data-sgo="favs:dev"', via: "favs mode", title: "editFavs" },
  activityFavs: { page: "keys", mark: 'data-sgo="favs:act"', via: "favs mode", title: "actFavs" },
  hideKeys: { page: "keys", mark: 'data-sgo="favs:hide"', via: "favs mode", title: "hideKeys" },
  keyEdit: { page: "keys", mark: 'data-sgo="favs:order"', via: "favs mode", title: "orderKeys" },
  keyIcons: { page: "keys", mark: 'data-sgo="favs:order"', via: "favs mode" },
  hideGroups: { page: "keys", mark: 'data-sgo="favs:dev"', via: "device view" },
  helpHide: { page: "keys", mark: "keyshelp", via: "help window" },
  layoutMode: { page: "keys", mark: "keyshelp", via: "help window" },
  actions: { page: "keys", mark: 'data-sgo="actions"', via: "actions mode", title: "actions" },
  // H Profile
  profiles: { page: "profiles", mark: "data-prof-name", title: "setProfiles" },
  assign: { page: "profiles", mark: "data-prof-assign", adv: true },
  harmony_deck_profile: { page: "profiles", mark: "profnow", via: "profile window" },
  // K Sicherheit (security card, linked)
  security: { page: "security", mark: "secpage", title: "setSecurity" },
  // M Info
  info: { page: "info", mark: "data-copyraw", title: "setInfo" },
};

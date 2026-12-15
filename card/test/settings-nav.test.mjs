// Settings (0.40): list model, way back, change detection, and every setting of the old inventory still on a page.
// The pages are rendered with the real card code (no browser: HTMLElement is a stub, the texts come from the translation files).
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { SETTINGS_ENTRIES, SETTINGS_MAP, ROOM_ROWS, settingsList, settingsTab, navUp, settingsChanged } from "../src/deck/settings-nav.js";

// --- list model
const l = settingsList({ admin: true, profiles: { active: "Parents", names: ["Parents", "Kids", "Gast"] } });
assert.deepEqual(l.main.map((e) => e.id), ["look", "behave", "rooms", "keys", "profiles"]);
assert.deepEqual(l.security.map((e) => e.id), ["security"]);
assert.deepEqual(l.footer.map((e) => e.id), ["info"]);
assert.deepEqual(l.main[4].infoArgs, ["Parents", 2]);
assert.equal(l.main[4].info, "setProfilesMore");
assert.equal(settingsList({ admin: false }).security.length, 0, "security only for admins");
assert.equal(settingsList({ profiles: { active: "Standard", names: ["Standard"] } }).main[4].info, "setProfilesOne");
assert.equal(SETTINGS_ENTRIES.length, 5);

// --- page -> section tag
assert.equal(settingsTab({}), "nav");
assert.equal(settingsTab({ page: "look" }), "look");
assert.equal(settingsTab({ page: "rooms" }), "nav");
assert.equal(settingsTab({ page: "rooms", sub: "acts" }), "acts");
assert.equal(settingsTab({ page: "rooms", sub: "conn" }), "misc");
assert.equal(settingsTab({ page: "info" }), "nav");

// --- back goes one level up, never further
assert.deepEqual(navUp({ page: "rooms", room: "r1", sub: "conn" }, 3), { page: "rooms", room: "r1", sub: null });
assert.deepEqual(navUp({ page: "rooms", room: "r1", sub: null }, 3), { page: "rooms", room: null, sub: null });
assert.deepEqual(navUp({ page: "rooms", room: null, sub: null }, 1), { page: null, room: null, sub: null });
assert.deepEqual(navUp({ page: "rooms", room: null, sub: "keys" }, 1), { page: "rooms", room: null, sub: null });
assert.deepEqual(navUp({ page: "look" }, 2), { page: null, room: null, sub: null });

// --- changed since opening (key order does not count)
assert.equal(settingsChanged(null, { a: 1 }), false);
assert.equal(settingsChanged({ a: 1, b: { x: 1, y: [1, 2] } }, { b: { y: [1, 2], x: 1 }, a: 1 }), false);
assert.equal(settingsChanged({ a: 1 }, { a: 2 }), true);
assert.equal(settingsChanged({ a: [1, 2] }, { a: [2, 1] }), true);
assert.equal(settingsChanged({}, { vibrate: true }), true);

// --- every key of the inventory (plan/PLAN_Einstellungen_Struktur.md, section 1) has a place
const INVENTORY = [
  "skin", "roomSkins", "fillView", "noBlur", "colorIcons", "tileStyle", "layout", "activeStyle", "keyStyle", "labels", "glow", "pebblePaint", "pebbleFlaw", "pebbleBg",
  "glassLook", "glassBg", "glassAccent", "glassPress", "glassActColors",
  "vibrate", "holdSwitch", "keyboardControl", "collapseHeader", "jumpRunning", "rememberView", "helpNames", "volumeCap",
  "names", "hiddenHubs", "offRelated", "helpManual", "trafficLog", "routing", "setupEdit", "sources",
  "deviceIcons", "activityIcons", "hidden", "activityPlayers", "links",
  "directDevices", "directSuggest", "direct",
  "favorites", "activityFavs", "hideKeys", "hideGroups", "keyEdit", "keyIcons", "helpHide", "layoutMode",
  "actions", "profiles", "assign", "harmony_deck_profile",
  "harmony_deck_fit", "harmony_deck_fit_min", "harmony_deck_swipe", "harmony_deck_compact",
  "connection", "security", "info",
];
assert.deepEqual(INVENTORY.filter((k) => !SETTINGS_MAP[k]), [], "inventory keys without a place");

// --- render every page with the card code and find each setting on its page
globalThis.HTMLElement = class {};
globalThis.window = globalThis.window || { addEventListener() {}, removeEventListener() {}, dispatchEvent() {} };
globalThis.localStorage = { getItem: () => null, setItem() {}, removeItem() {} };
const { HarmonyDeckCard } = await import("../src/deck/card.js");
const TR = new URL("../../custom_components/harmony_deck/frontend/translations/", import.meta.url);
const texts = Object.fromEntries(["de", "en", "ru"].map((l) => [l, JSON.parse(readFileSync(new URL(`${l}.json`, TR), "utf8"))]));

function card(skin, rooms) {
  const c = Object.create(HarmonyDeckCard.prototype);
  const ids = ["remote.wz", "remote.sz"].slice(0, rooms);
  const hubs = Object.fromEntries(ids.map((id) => [id, { name: id, devices: { "LG TV": ["PowerOn", "VolumeUp"], "Fire TV": ["Home"] }, setup: {}, deviceMeta: {}, area: { name: id } }]));
  const settings = { directDevices: { "remote.wz": { "LG TV": { entity: "media_player.lg" } } } };
  c._config = { columns: 3, compact: false, skin };
  c._text = texts.de;
  c._info = { hubs, settings, profile: { active: "Parents", names: ["Parents", "Kids"], assigned: null, usersOf: {} }, users: [{ id: "u1", name: "Anna" }], assign: {}, lock: {}, packages: {}, diagnostics: {}, version: "x" };
  c._dd = { hubs: { "remote.wz": { "LG TV": { entity: "media_player.lg", caps: [] } } }, candidates: [{ entity: "media_player.lg" }] };
  c._ng = { hubs: {}, admin: true };
  const st = (n) => ({ state: "off", attributes: { friendly_name: n, activity_list: ["PowerOff", "Fernsehen"], current_activity: "PowerOff", devices_list: ["LG TV"] } });
  c._hass = { user: { is_admin: true }, states: Object.fromEntries([...ids.map((id) => [id, st(id)]), ["media_player.lg", { state: "on", attributes: { friendly_name: "LG" } }]]), callWS: async () => ({}) };
  c._hubSel = ids[0];
  return c;
}
function page(c, p, sub) {
  c._editMode = "settings"; c._spage = p; c._rsub = sub || null; c._sroom = sub ? c._hubSel : null;
  const t = c._t();
  const h = c._hubs().find((x) => x.id === c._hubSel);
  return c._editBody(h, t, c._activitiesView(h, null, false, t, 0));
}
const missing = [];
for (const [key, m] of Object.entries(SETTINGS_MAP)) {
  if (m.yaml) continue;
  const html = page(card(m.skin || "homebase", m.rooms || 1), m.page, m.sub);
  if (!html.includes(m.mark)) missing.push(`${key} -> ${m.page}${m.sub ? `/${m.sub}` : ""} (${m.mark})`);
}
assert.deepEqual(missing, [], "settings not found on their page");

// Pages hold nothing of other pages (one page = one section), the main list holds no setting at all.
const list = page(card("homebase", 2), null);
assert.ok(!/data-setting=|<select/.test(list), "main list has no settings rows");
assert.ok(!page(card("homebase", 1), "behave").includes("data-fit"), "Platz is on Darstellung only");

// Every text the pages name through a table exists in all three languages.
const keys = [...SETTINGS_ENTRIES.flatMap((e) => [e.title, e.info]), "setSecurity", "setSecurityInfo", "setInfo", "setInfoInfo", "setProfilesOne", "setProfilesMore", ...ROOM_ROWS.flatMap((r) => [r[1], r[2]])].filter(Boolean);
for (const [lang, tx] of Object.entries(texts)) assert.deepEqual(keys.filter((k) => typeof tx[k] !== "string"), [], `texts missing in ${lang}`);
console.log("settings-nav ok");

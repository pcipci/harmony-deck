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
// Platz values (in the profile since 0.40): a default equals a missing key, anything else is a change.
assert.equal(settingsChanged({}, { fitMode: "100", fitMin: 70, compactBar: false, swipeRows: false }), false);
assert.equal(settingsChanged({ compactBar: false }, {}), false);
assert.equal(settingsChanged({}, { compactBar: true }), true);
assert.equal(settingsChanged({ fitMode: "auto" }, { fitMode: "100" }), true);
assert.equal(settingsChanged({ fitMode: "auto" }, {}), true);

// --- every key of the inventory (plan/PLAN_Einstellungen_Struktur.md, section 1) has a place
const INVENTORY = [
  "skin", "roomSkins", "fillView", "noBlur", "colorIcons", "tileStyle", "layout", "activeStyle", "keyStyle", "labels", "glow", "pebblePaint", "pebbleFlaw", "pebbleBg",
  "glassLook", "glassBg", "glassAccent", "glassPress", "glassActColors",
  "vibrate", "holdSwitch", "keyboardControl", "collapseHeader", "jumpRunning", "rememberView", "helpNames", "volumeCap",
  "names", "hiddenHubs", "offRelated", "helpManual", "trafficLog", "routing", "setupEdit", "sources",
  "deviceIcons", "activityIcons", "hidden", "activityPlayers", "links",
  "directDevices", "directSuggest", "direct", "fireModel", "fireWay", "fireOfflineLock", "fireHideKeys",
  "favorites", "activityFavs", "hideKeys", "hideGroups", "keyEdit", "keyIcons", "helpHide", "layoutMode",
  "actions", "profiles", "assign", "harmony_deck_profile",
  "fitMode", "fitMin", "swipeRows", "compactBar",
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
  const c = card(m.skin || "homebase", m.rooms || 1);
  if (m.firePage) {
    c._dd.hubs["remote.wz"]["Fire TV"] = { entity: "media_player.fire", page: "firetv", caps: [] };
    c._info.settings.directDevices["remote.wz"]["Fire TV"] = { entity: "media_player.fire" };
    c._ddPage = { hub: "remote.wz", device: "Fire TV" };
  }
  const html = page(c, m.page, m.sub);
  const at = html.indexOf(m.mark);
  if (at < 0) { missing.push(`${key} -> ${m.page}${m.sub ? `/${m.sub}` : ""} (${m.mark})`); continue; }
  if (m.adv) {
    const fold = html.indexOf('<details class="esec fold adv"');
    if (fold < 0 || fold > at) missing.push(`${key}: not inside the Advanced fold (${m.mark})`);
    else assert.ok(!/^<details class="esec fold adv"[^>]*\sopen/.test(html.slice(fold)), "the fold is closed by default");
  }
}
assert.deepEqual(missing, [], "settings not found on their page");

// The shared fold: summary text in all languages, and it keeps being open after a redraw once the user opened it.
for (const l of ["de", "en", "ru"]) assert.ok(texts[l].advanced && texts[l].noBlur, `fold texts in ${l}`);
{
  const c = card("homebase", 1);
  assert.ok(page(c, "look").includes(`<summary>${texts.de.advanced}</summary>`));
  c._advOpen = { look: true };
  assert.ok(/<details class="esec fold adv" data-adv="look" open>/.test(page(c, "look")), "open state is kept");
  assert.ok(/data-setting="noBlur"[^>]*>/.test(page(c, "look")) && !/data-setting="noBlur"[^>]*checked/.test(page(c, "look")), "noBlur off by default");
  c._info.settings.noBlur = true;
  assert.ok(/data-setting="noBlur"[^>]*checked/.test(page(c, "look")), "noBlur follows the setting");
  assert.equal(c._noBlur(), true);
}

// Pages hold nothing of other pages (one page = one section), the main list holds no setting at all.
const list = page(card("homebase", 2), null);
assert.ok(!/data-setting=|<select/.test(list), "main list has no settings rows");
assert.ok(!page(card("homebase", 1), "behave").includes("data-fit"), "Platz is on Darstellung only");

// Platz rows show the profile values; the hint "one profile per device" is under the group and on the profile page.
{
  const c = card("homebase", 1);
  c._info.settings = { ...c._info.settings, fitMode: "auto", fitMin: 60, compactBar: true, swipeRows: true };
  const html = page(c, "look");
  assert.ok(/data-compactbar[^>]*checked/.test(html) && /data-swipe[^>]*checked/.test(html), "switches follow the profile");
  assert.ok(/<option value="auto" selected/.test(html) && /<option value="60" selected/.test(html), "selects follow the profile");
  assert.ok(html.includes(texts.de.profPerDevice), "hint under Platz");
  assert.ok(page(card("homebase", 1), "profiles").includes(texts.de.profPerDevice), "hint on the profile page");
}

// Verwerfen restores the Platz values too: they are part of the settings snapshot (and sent back to the integration).
{
  const c = card("homebase", 1);
  const sent = [];
  c._hass.callWS = async (m) => { sent.push(m); return {}; };
  c._rerender = () => {}; c._actClose = () => {}; c._winSet = () => {};
  Object.defineProperty(c, "hass", { set() {}, get() { return c._hass; }, configurable: true });
  await c._onEdit("settings", "look");
  assert.equal(c._setChanged(), false);
  await c._saveSettings({ compactBar: true, fitMode: "80" });
  assert.equal(c._compactOn(), true);
  assert.equal(c._fitMode(), "80");
  assert.equal(c._setChanged(), true, "a Platz change is a change");
  await c._saveSettings({ compactBar: false, fitMode: "100" });
  assert.equal(c._setChanged(), false, "back to the defaults is no change");
  await c._saveSettings({ swipeRows: true });
  await c._onEdit("cancelyes");
  assert.equal(c._swipeOn(), false, "discarded");
  assert.equal(c._compactOn(), false);
  const last = sent.at(-1);
  assert.equal(last.type, "harmony_deck/save_settings");
  assert.deepEqual(last.settings, {}, "nothing but the changed keys is sent");
  assert.deepEqual([...last.remove].sort(), ["compactBar", "fitMode", "swipeRows"], "keys that were not set before go back to their default");
}

// Closing: whoever leaves the settings with changes is asked, whichever way; without changes nothing asks. Moving inside never asks.
{
  const c = card("homebase", 1);
  c._hass.callWS = async () => ({});
  c._rerender = () => {}; c._winSet = () => {};
  Object.defineProperty(c, "hass", { set() {}, get() { return c._hass; }, configurable: true });
  const open = async (mode = "settings") => { await c._onEdit(mode); assert.equal(c._edit, true); };
  const glow = () => c._settings().glow;
  await open(); await c._onEdit("off");
  assert.equal(c._edit, false, "no change: the cross closes at once");
  await open(); await c._saveSettings({ glow: "ring" }); await c._onEdit("off");
  assert.ok(c._edit && c._closeAsk && c._winAny(), "changed: the cross asks");
  assert.match(c._closeAskHtml(c._t()), /data-edit="cancelyes".*data-edit="keep"[^]*data-edit="stay"/);
  await c._onEdit("stay");
  assert.ok(c._edit && !c._closeAsk && glow() === "ring", "go on: still open, nothing lost");
  await c._onEdit("off"); c._winClose();
  assert.ok(c._edit && !c._closeAsk, "a tap beside the question = go on");
  await c._onEdit("off"); await c._onEdit("keep");
  assert.ok(!c._edit && !c._closeAsk && glow() === "ring", "kept");
  await open(); await c._saveSettings({ glow: "both" }); await c._onEdit("off"); await c._onEdit("cancelyes");
  assert.ok(!c._edit && !c._closeAsk && glow() === "ring", "discarded");
  await open("favs"); await c._saveSettings({ glow: "both" }); await c._onEdit("back");
  assert.ok(c._closeAsk, "back out of a mode asks like the cross");
  await c._onEdit("cancelyes");
  assert.equal(glow(), "ring");
  await open(); c._retNext = "keys"; await c._onEdit("favs"); await c._saveSettings({ glow: "fill" }); await c._onEdit("back");
  assert.ok(c._edit && !c._closeAsk && c._editMode === "settings" && c._spage === "keys", "back to the settings page does not ask");
  await c._onEdit("off"); assert.ok(c._closeAsk); await c._onEdit("keep");
  // an action that is not complete is not dropped without a word
  await open("actions"); c._actEdit = "new"; c._actDirty = true; c._actDraft = { name: "", steps: [] }; c._actHub = c._hubs()[0].id;
  await c._onEdit("off"); assert.ok(c._closeAsk);
  await c._onEdit("keep"); assert.ok(c._edit && c._actDraft && c._actMsg?.bad && !c._closeAsk);
  await c._onEdit("off"); await c._onEdit("cancelyes"); assert.ok(!c._edit && !c._actDraft);
}

// Every text the pages name through a table exists in all three languages.
const keys = [...SETTINGS_ENTRIES.flatMap((e) => [e.title, e.info]), "setSecurity", "setSecurityInfo", "setInfo", "setInfoInfo", "setProfilesOne", "setProfilesMore", ...ROOM_ROWS.flatMap((r) => [r[1], r[2]])].filter(Boolean);
for (const [lang, tx] of Object.entries(texts)) assert.deepEqual(keys.filter((k) => typeof tx[k] !== "string"), [], `texts missing in ${lang}`);
console.log("settings-nav ok");

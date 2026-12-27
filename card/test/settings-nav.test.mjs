// Settings (0.44): list model, search, way back, change detection, and every setting of the old inventory still on a page.
// The pages are rendered with the real card code (no browser: HTMLElement is a stub, the texts come from the translation files).
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { ROOM_ENTRIES, CARD_ENTRIES, SETTINGS_MAP, entryOf, markSelector, navUp, searchHit, searchSettings, settingsChanged, settingsList } from "../src/deck/settings-nav.js";
import { SETTINGS } from "../src/shared/settings-table.js";

// --- list model: the room first, then the card
const l = settingsList({ admin: true, profiles: { active: "Parents", names: ["Parents", "Kids", "Gast"] } });
assert.deepEqual(l.room.map((e) => e.id), ["acts", "devs", "room", "adv"]);
assert.deepEqual(l.card.map((e) => e.id), ["look", "behave", "keys", "profiles", "security", "info"]);
const prof = (o) => settingsList(o).card.find((e) => e.id === "profiles");
assert.deepEqual(prof({ profiles: { active: "Parents", names: ["Parents", "Kids", "Gast"] } }).infoArgs, ["Parents", 2]);
assert.equal(prof({ profiles: { active: "Parents", names: ["Parents", "Kids"] } }).info, "setProfilesMore");
assert.equal(prof({ profiles: { active: "Standard", names: ["Standard"] } }).info, "setProfilesOne");
assert.ok(!settingsList({ admin: false }).card.some((e) => e.id === "security"), "security only for admins");

// --- back goes one level up; there are two levels at most
assert.deepEqual(navUp({ page: "acts", item: "TV" }), { page: "acts", item: null });
assert.deepEqual(navUp({ page: "acts", item: null }), { page: null, item: null });
assert.deepEqual(navUp({ page: "look" }), { page: null, item: null });

// --- search: every word counts, case and accents do not, the title wins over path and words
const idx = [
  { title: "Film", path: "Aktivitäten", words: "" },
  { title: "Mediaplayer", path: "Aktivitäten › Film", words: "leiste titel" },
  { title: "Eingänge und Einschalten", path: "Aktivitäten › Film", words: "hdmi" },
  { title: "Mediaplayer", path: "Aktivitäten › Musik", words: "leiste titel" },
];
const find = (q) => searchSettings(idx, q).map((e) => idx.indexOf(e));
assert.deepEqual(find("film"), [0, 1, 2]);
assert.deepEqual(find("FILM media"), [1]);
assert.deepEqual(find("eingange"), [2]);
assert.deepEqual(find("hdmi"), [2]);
assert.deepEqual(find("leiste musik"), [3]);
assert.equal(searchSettings([{ title: "Media player", path: "Film" }], "mediaplayer").length, 1);
assert.deepEqual(find("  "), []);
assert.deepEqual(find("(nichts"), []);
assert.deepEqual(searchHit("Eingänge und Einschalten", "eingange"), [0, 8]);
assert.equal(searchHit("Größe", "grosse"), null, "another length: no wrong place marked");
assert.deepEqual(searchHit("Mediaplayer", "Play film"), [5, 4]);
assert.equal(markSelector('data-iconopen="dev|'), '[data-iconopen^="dev|"]');
assert.equal(markSelector('data-setting="glow"'), '[data-setting="glow"]');
assert.equal(markSelector("ngconn"), ".ngconn");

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
// The page part of the settings (without the list beside it).
function page(c, p, item) {
  c._editMode = "settings"; c._spage = p; c._sitem = item || null;
  const t = c._t();
  const html = c._editBody(c._hubs().find((x) => x.id === c._hubSel), t, "");
  return html.slice(html.indexOf('<div class="setr'));
}
function listOf(c) {
  c._editMode = "settings"; c._spage = null; c._sitem = null;
  const html = c._editBody(c._hubs().find((x) => x.id === c._hubSel), c._t(), "");
  return html.slice(0, html.indexOf('<div class="setr'));
}
function fire(c) {
  c._dd.hubs["remote.wz"]["Fire TV"] = { entity: "media_player.fire", page: "firetv", caps: ["state"] };
  c._info.settings.directDevices["remote.wz"]["Fire TV"] = { entity: "media_player.fire", fire: {} };
  c._hass.states["media_player.fire"] = { state: "on", attributes: { friendly_name: "Fire" } };
}
const itemOf = (m) => (m.item === "act" ? "Fernsehen" : m.item === "dev" ? (m.firePage ? "Fire TV" : "LG TV") : null);
const missing = [];
for (const [key, m] of Object.entries(SETTINGS_MAP)) {
  if (m.yaml) continue;
  const c = card(m.skin || "homebase", m.rooms || 1);
  if (m.firePage) fire(c);
  if (m.caps) c._dd.hubs["remote.wz"]["LG TV"].caps = m.caps;
  assert.ok(entryOf(m.page), `${key}: unknown page ${m.page}`);
  const html = page(c, m.page, itemOf(m));
  const at = html.indexOf(m.mark);
  if (at < 0) { missing.push(`${key} -> ${m.page}${m.item ? `/${m.item}` : ""} (${m.mark})`); continue; }
  if (m.adv) {
    const fold = html.indexOf('<details class="esec fold adv"');
    if (fold < 0 || fold > at) missing.push(`${key}: not inside a fold (${m.mark})`);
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

// The list holds the room and the rows of the card, no setting; a page holds nothing of other pages.
{
  const c = card("homebase", 2), html = listOf(c);
  assert.ok(!/data-setting=|<select/.test(html), "the list has no settings rows");
  for (const e of [...ROOM_ENTRIES, ...CARD_ENTRIES]) assert.ok(html.includes(`data-spage="${e.id}"`), e.id);
  assert.ok(html.includes("data-hubmenu") && !html.includes("data-hubpick"), "room button, menu closed");
  c._hubMenuOpen = true;
  assert.ok(listOf(c).includes('data-hubpick="remote.sz"'));
  assert.ok(!listOf(card("homebase", 1)).includes("data-hubmenu"), "one room: nothing to choose");
}
assert.ok(!page(card("homebase", 1), "behave").includes("data-fit"), "Platz is on Darstellung only");

// One page per activity and device; an unreachable Fire TV shows its connection at once; an item that is gone shows the list.
{
  const c = card("homebase", 1); fire(c);
  assert.ok(page(c, "acts").includes('data-sitem="Fernsehen"') && page(c, "devs").includes(`<small>${texts.de.devLinked.replace("{0}", "Fire")}</small>`));
  const act = page(c, "acts", "Fernsehen");
  for (const m of ["data-vis", "data-mpact", "data-rtrole", "sesec", "linkbox"]) assert.ok(act.includes(m), m);
  assert.ok(!/data-adv="fireconn" open/.test(page(c, "devs", "Fire TV")));
  c._hass.states["media_player.fire"].state = "unavailable";
  assert.ok(/data-adv="fireconn" open/.test(page(c, "devs", "Fire TV")));
  assert.ok(page(c, "acts", "gibt es nicht").includes('data-sitem="Fernsehen"'));
}

// The link: one per room, on the page of its activity; the page of another activity only points there.
{
  const c = card("homebase", 1);
  c._hass.states["remote.wz"].attributes.activity_list = ["PowerOff", "Fernsehen", "Musik"];
  c._info.settings.links = { "remote.wz": [{ activity: "Musik", entity: "media_player.lg" }] };
  assert.ok(page(c, "acts", "Musik").includes('data-link="entity"'));
  const other = page(c, "acts", "Fernsehen");
  assert.ok(!other.includes('data-link="entity"') && other.includes('data-sitem="Musik"'));
}

// Show as a tile: one switch per activity, the others keep their state.
{
  const c = card("homebase", 1);
  c._info.settings.hidden = { "remote.wz": ["Musik"] };
  const sent = []; c._saveSettings = async (x) => { sent.push(x); };
  await c._visSave("remote.wz", "Fernsehen", false);
  assert.deepEqual(sent[0], { hidden: { "remote.wz": ["Musik", "Fernsehen"] } });
  await c._visSave("remote.wz", "Musik", true);
  assert.deepEqual(sent[1], { hidden: { "remote.wz": [] } });
}

// Search on the real pages: every named setting is found by its name, a hit names a page that shows it, nothing is offered that the page does not show.
for (const lang of ["de", "en", "ru"]) for (const skin of ["homebase", "pebble", "glass"]) {
  const c = card(skin, 2); c._text = texts[lang]; fire(c);
  c._dd.hubs["remote.wz"]["LG TV"].caps = ["volume_set"];
  const t = c._t(), h = c._hubs().find((x) => x.id === c._hubSel), index = c._setIndex(h, t);
  assert.ok(index.every((e) => e.title && e.path && e.icon && e.go.page), `${lang}: complete entries`);
  for (const [key, m] of Object.entries(SETTINGS_MAP)) {
    const label = texts[lang][m.title || SETTINGS[key]?.label];
    if (!label || (m.skin && m.skin !== skin)) continue;
    const hits = searchSettings(index, label).filter((e) => e.go.page === m.page && (!e.go.mark || e.go.mark === m.mark));
    const shown = page(c, m.page, itemOf(m)).includes(m.mark);
    assert.equal(hits.length > 0, shown, `${lang}/${skin}: ${key} (${label})`);
  }
  for (const e of index.filter((x) => x.go.mark)) assert.ok(page(c, e.go.page, e.go.item).includes(e.go.mark), `${e.title}: ${e.go.mark}`);
  assert.ok(index.some((e) => e.go.hub === "remote.sz"), "other rooms by name");
}
for (const l of ["de", "en", "ru"]) assert.deepEqual(Object.keys(texts[l].searchWords).filter((k) => !SETTINGS_MAP[k]), [], `search words without a setting in ${l}`);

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
const keys = [...[...ROOM_ENTRIES, ...CARD_ENTRIES].flatMap((e) => [e.title, e.info]), "setProfilesOne", "setProfilesMore", ...Object.values(SETTINGS_MAP).map((m) => m.title)].filter(Boolean);
for (const [lang, tx] of Object.entries(texts)) assert.deepEqual(keys.filter((k) => typeof tx[k] !== "string"), [], `texts missing in ${lang}`);
console.log("settings-nav ok");

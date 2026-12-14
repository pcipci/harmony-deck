// Windows: the backdrop decisions (tap outside / Esc) and the room stones.
import assert from "node:assert/strict";
import { winOutside, winVerdict } from "../src/shared/win.js";
import { hubName, hubIcon, hubStones, hassArea } from "../src/shared/hubs.js";
import { fitAvail } from "../src/shared/fit.js";

const el = (...sel) => ({ matches: (s) => sel.some((x) => s.split(",").map((y) => y.trim()).includes(x)) });
// a tap inside a window or on a button that opens one is not outside
assert.equal(winOutside([el(".key"), el(".win"), el("ha-card")]), false);
assert.equal(winOutside([el("[data-menu]"), el(".toprow")]), false);
assert.equal(winOutside([el("[data-hubmenu]")]), false);
assert.equal(winOutside([el(".key"), el("ha-card"), {}, null]), true);
assert.equal(winOutside([]), true);
assert.equal(winVerdict({ open: false, dirty: true }), "none");
assert.equal(winVerdict({ open: true, dirty: false }), "close");
assert.equal(winVerdict({ open: true, dirty: true }), "stay");

// name and icon: own name, else the room, else the entity name
assert.equal(hubName("r.a", { names: { "r.a": "Kino" }, area: { name: "Keller" }, friendly: "Hub" }), "Kino");
assert.equal(hubName("r.a", { names: {}, area: { name: "Keller" }, friendly: "Hub" }), "Keller");
assert.equal(hubName("r.a", { friendly: " Hub " }), "Hub");
assert.equal(hubName("r.a", {}), "r.a");
assert.equal(hubIcon({ icon: "mdi:sofa" }, "x"), "mdi:sofa");
assert.equal(hubIcon({ icon: "" }, "Schlafzimmer"), "mdi:bed");
assert.equal(hubIcon(null, "Zzz"), "mdi:home-outline");
const hass = { entities: { "r.a": { device_id: "d1" }, "r.b": { area_id: "a2", device_id: "d1" } }, devices: { d1: { area_id: "a1" } }, areas: { a1: { name: "Bad", icon: "mdi:shower" }, a2: { name: "Büro" } } };
assert.deepEqual(hassArea(hass, "r.a"), { name: "Bad", icon: "mdi:shower" });
assert.deepEqual(hassArea(hass, "r.b"), { name: "Büro", icon: "" });
assert.equal(hassArea(hass, "r.c"), null);

// stones: letters only where the icon is shared; first letter, then two letters when the first one is not enough
let st = hubStones([{ id: "1", name: "Wohnzimmer", icon: "mdi:sofa" }, { id: "2", name: "Büro", icon: "mdi:desk" }]);
assert.equal(st["1"].tag, ""); assert.equal(st["2"].tag, "");
st = hubStones([{ id: "1", name: "OG Schlafzimmer", icon: "mdi:bed" }, { id: "2", name: "EG Gästezimmer", icon: "mdi:bed" }, { id: "3", name: "Küche", icon: "mdi:x" }]);
assert.equal(st["1"].tag, "O"); assert.equal(st["2"].tag, "E"); assert.equal(st["3"].tag, "");
st = hubStones([{ id: "1", name: "OG Schlafzimmer", icon: "mdi:bed" }, { id: "2", name: "OG Gast", icon: "mdi:bed" }]);
assert.equal(st["1"].tag, "OS"); assert.equal(st["2"].tag, "OG");
st = hubStones([{ id: "1", name: "Kino", icon: "i" }, { id: "2", name: "Kind", icon: "i" }]);
assert.equal(st["1"].tag, "KI"); assert.equal(st["2"].tag, "KI");   // cannot be told apart by letters: still shown, the menu has the full names
assert.deepEqual(hubStones([]), {});

// fit: the compact row above the remote takes room
assert.equal(fitAvail(800, 56, false), 716);
assert.equal(fitAvail(800, 56, false, 70), 646);
assert.equal(fitAvail(800, 56, true, 70), 702);
assert.equal(fitAvail(100, 56, false, 500), 0);
console.log("backdrop ok");

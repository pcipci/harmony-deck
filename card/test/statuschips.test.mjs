// Status chips (0.42): the Harmony chip only while an activity with a hidden tile starts, no chip for linked network devices; the texts stay for the collapsed head.
import assert from "node:assert/strict";
import { renderMixin } from "../src/deck/render.js";

let hidden = [];
const o = { ...renderMixin, _settings: () => ({ directDevices: { h: { TV: { entity: "media_player.tv" }, Off: { entity: "media_player.off" } } } }), _fireInfo: () => null, _fireBar: () => "", _hidden: () => new Set(hidden),
  _hass: { states: { "media_player.tv": { state: "on", attributes: { source: "HDMI 1" } }, "media_player.off": { state: "off", attributes: {} } } } };
const t = { harmonyStarting: "starting %s", harmonyLabel: "Harmony", switchingOff: "off …", starting: (x) => x, running: (x) => x };
const h = { id: "h" };
let p = o._statusParts(h, t, "Fernsehen", false, false);
assert.deepEqual(p.map((x) => x.text), ["Fernsehen", "TV HDMI 1"], "texts for the collapsed head keep the activity and the network device");
assert.deepEqual(p.map((x) => x.html), ["", ""], "no chip repeats what the head shows");
p = o._statusParts(h, t, "Fernsehen", false, true);
assert.equal(p[0].html, "", "switching off shows on the off tile, no chip pushes the card down");
p = o._statusParts(h, t, null, "Bluray", false);
assert.equal(p[0].html, "", "a start shows on its tile");
hidden = ["Bluray"];
p = o._statusParts({ id: "h", starting: "Bluray" }, t, null, true, false);
assert.ok(p[0].html.includes("busy"), "a start whose tile is hidden keeps its chip");
assert.ok(!JSON.stringify(p).includes("netchip"));
console.log("statuschips ok");

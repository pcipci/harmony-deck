// Status chips (0.40): the Harmony chip only while starting / switching off, no chip for linked network devices; the texts stay for the collapsed head.
import assert from "node:assert/strict";
import { renderMixin } from "../src/deck/render.js";

const o = { ...renderMixin, _settings: () => ({ directDevices: { h: { TV: { entity: "media_player.tv" }, Off: { entity: "media_player.off" } } } }), _fireInfo: () => null, _fireBar: () => "",
  _hass: { states: { "media_player.tv": { state: "on", attributes: { source: "HDMI 1" } }, "media_player.off": { state: "off", attributes: {} } } } };
const t = { harmonyStarting: "starting %s", harmonyLabel: "Harmony", switchingOff: "off …", starting: (x) => x, running: (x) => x };
const h = { id: "h" };
let p = o._statusParts(h, t, "Fernsehen", false, false);
assert.deepEqual(p.map((x) => x.text), ["Fernsehen", "TV HDMI 1"], "texts for the collapsed head keep the activity and the network device");
assert.deepEqual(p.map((x) => x.html), ["", ""], "no chip repeats what the head shows");
p = o._statusParts(h, t, "Fernsehen", false, true);
assert.ok(p[0].html.includes("off …"), "switching off keeps its chip");
p = o._statusParts(h, t, null, "Bluray", false);
assert.ok(p[0].html.includes("busy") && !p[1]?.html, "starting keeps its chip");
assert.ok(!JSON.stringify(p).includes("netchip"));
console.log("statuschips ok");

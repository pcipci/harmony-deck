// 0.42: view key instead of the slider row, folded head in one line, start as a slow press, floating note, order of the security card.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { renderMixin } from "../src/deck/render.js";
import { cbarMixin } from "../src/deck/cbar.js";
import { storeMixin } from "../src/deck/store.js";

const src = (p) => readFileSync(new URL(`../src/${p}`, import.meta.url), "utf8");
const t = { activities: "Activities", devicesTab: "Devices", allOff: "All off", expandHeader: "Unfold", cbarStarting: "starting", cbarDevice: "{0} device", cbarDevices: "{0} devices", saveFail: "Not saved" };

// the key names and shows the other view
assert.match(renderMixin._viewBtn("activities", t), /data-view="devices" title="Devices".*mdi:devices/);
assert.match(renderMixin._viewBtn("devices", t), /data-view="activities" title="Activities".*mdi:remote/);

// folded head
const c = Object.assign(Object.create(null), cbarMixin, { _offAt: () => null, _winKeep: () => "", _offTip: (h, t, p) => p, _fireInfo: () => null, _setupOf: () => [1, 2], _actIcon: () => "i", _winHtml: () => "", _noticeHtml: () => "", _lockMark: () => "", _profChip: () => "", _fsBtn: () => "" });
const row = (x) => c._foldedRow({ id: "h", starting: x.starting }, t, { parts: [], mode: "activities", room: "", helpBtn: "", infoBtn: "", ...x });
assert.match(row({ cur: "TV", parts: [{ text: "TV" }] }), /<b>TV<\/b><small>2 devices<\/small>/);
assert.match(row({ cur: "TV", parts: [{ text: "TV" }, { text: "AVR HDMI 1" }], room: "Living room" }), /<small>Living room · AVR HDMI 1<\/small>/);
assert.match(row({ busy: true, starting: "Music", parts: [{ text: "x" }] }), /<b>Music<\/b><small>starting<\/small>/);
assert.match(row({ mode: "devices" }), /<b>All off<\/b>/);
assert.ok(row({ cur: "TV" }).includes('data-hold="act"') && !row({ cur: "TV", mode: "devices" }).includes('data-hold="act"'), "no all-off key in the device view");

// the note floats, in the head and on the settings pages
assert.match(storeMixin._noticeHtml.call({ _note: "saveFail" }, t), /class="hubwarn float"[^>]*data-note/);
assert.match(src("shared/base-css.js"), /\.hubwarn\.float \{ position: absolute/);

// a press is drawn with two skin values; the step list does not open by itself when an action starts
assert.match(src("shared/base-css.js"), /@keyframes hdpress \{[^}]*\}[^}]*var\(--pr-t\); filter: var\(--pr-f\)/);
assert.doesNotMatch(src("deck/actions.js"), /_actPanel/);

// security card: state, time, mode, then setup, the rest in "Advanced"
const s = src("security/view.js"), at = (x) => { const i = s.indexOf(x); assert.ok(i > 0, x); return i; };
const order = ["${this._stateHtml(h, s)}", "${this._timeHtml(h, t, dis)}", '_box("mode"', '_fold("acts"', '_fold("apps"', '_fold("schedule"', '_fold("log"', '_fold("adv"'].map(at);
assert.deepEqual(order, [...order].sort((a, b) => a - b));
console.log("head ok");

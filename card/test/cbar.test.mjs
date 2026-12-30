// Compact status bar (0.37): state helpers, the shared page header and the fullscreen height.
import { readFileSync } from "node:fs";
import assert from "node:assert/strict";
import { parseOpen, withOpen, worstSev } from "../src/shared/cbar.js";
import { pageHead } from "../src/shared/head.js";
import { fitAvail } from "../src/shared/fit.js";

assert.deepEqual(parseOpen('{"remote.a":true,"remote.b":false,"c":1}'), { "remote.a": true });
assert.deepEqual(parseOpen("nonsense"), {});
assert.deepEqual(parseOpen(null), {});
assert.deepEqual(parseOpen("[1]"), {});
assert.deepEqual(withOpen({ a: true }, "b", true), { a: true, b: true });
assert.deepEqual(withOpen({ a: true }, "a", false), {});
assert.deepEqual(withOpen(undefined, "a", true), { a: true });
assert.equal(worstSev([]), "");
assert.equal(worstSev(["q"]), "");
assert.equal(worstSev(["b", "o"]), "o");
assert.equal(worstSev(["b", "r", "o"]), "r");
assert.equal(worstSev(["q", "b"]), "b");

const h = pageHead("A &amp; B", { back: { attr: 'data-hubsub=""', label: 'Hub "x"' }, close: { attr: 'data-edit="off"', label: "Close" } });
assert.match(h, /data-hubsub=""/);
assert.match(h, /data-edit="off"/);
assert.match(h, /<div class="phtitle">A &amp; B<\/div>/);
assert.match(h, /aria-label="Hub &quot;x&quot;"/);
const only = pageHead("T", { close: { attr: "data-x", label: "C" } });
assert.match(only, /phgap/);
assert.doesNotMatch(only, /phback/);

assert.equal(fitAvail(800, 56, false), 716);
assert.equal(fitAvail(800, 56, true), 772);     // fullscreen: no Home Assistant header
assert.equal(fitAvail(10, 56, false), 0);

// The big off tile stays in the unfolded tile list of the compact bar (it was hidden there until 0.44.1).
const css = readFileSync(new URL("../src/shared/base-css.js", import.meta.url), "utf8");
assert.doesNotMatch(css, /section\.cbs[^{}]*\.tile\.off[^{}]*\{[^}]*display:\s*none/);
console.log("cbar ok");

// Fit to screen (0.36): scale calculation.
import assert from "node:assert/strict";
import { fitScale, fitOverflows, fitNatural, fitKeep } from "../src/shared/fit.js";

assert.equal(fitScale(1000, 780, 70, "auto"), 0.78);
assert.equal(fitScale(1000, 780, 0.7, "auto"), 0.78);
assert.equal(fitScale(1000, 1200, 70, "auto"), 1);             // fits already: never enlarged
assert.equal(fitScale(1000, 400, 70, "auto"), 0.7);            // clamped to the smallest size
assert.equal(fitScale(1000, 400, 60, "auto"), 0.6);
assert.equal(fitScale(1000, 779, 70, "auto"), 0.77);           // rounded down
assert.equal(fitScale(0, 800, 70, "auto"), 1);                 // nothing measured yet
assert.equal(fitScale(1000, 0, 70, "auto"), 1);
assert.equal(fitScale(1000, 400, 70, "90"), 0.9);              // fixed modes ignore the screen
assert.equal(fitScale(1000, 400, 70, "100"), 1);
assert.equal(fitScale(1000, 400, 70, "x"), 1);
assert.equal(fitScale(1000, 800, undefined, "auto"), 0.8);
assert.equal(fitOverflows(700, 600), true);
assert.equal(fitOverflows(700, 700), false);
assert.equal(fitOverflows(700, 0), false);
assert.equal(fitNatural(780, 0.78), 1000);                    // shown height / applied scale = full-size height
assert.equal(fitNatural(1000, 1), 1000);
assert.equal(fitNatural(0, 0.8), 0);
assert.equal(fitNatural(500, 0), 0);
assert.equal(fitKeep(0.78), 0.78);                             // re-applied at once after a redraw
assert.equal(fitKeep(1), 1);
assert.equal(fitKeep(undefined), 1);
assert.equal(fitKeep(0), 1);
console.log("fit ok");

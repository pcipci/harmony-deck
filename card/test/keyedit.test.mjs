// Own key adaptations (0.28): order with elements, visibility, moves, resets.
import assert from "node:assert/strict";
import { MARK, applyOrder, sectionSeq, visibleSeq, moveEntry, insertEntry, removeEntry, tidy, resetSection, keyName, isItem, itemId } from "../src/shared/keyedit.js";

// older order (0.27) counts without a layout
assert.deepEqual(sectionSeq(["A", "B", "C"], {}, "inputs", ["C", "A"]), ["C", "A", "B"]);
assert.deepEqual(applyOrder(["A", "B", "C", "D"], ["X", "D"]), ["D", "A", "B", "C"]);

// layout with an element; lost keys drop, new keys come last, unknown elements drop
const edit = { layout: { inputs: ["B", MARK + "e1", "A", "Gone", MARK + "zz"] }, items: { e1: { type: "line", text: "" } } };
assert.deepEqual(sectionSeq(["A", "B", "C"], edit, "inputs", ["C"]), ["B", MARK + "e1", "A", "C"]);
assert.ok(isItem(MARK + "e1") && !isItem("A") && itemId(MARK + "e1") === "e1");

// the remote leaves out elements at the end, not at the start or between keys
assert.deepEqual(visibleSeq([MARK + "a", "A", MARK + "b", "B", MARK + "c", MARK + "d"]), [MARK + "a", "A", MARK + "b", "B"]);
assert.deepEqual(visibleSeq([MARK + "a"]), []);

// move (also past an element), edges stay
assert.deepEqual(moveEntry(["A", MARK + "e", "B"], "A", 1), [MARK + "e", "A", "B"]);
assert.deepEqual(moveEntry(["A", "B"], "A", -1), ["A", "B"]);
assert.deepEqual(moveEntry(["A", "B"], "B", 1), ["A", "B"]);

// insert before the first key and after the last one
assert.deepEqual(insertEntry(["A", "B"], "A", MARK + "n", -1), [MARK + "n", "A", "B"]);
assert.deepEqual(insertEntry(["A", "B"], "B", MARK + "n", 1), ["A", "B", MARK + "n"]);
assert.deepEqual(removeEntry(["A", MARK + "n", "B"], MARK + "n"), ["A", "B"]);

// tidy: unplaced elements and empty parts go
assert.equal(tidy({ names: {}, items: { x: { type: "gap", text: "" } }, layout: {} }), null);
assert.deepEqual(tidy({ names: { A: "Film" }, items: { x: { type: "gap", text: "" } } }), { names: { A: "Film" } });

// reset of one section keeps the others
const two = { names: { A: "Film", Z: "Zed" }, icons: { A: "mdi:movie" }, sections: { inputs: "Digital", sound: "Klang" },
  layout: { inputs: ["B", MARK + "e1", "A"], sound: ["Z"] }, items: { e1: { type: "line", text: "" } } };
assert.deepEqual(resetSection(two, "inputs", ["A", "B"]), { names: { Z: "Zed" }, sections: { sound: "Klang" }, layout: { sound: ["Z"] } });
assert.equal(resetSection({ names: { A: "x" } }, "inputs", ["A"]), null);
assert.equal(keyName({ names: { A: "Film" } }, "A", "Dsp Movie"), "Film");
assert.equal(keyName({}, "A", "Dsp Movie"), "Dsp Movie");
console.log("keyedit ok");

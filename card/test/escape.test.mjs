// Guards against unescaped user-controlled values (device names, stored icons) in innerHTML templates.
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import assert from "node:assert/strict";

const walk = (d) => readdirSync(d).flatMap((f) => { const p = join(d, f); return statSync(p).isDirectory() ? walk(p) : p.endsWith(".js") ? [p] : []; });
const root = new URL("../src", import.meta.url).pathname;
const bad = [
  /icon="\$\{(?:this|card)\._deviceIcon\(/,
  /icon="\$\{own \|\| auto\}"/,
  /icon="\$\{ic \|\| auto\}"/,
  /icon="\$\{keyIcon\(/,
  /icon="\$\{hubIcon\(/,
  /fmtText\(t\.irvSetup, \[s\.device\]\)/,
  /fmtText\(t\.helpManual, \[manual\.join/,
  /\$\{this\._ddRescanMsg\?\.\[d\]/,
  /<time>[^`]*icon="\$\{icon\}"/,
];
const hits = [];
for (const f of walk(root)) {
  const s = readFileSync(f, "utf8");
  for (const re of bad) if (re.test(s)) hits.push(`${f}: ${re}`);
}
assert.deepEqual(hits, [], `unescaped values:\n${hits.join("\n")}`);
console.log("escape ok");

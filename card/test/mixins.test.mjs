// The cards are put together from mixins with Object.defineProperties: a second method of the same name would silently
// replace the first, and a state field named like a method would hide it. Neither may happen.
import assert from "node:assert";
import { readdirSync, readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const src = join(dirname(fileURLToPath(import.meta.url)), "..", "src");

/** Names that `parts` ([[where, names]]) define more than once. */
const doubles = (parts) => {
  const seen = new Map();
  for (const [where, names] of parts) for (const n of names) seen.set(n, [...(seen.get(n) || []), where]);
  return [...seen].filter(([, w]) => w.length > 1).map(([n, w]) => `${n}: ${w.join(", ")}`);
};
assert.deepEqual(doubles([["a", ["_x", "_y"]], ["b", ["_x"]]]), ["_x: a, b"]);

// The class body itself, read from the source: after loading, its members would already be replaced.
const classMembers = (text) => {
  const body = text.slice(text.search(/^export class /m)).split(/^}/m)[0];
  return [...new Set([...body.matchAll(/^ {2}(?:async |get |set )*(\w+)\(/gm)].map((m) => m[1]))];
};

for (const dir of ["deck", "security"]) {
  const card = readFileSync(join(src, dir, "card.js"), "utf8");
  const parts = [["card.js", classMembers(card)]];
  assert.ok(parts[0][1].includes("setConfig") && parts[0][1].includes("connectedCallback"), `${dir}: class body not read`);
  const used = [...card.slice(card.search(/^for \(const part of/m)).split("]")[0].matchAll(/\w+Mixin/g)].map((m) => m[0]);
  const setters = new Set([...card.matchAll(/^ {2}set (\w+)\(/gm)].map((m) => m[1]));
  const state = new Map();
  const found = [];
  for (const f of readdirSync(join(src, dir)).filter((x) => x.endsWith(".js"))) {
    const text = readFileSync(join(src, dir, f), "utf8");
    for (const m of text.matchAll(/\bthis\.(\w+)\s*(?:[-+*]|\?\?|\|\||&&)?=(?![=>])/g)) state.set(m[1], f);
    if (f === "card.js") continue;
    for (const [name, part] of Object.entries(await import(join(src, dir, f)))) {
      if (!name.endsWith("Mixin")) continue;
      found.push(name);
      const desc = Object.getOwnPropertyDescriptors(part);
      for (const k in desc) if (desc[k].set) setters.add(k);
      parts.push([f, Object.keys(desc)]);
    }
  }
  assert.deepEqual(doubles(parts), [], `${dir}: method defined twice`);
  assert.deepEqual([...used].sort(), [...found].sort(), `${dir}: every mixin is attached exactly once`);
  const methods = new Map(parts.flatMap(([f, names]) => names.map((n) => [n, f])));
  const hidden = [...state].filter(([n]) => methods.has(n) && !setters.has(n)).map(([n, f]) => `${n}: field in ${f}, method in ${methods.get(n)}`);
  assert.deepEqual(hidden, [], `${dir}: state field hides a method`);
  assert.ok(methods.size > 20 && state.size > 5, `${dir}: nothing was checked`);
}
console.log("mixins ok");

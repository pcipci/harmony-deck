// Skins only draw: logic files must ask for traits (shared/skin-traits.js) and never name a skin.
import { readdirSync, readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const root = join(dirname(fileURLToPath(import.meta.url)), "..", "src");
const allowed = new Set(["skin-decor.js"]);        // markup of the skins
const names = /skin\w*(\(\))?\s*[!=]==?\s*["'`]\w+["'`]|["'`]\w+["'`]\s*[!=]==?\s*\w*skin\w*(\(\))?\b/i;   // comparisons like skin === "radio"
let bad = 0;
for (const dir of ["deck", "deck/steps", "security", "config-editor"]) {
  for (const f of readdirSync(join(root, dir)).filter((x) => x.endsWith(".js") && !allowed.has(x))) {
    readFileSync(join(root, dir, f), "utf8").split("\n").forEach((line, i) => {
      if (names.test(line)) { console.error(`skin name in logic: ${dir}/${f}:${i + 1}: ${line.trim().slice(0, 100)}`); bad++; }
    });
  }
}

// The CSS: one file per skin in shared/skins/, and only the base plus the skin shown is loaded (shared/style-layers.js). So the
// base may not name a skin, and a skin file may hold rules for its own skin only (anything else would vanish or never apply).
const { BASE_CSS } = await import("../src/shared/base-css.js");
const { securityStyle } = await import("../src/security/style.js");
const { SKIN_CSS } = await import("../src/shared/skins/index.js");
const { SKINS } = await import("../src/shared/skins.js");
const fail = (msg) => { console.error(msg); bad++; };
const noComments = (css) => css.replace(/\/\*[\s\S]*?\*\//g, "");
const keyframes = (css) => new Set([...css.matchAll(/@keyframes\s+([\w-]+)/g)].map((m) => m[1]));

// Selectors of all rules, also those inside @media / @container (strings and brackets are skipped, keyframes left out).
function selectors(css) {
  const out = [], text = noComments(css);
  let start = 0, depth = 0, quote = "", inFrames = 0;
  const stack = [];
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (quote) { if (c === "\\") i++; else if (c === quote) quote = ""; continue; }
    if (c === '"' || c === "'") quote = c;
    else if (c === "(" || c === "[") depth++;
    else if (c === ")" || c === "]") depth--;
    else if (c === "," && !depth && !(stack.at(-1) === "rule")) { if (!inFrames) out.push(text.slice(start, i).trim()); start = i + 1; }
    else if (c === "{") {
      const pre = text.slice(start, i).trim();
      const kind = pre.startsWith("@keyframes") ? "frames" : pre.startsWith("@") ? "at" : "rule";
      if (kind === "rule" && !inFrames) out.push(pre);
      if (kind === "frames") inFrames++;
      stack.push(kind); start = i + 1;
    } else if (c === "}") { if (stack.pop() === "frames") inFrames--; start = i + 1; }
  }
  if (stack.length || quote || depth) fail("CSS: brackets or quotes do not match");
  return out;
}

for (const [name, css] of [["base-css.js", BASE_CSS], ["security/style.js", securityStyle]]) {
  if (/data-skin\s*=/.test(noComments(css))) fail(`${name}: a rule for one skin belongs into shared/skins/<name>.js`);
}
const files = readdirSync(join(root, "shared", "skins")).filter((f) => !["index.js", "kit.js"].includes(f)).map((f) => f.replace(/\.js$/, "")).sort();
if (files.join() !== Object.keys(SKIN_CSS).sort().join()) fail(`shared/skins/index.js does not list exactly the skin files: ${files}`);
for (const [skin, css] of Object.entries(SKIN_CSS)) {
  if (!SKINS[skin]) fail(`skins/${skin}.js: no such skin in skins.js`);
  const own = `ha-card[data-skin="${skin}"]`, all = selectors(css);
  if (all.length < 20) fail(`skins/${skin}.js: hardly any rules found`);
  all.filter((s) => !s.startsWith(own)).forEach((s) => fail(`skins/${skin}.js: selector outside the skin: ${s.slice(0, 80)}`));
  const known = new Set([...keyframes(BASE_CSS), ...keyframes(css)]);
  const others = new Set(Object.values(SKIN_CSS).flatMap((c) => [...keyframes(c)]).filter((k) => !known.has(k)));
  for (const m of noComments(css).matchAll(/animation(?:-name)?:([^;}]*)/g)) {
    for (const w of m[1].match(/[\w-]+/g) || []) if (others.has(w)) fail(`skins/${skin}.js: @keyframes ${w} is only defined in another skin`);
  }
}
for (const f of readdirSync(join(root, "shared")).filter((x) => /^skin-css/.test(x))) fail(`shared/${f}: skin CSS goes into shared/skins/<name>.js`);
if (bad) process.exit(1);
console.log("skin modularity ok");

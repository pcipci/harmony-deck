// Page "Verbindung": status chips, row visibility and the rule that a token is never rendered.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { ngChip, ngKindKey, ngPick, ngRules, ngErrKey, ngHtml } from "../src/deck/ng-conn.js";

const t = JSON.parse(readFileSync(new URL("../../custom_components/harmony_deck/frontend/translations/de.json", import.meta.url), "utf8"));

// status -> chip class and text key (every status the backend knows; unknown ones count as pending)
const want = { ok: "ok", stale: "warn", mismatch: "err", same_host: "warn", needs_token: "warn", token_rejected: "err", unreachable: "err", none: "neutral", disabled: "neutral", pending: "neutral" };
for (const [st, cls] of Object.entries(want)) {
  const c = ngChip(st);
  assert.equal(c.cls, cls, st);
  assert.ok(t[c.key], `text for ${st}`);
}
assert.equal(ngChip("???").cls, "neutral");
assert.equal(ngChip(undefined).key, "ngStPending");
assert.equal(ngKindKey("ng"), "ngKindNg");
assert.equal(ngKindKey("original"), "ngKindLogi");
assert.equal(ngKindKey(null), "ngKindUnknown");
assert.equal(ngErrKey("invalid_host"), "ngErrHost");
assert.equal(ngErrKey("whatever"), "ngErrGeneric");

// the view of a hub: by title, the address tells equal titles apart
const ng = { hubs: { a: { entry_id: "a", title: "Hub", host: "1.1.1.1" }, b: { entry_id: "b", title: "Hub", host: "2.2.2.2" }, c: { entry_id: "c", title: "Other", host: "3.3.3.3" } } };
assert.equal(ngPick(ng, { name: "Other", host: "x" }).entry_id, "c");
assert.equal(ngPick(ng, { name: "Hub", host: "2.2.2.2" }).entry_id, "b");
assert.equal(ngPick(ng, { name: "Nope" }), null);
assert.equal(ngPick(undefined, { name: "Hub" }), null);

// row visibility
const v = { entry_id: "a", title: "T", kind: "ng", host: "1.1.1.1", host_override: "", has_token: true, enabled: true, login_required: true, status: "ok", same_host_as: [] };
assert.deepEqual([ngRules(v, true).token, ngRules(v, true).tokenButtons, ngRules(v, true).hostButton, ngRules(v, true).check], [true, true, true, true]);
assert.deepEqual([ngRules(v, false).token, ngRules(v, false).tokenButtons, ngRules(v, false).hostButton, ngRules(v, false).check], [true, false, false, false]);
assert.equal(ngRules({ ...v, login_required: false }, true).token, false);
assert.equal(ngRules({ ...v, status: "stale" }, true).enriched, true);
assert.equal(ngRules({ ...v, status: "needs_token" }, true).enriched, false);
assert.equal(ngRules({ ...v, status: "mismatch" }, true).mismatch, true);

const html = (view, o) => ngHtml(view, t, o);
assert.match(html(v, { admin: true }), /Öffentlich \+ NG/);
assert.match(html({ ...v, status: "needs_token" }, { admin: true }), /<div class="nv">[^]*Öffentlich<\/div>/);
assert.doesNotMatch(html(v, { admin: false }), /<button/);
assert.match(html(v, { admin: true }), /data-ng="tokedit"/);
assert.match(html({ ...v, login_required: false }, { admin: true }), /Nicht nötig/);
assert.doesNotMatch(html({ ...v, login_required: false }, { admin: true }), /tokedit/);
assert.match(html({ ...v, kind: "none", status: "none", login_required: false }, { admin: false }), /Logitech-Hub/);
assert.match(html({ ...v, status: "mismatch", same_host_as: ["Hub B"] }, { admin: true, nameOf: (n) => `Zimmer ${n}` }), /Dieselbe Adresse wie Zimmer Hub B\?/);

// the token never appears: not for a field the view might carry by mistake, not in the open password field
const leak = { ...v, token: "SECRET-TOKEN", access_token: "SECRET-TOKEN", has_token: true };
for (const edit of ["", "token", "delete", "host"]) {
  const out = html(leak, { admin: true, edit });
  assert.ok(!out.includes("SECRET-TOKEN"), `edit=${edit}`);
}
const open = html(v, { admin: true, edit: "token" });
assert.match(open, /<input type="password"[^>]*data-ngtoken/);
assert.doesNotMatch(open.match(/<input type="password"[^>]*>/)[0], /value=/);

// hub-derived values are escaped
const evil = html({ ...v, title: '<img src=x onerror=1>', host: '"><script>x</script>', host_override: '"><b>', status: "mismatch", same_host_as: ["<i>"] }, { admin: true, edit: "host", err: "<u>" });
assert.ok(!/<(script|img|i|u|b)[ >]/.test(evil.replace(/<\/?(span|div|button|input|ha-icon)[^>]*>/g, "")), "escaped");
assert.match(evil, /&lt;i&gt;/);
console.log("ngconn ok");

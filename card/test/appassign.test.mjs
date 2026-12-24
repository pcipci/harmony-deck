// 0.42.1: an unknown running app gets its name from the user; an app that exists is changed, not added a second time.
import assert from "node:assert/strict";
import { fireMixin } from "../src/deck/fire.js";
import { appAssignMixin } from "../src/deck/app-assign.js";
import { fireEditorMixin } from "../src/deck/fire-editor.js";
import { assignPackage, findApp, appLabel, cmdFor } from "../src/shared/fire.js";

const t = { unknownApp: "Unknown app", assignTip: "tip", assignDo: "Assign", assignHint: "", assignOther: "", fireStates: {}, appSys: {} };
const make = ({ app = "com.x.y", fire = {}, admin = true, config = {}, list } = {}) => {
  const s = { directDevices: { r: { Cube: { entity: "media_player.f", fire } } } };
  return { ...fireMixin, ...appAssignMixin, ...fireEditorMixin, _config: config, _edit: false, _t: () => t,
    _pkgs: list ? { "media_player.f": new Set(list) } : undefined, _pkgList: list ? { "media_player.f": list } : undefined,
    _hass: { user: { is_admin: admin }, states: { "media_player.f": { state: "playing", attributes: { app_id: app, app_name: app } } } },
    _settings: () => s, _saveSettings: async (p) => Object.assign(s, p), fire: () => s.directDevices.r.Cube.fire };
};
const para = (c) => c._appsOf("r").filter((a) => a.name.startsWith("Paramount"));

// Paramount+ outside the US has another package: known by name, and the key starts the one that is there
for (const c of [make({ app: "com.cbs.ca" }), make({ list: ["com.cbs.ca"] })]) {
  assert.equal(para(c)[0].pkg, "com.cbs.ca");
  assert.equal(para(c)[0].guess, false);
}
assert.equal(make({ app: "com.cbs.ca" })._fireInfo("r").appInfo.name, "Paramount+");
assert.equal(para(make())[0].pkg, "com.cbs.ott");
assert.equal(para(make({ list: ["com.cbs.ott", "com.cbs.ca"] }))[0].pkg, "com.cbs.ott");
assert.equal(appLabel("com.cbs.ca", t), "Paramount+");

// unknown: no guessed name, a key only for administrators who can store it
let c = make({ app: "com.foo.ca" });
let info = c._fireInfo("r").appInfo;
assert.equal(info.name, "Unknown app");
assert.match(c._assignBtn("r", info, "com.foo.ca", t), /data-appassign="com\.foo\.ca"/);
assert.equal(make({ admin: false })._assignBtn("r", info, "com.foo.ca", t), "");
assert.equal(make({ config: { direct: { r: { entity: "x" } } } })._assignBtn("r", info, "com.foo.ca", t), "");
assert.equal(c._assignBtn("r", make({ app: "com.netflix.ninja" })._fireInfo("r").appInfo, "com.netflix.ninja", t), "");
for (const [raw, name] of [["Foo TV", "Foo TV"], ["com.amazon.tv.launcher", "Launcher"], ["com.amazon.avod", "Prime Video"]]) {
  const x = c._appInfo(raw, "r", t); assert.ok(!x.unknown, raw); assert.equal(x.name, name);
}
assert.equal(c._appInfo("", "r", t), null);

// assigned to an app of the list, also with another spelling: changed, no second entry
for (const name of ["Paramount+", "Paramount Plus", "paramount +", "PARAMOUNTPLUS+"].slice(0, 3)) {
  c = make({ app: "com.foo.ca" });
  await c._assignApp("r", name, "com.foo.ca");
  assert.deepEqual(c.fire().pkgs, { "Paramount+": "com.foo.ca" });
  assert.equal(para(c).length, 1);
  assert.equal(c._fireInfo("r").appInfo.name, "Paramount+");
  assert.match(para(c)[0].cmd, /-p com\.foo\.ca /);
}
// an own app made before for the same package goes away, another one stays
c = make({ app: "com.foo.ca", fire: { model: "cube", customApps: [{ name: "Paramount Plus x", pkg: "com.foo.ca" }, { name: "Bar", pkg: "com.bar" }] } });
await c._assignApp("r", "Paramount+", "com.foo.ca");
assert.deepEqual(c.fire(), { model: "cube", pkgs: { "Paramount+": "com.foo.ca" }, customApps: [{ name: "Bar", pkg: "com.bar" }] });
// moved to another app: the first one gets its own package back
await c._assignApp("r", "Joyn", "com.foo.ca");
assert.deepEqual(c.fire().pkgs, { Joyn: "com.foo.ca" });
// an own app gets another package, a new name becomes an own app
await c._assignApp("r", "bar", "com.bar.two");
assert.deepEqual(c.fire().customApps, [{ name: "Bar", pkg: "com.bar.two" }]);
await c._assignApp("r", " New ", "com.new.app");
assert.deepEqual(c.fire().customApps.at(-1), { name: "New", pkg: "com.new.app" });
assert.equal(c._appInfo("com.new.app", "r", t).name, "New");
// nothing without a name or a package
const before = JSON.stringify(c.fire());
await c._assignApp("r", "  ", "com.a.b"); await c._assignApp("r", "A", "nopkg");
assert.equal(JSON.stringify(c.fire()), before);
assert.equal(findApp([{ name: "A" }], ""), null);
assert.equal(findApp(c._appsOf("r"), "Plus"), null);

// the activity of "am start -n" belongs to the original package only
const am = "am start -n com.a.b/com.a.Main";
assert.equal(cmdFor(am, "com.a.b"), am);
assert.match(cmdFor(am, "com.c.d"), /^monkey -p com\.c\.d /);
const cfg = { pkgs: { A: "com.a.b" } }; assignPackage(cfg, { name: "B" }, "B", "com.a.b"); assert.deepEqual(cfg.pkgs, { B: "com.a.b" });
console.log("appassign ok");
// security card: one chip per app, the package that is on the device; an allowed one never disappears
{
  const { securityViewMixin: v } = await import("../src/security/view.js").then((m) => ({ securityViewMixin: Object.values(m).find((x) => x?._appList) }));
  const names = (h, list) => v._appList.call({ _data: { packages: { e: { list } } }, _hass: { states: {} } }, { fire_entity: "e", apps: [], app_names: {}, ...h }, t).filter((a) => a.name === "Paramount+").map((a) => a.pkg);
  assert.deepEqual(names({}, []), ["com.cbs.ott"]);
  assert.deepEqual(names({}, ["com.cbs.ca"]), ["com.cbs.ca"]);
  assert.deepEqual(names({ apps: ["com.cbs.ott"] }, ["com.cbs.ca"]).sort(), ["com.cbs.ca", "com.cbs.ott"]);
}
console.log("security apps ok");

// Own adaptations of the keys of a device page (0.28): order, inserted elements, names, symbols, section names.
// Pure helpers (tested in test/keyedit.test.mjs); the card keeps the data in the profile setting "keyEdit":
//   keyEdit[hub][device] = { names, icons, sections, layout: {sectionId: [key | MARK + elementId]}, items: {id: {type, text}} }
// and the older "keyOrder" (0.27, one flat order per device) which counts for sections without a layout.

export const MARK = "\u0001";
export const ITEM_TYPES = ["break", "gap", "line", "title", "linetitle"];

export const isItem = (e) => typeof e === "string" && e.startsWith(MARK);
export const itemId = (e) => e.slice(1);

// The keys in the stored order; keys not in it keep their place among each other, after the others (0.27).
export function applyOrder(cmds, order) {
  if (!order?.length) return [...cmds];
  const at = new Map(order.map((c, i) => [c, i]));
  return cmds.map((c, i) => [c, at.has(c) ? at.get(c) : order.length + i]).sort((a, b) => a[1] - b[1]).map(([c]) => c);
}

// Entries of a section as shown in the editor: keys and elements. Without a layout the keys (older order applied).
// With a layout: its entries that still exist (keys the device lost are dropped), then keys it does not know yet.
export function sectionSeq(cmds, edit, sid, legacyOrder) {
  const layout = edit?.layout?.[sid];
  if (!layout) return applyOrder(cmds, legacyOrder);
  const have = new Set(cmds);
  const items = edit.items || {};
  const seq = layout.filter((e) => (isItem(e) ? !!items[itemId(e)] : have.has(e)));
  const placed = new Set(seq);
  return [...seq, ...cmds.filter((c) => !placed.has(c))];
}

// What the remote shows: elements at the end of a section have nothing left to separate and are left out.
export function visibleSeq(seq) {
  let end = seq.length;
  while (end > 0 && isItem(seq[end - 1])) end--;
  return seq.slice(0, end);
}

// Moves an entry one place (dir -1 = left, 1 = right); unchanged at the edge.
export function moveEntry(seq, entry, dir) {
  const out = [...seq];
  const i = out.indexOf(entry);
  const j = i + dir;
  if (i < 0 || j < 0 || j >= out.length) return out;
  [out[i], out[j]] = [out[j], out[i]];
  return out;
}

// New entry before (dir -1) or after (dir 1) another one.
export function insertEntry(seq, entry, add, dir) {
  const out = [...seq];
  const i = out.indexOf(entry);
  if (i < 0) return out;
  out.splice(dir < 0 ? i : i + 1, 0, add);
  return out;
}

export const removeEntry = (seq, entry) => seq.filter((e) => e !== entry);

export function newItemId(taken = {}) {
  let id;
  do id = Math.random().toString(36).slice(2, 8); while (!id || taken[id]);
  return id;
}

// Copy of the adaptations of one device (never the stored object itself).
export const cloneEdit = (edit) => JSON.parse(JSON.stringify(edit || {}));

// Elements nobody places any more and empty parts are dropped; null when nothing is left.
export function tidy(edit) {
  const out = cloneEdit(edit);
  const placed = new Set(Object.values(out.layout || {}).flat().filter(isItem).map(itemId));
  for (const id of Object.keys(out.items || {})) if (!placed.has(id)) delete out.items[id];
  for (const k of ["names", "icons", "sections", "layout", "items"]) if (out[k] && !Object.keys(out[k]).length) delete out[k];
  return Object.keys(out).length ? out : null;
}

// One section back to the original: its order, its elements, its name, and the names and symbols of its keys.
export function resetSection(edit, sid, cmds) {
  const out = cloneEdit(edit);
  const seq = out.layout?.[sid] || [];
  if (out.layout) delete out.layout[sid];
  seq.filter(isItem).forEach((e) => out.items && delete out.items[itemId(e)]);
  if (out.sections) delete out.sections[sid];
  cmds.forEach((c) => { if (out.names) delete out.names[c]; if (out.icons) delete out.icons[c]; });
  return tidy(out);
}

// Label of a key: own name, else the given default.
export const keyName = (edit, c, fallback) => edit?.names?.[c] ?? fallback;

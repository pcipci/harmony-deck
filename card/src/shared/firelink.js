// Where the Fire TV settings of a hub live: since 0.13 on the link of its Harmony device (setting directDevices), older ones in "direct".
// Pure functions, used by the main card and the security card.

/** {entity, device, ...settings} of the Fire TV of a hub, or null. */
export function fireCfg(settings, hubId) {
  const links = settings.directDevices?.[hubId] || {};
  const label = Object.keys(links).sort().find((l) => links[l].fire);
  if (!label) return settings.direct?.[hubId] || null;
  // Settings still in the old place for the same player count too (an empty block made by linking must not hide them).
  const old = settings.direct?.[hubId];
  const base = old && old.entity === links[label].entity ? { ...old, device: undefined } : {};
  delete base.device;
  return { ...base, ...links[label].fire, entity: links[label].entity, device: label };
}

/** Settings to save so that the hub has these Fire TV settings (null = unlink them). */
export function fireCfgPatch(settings, hubId, cfg) {
  const all = JSON.parse(JSON.stringify(settings.directDevices || {}));
  const links = all[hubId] || {};
  const label = Object.keys(links).sort().find((l) => links[l].fire) || (cfg?.device && links[cfg.device] ? cfg.device : null);
  const rest = { ...(settings.direct || {}) };
  if (!label || (cfg && links[label].entity !== cfg.entity && !links[cfg.device])) {
    // no link carries it (a device not linked yet): keep it in the old place, it still works there
    if (cfg) rest[hubId] = cfg; else delete rest[hubId];
    return { direct: rest };
  }
  if (cfg) { const { entity, device, ...fire } = cfg; links[label] = { ...links[label], fire }; } else delete links[label].fire;
  all[hubId] = links;
  delete rest[hubId];
  return { directDevices: all, direct: rest };
}

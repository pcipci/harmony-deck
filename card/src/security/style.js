// Security card, style: only what the shared style sheet of the main card does not already have.

export const securityStyle = `
  ha-card.sec { gap: 14px; }
  /* title and rooms in one line: tabs on a wide card, else the stone with its menu; the word gives way first */
  .shead { min-height: 44px; gap: 10px; } .shead > b { flex: 1 1 auto; min-width: 0; font-size: 1.05em; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; } .shead > ha-icon { color: var(--hr-accent); --mdc-icon-size: 24px; flex: none; }
  .shead .shname { color: var(--hr-muted); font-size: 0.85em; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; } .toprow.shead > .hubtabs { flex: 0 1 auto; } .shead .hubmenu { left: auto; right: 0; }
  .toprow.shead > .hubtabs.wide button.sel { flex: 0 0 auto; min-width: 0; } .hpmark { margin-left: auto; --mdc-icon-size: 18px; flex: none; color: var(--hr-danger); }
  @container (max-width: 599px) { .shead .hubtabs.wide { display: none; } .shead .hubtabs.stonebox { display: flex; } }
  @container (max-width: 310px) { .shead:has(.hubtabs) > b { display: none; } .shead { justify-content: space-between; } }
  .sec section { gap: 12px; }
  .sec .esec { background: var(--hr-tile-bg); }
  .sec details.esec > summary { cursor: pointer; list-style: none; display: flex; align-items: center; gap: 6px; } .sec details.esec > summary::-webkit-details-marker { display: none; }
  .sec details.esec > summary::after { content: "▾"; margin-left: auto; color: var(--hr-muted); } .sec details.esec:not([open]) > summary::after { content: "▸"; }
  .secstate { display: flex; align-items: center; gap: 10px; padding: 12px 14px; border-radius: var(--hr-tile-radius, 16px); background: var(--hr-tile-bg); border: 1px solid transparent; }
  .secstate ha-icon { --mdc-icon-size: 26px; flex: none; } .secstate b { flex: 1 1 auto; min-width: 0; overflow-wrap: anywhere; } .secstate button { flex: 0 1 auto; min-height: 32px; padding: 0; border: 0; background: none; color: var(--hr-muted); font: inherit; font-size: 0.8em; text-align: right; cursor: pointer; }
  .secstate.s-on { border-color: var(--hr-danger); } .secstate.s-on ha-icon { color: var(--hr-danger); }
  .secstate.s-free { border-color: var(--hr-accent); } .secstate.s-free ha-icon, .secstate.s-idle ha-icon { color: var(--hr-accent); }
  .secstate.s-off ha-icon { color: var(--hr-muted); }
  .chead { display: flex; align-items: center; gap: 6px; } .chead .etitle, summary.etitle > span { flex: 1; min-width: 0; }
  .secinfo { position: relative; flex: none; display: inline-flex; align-items: center; justify-content: center; width: 28px; height: 28px; margin: -6px 0; padding: 0; border: 0; border-radius: 50%; background: none; color: var(--hr-muted); cursor: pointer; } .secinfo::before { content: ""; position: absolute; inset: -8px; } .secinfo ha-icon { --mdc-icon-size: 18px; } .secinfo.sel { color: var(--hr-accent); }
  details:not([open]) > summary .secinfo { display: none; } .sec details.esec { scroll-margin-top: calc(var(--header-height, 56px) + 12px); }
  .sec .zt.run .ztl b { font-size: 1.25em; } .sec .favkind.m3 { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); } .favkind.m3 button { flex-direction: column; gap: 2px; min-height: 52px; padding: 7px 2px; font-size: .88em; }
  /* links without a plate of their own in every skin */
  .sec.sec.sec :is(.secinfo, .secstate > button) { background: none !important; border: 0 !important; box-shadow: none !important; clip-path: none; transform: none; } .secstate .segline { justify-content: flex-end; }
  .sec details.esec { gap: 0; } .sec details.esec > :not(summary) { margin-top: 10px; } .sec details.esec > .esub { margin-bottom: -6px; }
  .secmore > summary { cursor: pointer; } .secask { flex: 1 1 auto; font-size: 0.9em; }
  .secnote { display: flex; align-items: center; gap: 8px; } .secnote ha-icon { --mdc-icon-size: 18px; flex: none; } .secnote.err { color: var(--hr-danger); }
  .secrel { display: flex; flex-wrap: wrap; align-items: center; gap: 8px; } .secrel .ehint { flex: 1 1 140px; min-width: 0; }
  .sectimes input { font: inherit; padding: 8px 10px; border-radius: 10px; background: var(--hr-select-bg, var(--hr-card-bg, var(--card-background-color))); color: var(--hr-text); border: 1px solid var(--divider-color, #444); min-width: 0; box-sizing: border-box; }
  .sec.sec.sec .chipbox { max-height: none; overflow: visible; padding: 4px 0 6px !important; margin: 0; background: none !important; border: 0 !important; border-radius: 0; box-shadow: none !important; } .sec .fchip span { display: inline-flex; align-items: center; gap: 5px; } .sec .fchip span ha-icon { margin: 0; } .sec .fchip span { background: var(--hr-card-bg, var(--card-background-color)); } .sec .fchip input:checked + span { background: var(--hr-accent); color: var(--hr-on-accent); }
  .sec .fchip input:disabled + span { cursor: default; opacity: .8; }
  .sec .favkind button { background: var(--hr-card-bg, var(--card-background-color)); } .sec .favkind button.sel { background: var(--hr-accent); color: var(--hr-on-accent); } .sec .favkind button[disabled] { cursor: default; }
  .secnow { display: flex; align-items: center; gap: 8px; font-size: 0.9em; } .secnow ha-icon { --mdc-icon-size: 20px; color: var(--hr-fire, var(--hr-accent)); flex: none; }
  .secwin { display: flex; flex-direction: column; gap: 8px; padding: 10px; border-radius: 12px; background: var(--hr-card-bg, var(--card-background-color)); }
  .secdays { display: flex; flex-wrap: wrap; gap: 8px 4px; } .secdays .fchip { --tx: 2px; } .secdays .fchip span { background: var(--hr-tile-bg); padding: 6px 7px; }
  .sectimes { display: flex; flex-wrap: wrap; align-items: center; gap: 8px; } .sectimes label { display: flex; align-items: center; gap: 6px; font-size: 0.85em; color: var(--hr-muted); flex: 1 1 110px; min-width: min-content; } .sectimes input { flex: 1; width: 100%; min-width: 6.3em; }
  .secdayrow { display: flex; align-items: flex-start; gap: 8px; } .secdayrow .secdays { flex: 1; min-width: 0; } .secdayrow .pbtn { flex: none; min-height: 32px; padding: 0 8px; }
  .sectest { margin-top: 8px; } .sectest.warn { color: var(--hr-danger); }
  .secloglist { display: flex; flex-direction: column; }
  .seclog { display: flex; align-items: center; gap: 8px; padding: 6px 2px; font-size: 0.88em; border-bottom: 1px solid color-mix(in srgb, var(--hr-muted) 16%, transparent); }
  .seclog:last-child { border-bottom: none; } .seclog time { flex: none; width: 5.6em; color: var(--hr-muted); font-variant-numeric: tabular-nums; font-size: 0.92em; }
  .seclog ha-icon { --mdc-icon-size: 18px; flex: none; color: var(--hr-muted); } .seclog span { flex: 1; min-width: 0; overflow-wrap: anywhere; } .seclog .pbtn { min-height: 28px; padding: 0 8px; font-size: 0.85em; flex: none; }
  .seclog .ib { width: 30px; height: 30px; }
  /* no room for text and keys in one line: the keys go below, on the right */
  .seclog { flex-wrap: wrap; } .seclog > span { flex: 1 1 8.5em; } .logkeys { display: flex; align-items: center; gap: 6px; margin-left: auto; } .seclog time { width: auto; min-width: 2.8em; }
  .seclog.sep { color: var(--hr-muted); font-size: 0.8em; text-transform: uppercase; letter-spacing: .05em; } .seclog.sep.k-on { color: var(--hr-danger); } .seclog.sep.k-on ha-icon { color: var(--hr-danger); }
  .seclog.k-fire ha-icon, .seclog.k-hub ha-icon { color: var(--hr-text); }
  .secnow code, .secpkg code { font-size: 0.85em; overflow-wrap: anywhere; min-width: 0; }
  .secpkgs { display: flex; flex-direction: column; max-height: 260px; overflow-y: auto; } .secpkg { display: flex; align-items: center; gap: 8px; padding: 4px 0; } .secpkg[hidden] { display: none; } .secpkg code { flex: 1; } .secpkg .pbtn { min-height: 28px; padding: 0 8px; flex: none; }
  .secsearch { font: inherit; padding: 8px 10px; border-radius: 10px; background: var(--hr-select-bg, var(--hr-card-bg, var(--card-background-color))); color: var(--hr-text); border: 1px solid var(--divider-color, #444); width: 100%; box-sizing: border-box; }
  .secnow .secpkg { flex: 1; min-width: 0; }
`;

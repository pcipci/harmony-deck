// Skin "nixie": dark wood, number tubes, brass toggle switches.
// Loaded only while the skin is shown (style-layers.js); the colours are in ../skins.js. Every selector starts with S.

const S = 'ha-card[data-skin="nixie"]';

export const css = `
      ${S} input[type="text"], ${S} input[type="search"], ${S} input[type="number"], ${S} input[type="password"], ${S} textarea { background: #120a08; color: #f0d9a8; border: 1px solid #8a6a2a; border-radius: 10px; } ${S} select option { background: #120a08; color: #f0d9a8; }
      ${S} .editbox, ${S} .egrp, ${S} .erow { color: #f0d9a8; }
      ${S} .infoedit, ${S} .infoedit * { color: #2a170a; text-shadow: none; }
      ${S} .etabs button.sel { background: #ff9a3a; color: #1a0e06; }
      ${S} .tile .lockic { display: inline-block !important; position: absolute; top: 8px; right: 10px; color: #c9a23c !important; filter: drop-shadow(0 0 3px rgba(255,150,30,.5)); }
      ${S} .tile.locked { opacity: 1; filter: none; background: linear-gradient(180deg, #0a0605, #030201) !important; border-color: #5a5a5a; }
      ${S} .tile.locked::before { color: #24160c !important; text-shadow: none !important; }
      ${S} .tile.locked span { color: #6a4a2a; }
      ${S}.sec .fchip span { border-radius: 6px !important; }
      ${S} { --hint-bg: #120a08; --hint-fg: #f0d9a8; --hint-bd: 1px solid #8a6a2a; --hint-r: 6px; }
      ${S} .fdot { background: radial-gradient(circle at 38% 32%, #fff3c4, #c9a23c 60%, #5c4210); color: #2a170a; box-shadow: 0 0 0 1px #2a170a, 0 0 6px rgba(255,150,30,.6); } ${S} .fdot ha-icon { filter: none; }
      /* Fire TV not reachable: a clearly readable dashed badge instead of a dim black square */
      ${S} .fdot.f-unknown { opacity: 1; box-shadow: none; outline: 1px dashed currentColor; outline-offset: -1px; }
      ${S} .fdot.f-unknown { color: #2a170a; }
      ${S} .fdot.f-unknown ha-icon { color: currentColor !important; filter: none; }
      ${S} .lockmark.on { color: #e8b84a; filter: drop-shadow(0 0 3px rgba(255,150,30,.8)); } ${S} .lockmark.free { color: #9c8450; }
      ${S} .ib.gear .gbadge { background: radial-gradient(circle at 38% 32%, #fff3c4, #ffb84a 60%, #a8480a); color: #2a170a; box-shadow: 0 0 0 1px #2a170a; }
      /* ---------- Nixie: number tubes and brass toggle switches ---------- */
      ${S} { counter-reset: nx; border: 6px solid #5a3a1c; border-radius: 22px; box-shadow: inset 0 0 40px rgba(0,0,0,.55); background-image: repeating-linear-gradient(90deg, rgba(0,0,0,.08) 0 2px, transparent 2px 7px); font-family: Georgia, "Times New Roman", serif; }
      ${S} .grid { counter-reset: nx; }
      ${S} .tile { background: linear-gradient(180deg, #120a08, #050302), repeating-linear-gradient(0deg, rgba(255,150,40,.05) 0 1px, transparent 1px 4px); border: 1px solid #9a9a9a; border-radius: 26px 26px 6px 6px !important; box-shadow: inset 0 0 14px #000, 0 3px 6px rgba(0,0,0,.6); min-height: 84px; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 2px; counter-increment: nx; color: #5a3a1c; }
      ${S} .tile:not(.off)::before { content: counter(nx); font: 600 30px Georgia, serif; color: #6a3a10; text-shadow: none; }
      ${S} .tile ha-icon { display: none; } ${S} .tile.off ha-icon { display: inline-block; }
      ${S} .tile span, ${S} .tile small { font-size: 11px; color: #a8743a; }
      ${S} .tile.on, ${S} .tile.dev.sel, ${S} .tile.dev.inuse { border-color: #ffb050; box-shadow: inset 0 0 18px rgba(255,150,40,.35), 0 0 12px rgba(255,150,40,.45); }
      /* a stored 'fill' active style must not paint the lit tube orange (digit and name would vanish) */
      ${S} .tile.on, ${S} .tile.going, ${S} .tile.dev.sel, ${S} .tile.dev.inuse { background: linear-gradient(180deg, #1a0d06, #050302) !important; }
      ${S} .tile.on::before, ${S} .tile.dev.sel::before, ${S} .tile.dev.inuse::before { color: #ff9a3a; text-shadow: 0 0 8px #ff7a1a, 0 0 16px rgba(255,110,20,.7); }
      /* starting: the key goes down slowly, the digit dims and glows */
      ${S} .tile.going { outline: none; border-color: #ffb050; --pr-t: translateY(3px) scale(.98); --pr-f: brightness(.6); } ${S} .tile.going::before { color: #ff9a3a; text-shadow: 0 0 8px #ff7a1a, 0 0 16px rgba(255,110,20,.7); }
      ${S} .tile.on span, ${S} .tile.dev.sel span, ${S} .tile.dev.inuse span { color: #ffd9a0; }
      /* keys: graphite rectangles with a chrome edge and an engraved legend; direct keys (sent straight to the device) have a dim glowing legend, active ones glow bright and sit pressed in */
      ${S} .key:not(.color), ${S} .rocker { border: 1px solid #9a9a9a; background: linear-gradient(180deg, #2c2c2e, #161617); color: #d8ccb0; letter-spacing: .04em; box-shadow: inset 0 1px 0 rgba(255,255,255,.12), 0 3px 0 #050505, 0 4px 5px rgba(0,0,0,.6); transition: transform .12s ease, box-shadow .12s ease; }
      ${S} .key:not(.color) ha-icon, ${S} .rocker ha-icon { color: #d8ccb0 !important; }
      ${S} .key[data-adb]:not(.color):not(.appcell), ${S} .key.ic-row:not(.color) { color: #e59a4a; text-shadow: 0 0 6px rgba(255,130,30,.55); border-color: #b08a5a; }
      ${S} .key[data-adb]:not(.color):not(.appcell) ha-icon, ${S} .key.ic-row:not(.color) ha-icon { color: #e59a4a !important; filter: drop-shadow(0 0 4px rgba(255,130,30,.6)); }
      ${S} .key.sel:not(.mute):not(.color), ${S} .key.on:not(.mute):not(.color), ${S} .key.muted, ${S} .ic-row.on, ${S} .appcell.svc.on, ${S} .key.lit:not(.color), ${S} .key:active:not(.color) { transform: translateY(2px); color: #ffb25a !important; text-shadow: 0 0 8px #ff7a1a, 0 0 16px rgba(255,110,20,.8); border-color: #e8d8b8; background: linear-gradient(180deg, #161617, #1f1f20) !important; box-shadow: inset 0 2px 6px #000, 0 0 0 1px #5a3a1c, 0 0 14px rgba(255,150,40,.5); }
      ${S} .key.sel:not(.color) ha-icon, ${S} .key.on:not(.color) ha-icon, ${S} .key.muted ha-icon, ${S} .ic-row.on ha-icon, ${S} .key.lit ha-icon, ${S} .key:active ha-icon { color: #ffb25a !important; filter: drop-shadow(0 0 5px #ff7a1a); }
      ${S} .rocker .rk.mute.round, ${S} .key.mute.round { background: linear-gradient(180deg, #2c2c2e, #161617) !important; color: #d8ccb0 !important; border: 1px solid #9a9a9a; box-shadow: inset 0 1px 0 rgba(255,255,255,.12), 0 3px 0 #050505, 0 4px 5px rgba(0,0,0,.6); }
      ${S} .rocker .rk.mute.round.muted, ${S} .key.mute.round.muted { background: linear-gradient(180deg, #161617, #1f1f20) !important; color: #ffb25a !important; border-color: #e8d8b8; transform: translateY(2px); text-shadow: 0 0 8px #ff7a1a; box-shadow: inset 0 2px 6px #000, 0 0 0 1px #5a3a1c, 0 0 14px rgba(255,150,40,.5) !important; }
      ${S} .rocker .rk.mute.round ha-icon, ${S} .key.mute.round ha-icon { color: inherit !important; }
      ${S} .key.color { border: 1px solid rgba(255,255,255,.4); }
      /* On/Off of a device with a known state: a toggle switch (brass hex nut, chrome lever, lamp) */
      ${S} .rpow .pwrow { display: flex; align-items: center; gap: 14px; padding: 8px 6px; } ${S} .pwlab { flex: 1; min-width: 0; color: #e2c58a; font: 600 13px Georgia, serif; letter-spacing: .04em; }
      ${S} .pwio { display: flex; gap: 10px; } ${S} .key.pwio { width: 52px; height: 46px; min-height: 0; flex-direction: column; gap: 1px; padding: 0; } ${S} .key.pwio span { font: 700 10px Georgia, serif; } ${S} .key.pwtg { flex: none; height: 44px; min-height: 0; padding: 0 16px; gap: 6px; }
      ${S} .pwknob { position: relative; flex: none; width: 64px; height: 48px; background: radial-gradient(circle at 50% 50%, #120a04 0 7px, transparent 7.5px) 15px 18px / 34px 30px no-repeat; }
      ${S} .pwknob::before { content: ""; position: absolute; left: 15px; bottom: 0; width: 34px; height: 30px; z-index: 0; clip-path: polygon(25% 0, 75% 0, 100% 50%, 75% 100%, 25% 100%, 0 50%); background: radial-gradient(circle at 40% 35%, #f6e2a2, #a98530 70%, #5c4210); }
      ${S} .pwknob::after { content: ""; position: absolute; right: 0; top: 4px; width: 9px; height: 9px; border-radius: 50%; background: #5a0e06; box-shadow: 0 0 4px 1px rgba(150,20,10,.45); transition: background .2s, box-shadow .2s; pointer-events: none; }
      ${S} .pwknob.on::after { background: #ff9a3a; box-shadow: 0 0 10px 3px #ff7a1a; }
      ${S} .pwknob .knob { position: absolute; left: 26px; bottom: 14px; z-index: 2; width: 12px; height: 32px; min-height: 0; padding: 0; border: none; border-radius: 0; background: none; transform-origin: 50% 100%; transform: rotate(-30deg); transition: transform .18s ease; box-shadow: none; filter: none; }
      ${S} .pwknob .knob::after { content: ""; position: absolute; inset: 0; pointer-events: none; background: linear-gradient(90deg, #666, #fafafa 50%, #666); clip-path: polygon(0 0, 100% 0, 72% 100%, 28% 100%); }   /* own layer: a cut on the button would cut its tap area too */
      ${S} .pwknob .knob ha-icon { display: none; } ${S} .pwknob.on .knob { transform: rotate(30deg); }
      ${S} .pwknob.pend::after { animation: nxpend .6s ease-in-out infinite alternate; }
      @keyframes nxpend { from { opacity: .35; } to { opacity: 1; } }
      ${S} .appcell.svc { --c: #120a08 !important; --fg: #ffb84a !important; }
      ${S} .volslider.h { -webkit-appearance: none; appearance: none; height: 20px; border: 2px solid #8a8a8a; border-radius: 10px; background: #0d0704; }
      ${S} .volslider.h::-webkit-slider-runnable-track { height: 20px; background: transparent; } ${S} .volslider.h::-moz-range-track { height: 20px; background: transparent; }
      ${S} .volslider.h::-webkit-slider-thumb { -webkit-appearance: none; width: 12px; height: 26px; border-radius: 6px; background: linear-gradient(90deg, #ffb050, #ff7a1c); box-shadow: 0 0 12px #ff7a1c; border: none; margin-top: -4px; }
      ${S} .volslider.h::-moz-range-thumb { width: 12px; height: 26px; border-radius: 6px; background: #ff9a3a; border: none; }
      /* toggle switch: brass hex nut with a chrome lever that is wide at the tip, plus a lamp that is always visible */
      ${S} .sw:has(> input) { width: 64px; height: 46px; margin-left: 6px; flex: none; position: relative; }
      ${S} .sw:has(> input) i { position: absolute; left: 14px; bottom: 0; width: 34px; height: 30px; border: none; border-radius: 0; background: radial-gradient(circle at 40% 35%, #f6e2a2, #a98530 70%, #5c4210); clip-path: polygon(25% 0, 75% 0, 100% 50%, 75% 100%, 25% 100%, 0 50%); box-shadow: none; }
      ${S} .sw:has(> input) i::before { content: ""; display: block; position: absolute; inset: 8px; border-radius: 50%; background: radial-gradient(circle at 40% 35%, #3a2a10, #120a04); width: auto; height: auto; top: 8px; left: 8px; }
      ${S} .sw:has(> input) i::after { content: ""; display: block; position: absolute; left: 11px; bottom: 14px; top: auto; width: 12px; height: 32px; background: linear-gradient(90deg, #666, #fafafa 50%, #666); clip-path: polygon(0 0, 100% 0, 72% 100%, 28% 100%); transform-origin: 50% 100%; transform: rotate(-30deg); transition: transform .18s ease; border-radius: 0; box-shadow: none; }
      ${S} .sw:has(> input) input:checked + i::after { transform: rotate(30deg); left: 11px; }
      ${S} .sw:has(> input)::after { content: ""; position: absolute; right: 0; top: 4px; width: 9px; height: 9px; border-radius: 50%; background: #5a0e06; box-shadow: 0 0 4px 1px rgba(150,20,10,.45); transition: background .2s, box-shadow .2s; pointer-events: none; }
      ${S} .sw:has(> input:checked)::after { background: #ff9a3a; box-shadow: 0 0 10px 3px #ff7a1a; }
      ${S} .hmenu { background: #24150c; border: 2px solid #8a6a2a; } ${S} select, ${S} .profchip { background-color: #120a08; border: 1px solid #8a6a2a; color: #f0d9a8; }
      ${S} .holdoff.holding { background: #120a08 !important; }
      /* the pager clips its content with the tile radius: with big radii it cut the bottom corners of the last tile row */
      ${S} .pager { border-radius: 0; } ${S} .pager .pane { padding: 2px 2px 10px; }
      ${S} .key.kk { overflow: hidden; padding-left: 3px; padding-right: 3px; letter-spacing: 0; }
      @media (prefers-reduced-motion: reduce) { ${S} .pwknob::after { animation: none !important; transition: none !important; } ${S} * { transition: none !important; } }
      /* ---------- Nixie: app keys of the Fire TV in graphite with a dim amber legend, no brand colours ---------- */
      ${S} .key.svc, ${S} .appcell.svc { background: linear-gradient(180deg, #2c2520, #1b1612) !important; color: #c8964a !important; border: 1px solid #5a4630 !important; box-shadow: inset 0 1px 0 rgba(255,220,160,.15), 0 2px 4px rgba(0,0,0,.5) !important; }
      ${S} .key.svc ha-icon, ${S} .key.svc b, ${S} .key.svc small, ${S} .key.svc span { color: #c8964a !important; filter: none; }
      ${S} .appcell.svc.on { border-color: #ff9a3a !important; box-shadow: inset 0 0 0 1px #ff9a3a, 0 0 10px rgba(255,154,58,.45) !important; }
      ${S} .appcell.svc.on ha-icon, ${S} .appcell.svc.on b, ${S} .appcell.svc.on small { color: #ffb84a !important; filter: drop-shadow(0 0 4px #ff9a3a); }
      /* ---------- Fire TV badge (0.22): no plate, no frame, just the symbol in the skin's colour with a glow, laid over the original ---------- */
      ${S} .fdot { background: transparent !important; box-shadow: none !important; outline: none !important; border: 0 !important; clip-path: none !important; border-radius: 50% !important; width: 16px; height: 16px; }
      ${S} .fdot ha-icon { --mdc-icon-size: 14px; width: 14px; height: 14px; filter: drop-shadow(0 0 1.5px rgba(0,0,0,.95)) drop-shadow(0 0 3px var(--fdc)); }
      ${S} .fdot.f-unknown { opacity: .8; }
      ${S} .fdot.f-unknown ha-icon { filter: drop-shadow(0 0 1.5px rgba(0,0,0,.9)); }
      ${S} :is(.infoitem, .sbtn) .sample .fdot { background: #14110d !important; width: 20px; height: 20px; }
      ${S} .fdot { --fdc: #ff9a3a; color: #ffd27a !important; }
      ${S} .fdot ha-icon { color: inherit !important; }
      ${S} .hubtabs button.sel .fdot { color: #2a170a !important; --fdc: #ffe29a; }
      /* ---------- Header symbols (0.22): round, no plate and no frame around profile, help, gear and room tools; transport keys without outline ---------- */
      ${S} :is(.ib, .profchip) { border: 0 !important; background: transparent !important; box-shadow: none !important; clip-path: none !important; border-radius: 50% !important; }
      ${S} .ib.sel, ${S} .ib.hl { background: color-mix(in srgb, var(--hr-accent) 26%, transparent) !important; box-shadow: 0 0 8px color-mix(in srgb, var(--hr-accent) 60%, transparent) !important; }
      /* 0.40: power row without a heading (the symbol says it): switch and Toggle side by side, same height */
      ${S} .rpow .pwlab { display: none !important; }
      ${S} .rpow .pwrow { display: flex; flex-wrap: nowrap; align-items: center; justify-content: flex-start; gap: 14px; padding: 2px 0; }
      ${S} .rpow .pwrow > .pwknob, ${S} .rpow .pwrow > span.pwio { flex: 0 0 auto; grid-column: auto; justify-self: auto; }
      ${S} .rpow .pwrow .key.pwtg { flex: 0 0 auto; width: auto; min-width: 120px; min-height: 46px; height: 46px; flex-direction: row; gap: 8px; padding: 0 16px; margin: 0; }
      ${S} .block.rpow { padding-top: 0; padding-bottom: 0; min-height: 0; }
      /* ---------- time block and security card (0.43): glowing digits, graphite keys with a chrome rim ---------- */
      ${S} :is(.ztl b, .offin) { color: #ff9a3a !important; font-family: Georgia, serif; text-shadow: 0 0 8px #ff7a1a, 0 0 16px rgba(255,110,20,.7); } ${S} .ztl span { color: #c98a4a !important; }
      ${S} :is(.zt, .tnote) .pbtn, ${S}.sec .esec .pbtn, ${S} .m3 button, ${S}.sec .fchip span { border: 1px solid #9a9a9a !important; border-radius: 7px !important; background: linear-gradient(180deg, #2c2c2e, #161617) !important; color: #d8ccb0 !important; box-shadow: inset 0 1px 0 rgba(255,255,255,.12), 0 3px 0 #050505 !important; }
      ${S} :is(.zt, .tnote) .pbtn *, ${S}.sec .esec .pbtn *, ${S} .m3 button * { color: #d8ccb0 !important; }
      ${S} .m3 button.sel, ${S}.sec .fchip input:checked + span { border-color: #e8a860 !important; background: radial-gradient(ellipse at 50% 60%, rgba(255,120,20,.35), transparent 75%), linear-gradient(180deg, #161617, #1f1f20) !important; color: #ff9a3a !important; text-shadow: 0 0 8px #ff7a1a !important; transform: translateY(2px); box-shadow: 0 0 10px rgba(255,122,26,.45) !important; }
      ${S} .m3 button.sel * { color: #ff9a3a !important; text-shadow: 0 0 8px #ff7a1a; }
      ${S} .tile.off.trn.one > .offin { flex: 0 0 auto; margin-inline: 0; }
`;

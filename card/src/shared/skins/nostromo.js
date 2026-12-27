// Skin "nostromo": amber monochrome ship computer.
// Loaded only while the skin is shown (style-layers.js); the colours are in ../skins.js. Every selector starts with S.

const S = 'ha-card[data-skin="nostromo"]';

export const css = `
      ${S} .stchip { --st-bg: #0d1210; --st-fg: #c4d2c9; --st-bd: #5d6b63; border-radius: 3px; }
      ${S} .stchip.st-ok { --st-bg: #04220d; --st-fg: #6dffa0; --st-bd: #25b552; } ${S} .stchip.st-warn { --st-bg: #241800; --st-fg: #ffc857; --st-bd: #b07d0a; } ${S} .stchip.st-err { --st-bg: #2c0907; --st-fg: #ff9588; --st-bd: #c33f31; }
      /* everything green: On/Off keys, the off button, Fire TV app keys and badges in Pip-Boy style (no brand colours) */
      /* wide letters: On / Off / Toggle stay on one line on narrow cards */
      @container (max-width: 380px) { ${S} .power .cells > .cell { padding: 0 3px; gap: 4px; } ${S} .power .cells > .cell ha-icon { --mdc-icon-size: 16px; } }
      ${S} input[type="text"], ${S} input[type="search"], ${S} input[type="number"], ${S} input[type="password"], ${S} textarea { background: #0d0700; color: #ffb000; border: 1px solid #7a5200; border-radius: 0; font-family: inherit; } ${S} select option { background: #120a00; color: #ffb000; }
      ${S} .editbox, ${S} .egrp, ${S} .erow { color: #ffb000; }
      ${S} .etabs button.sel { background: #ffb000; color: #1a0f00; }
      ${S} .tile .lockic { color: #ffb000 !important; filter: drop-shadow(0 0 3px rgba(255,176,0,.6)); } ${S} .tile.locked { border-style: dashed; color: #a06a00; }
      /* angular skins: chips have the corners of their keys, not pills */
      ${S}.sec :is(.fchip, .fchip span, .favkind button, .pbtn) { border-radius: 0 !important; }
      ${S} { --hint-bg: #120a00; --hint-fg: #ffb000; --hint-bd: 1px solid #ffb000; --hint-r: 0; }
      ${S} .fdot { border-radius: 0; background: #120a00; color: #ffb000; box-shadow: 0 0 0 1px #ffb000; } ${S} .ib.gear .gbadge { border-radius: 0; background: #ffb000; color: #1a0f00; }
      /* Fire TV not reachable: a clearly readable dashed badge instead of a dim black square */
      ${S} .fdot.f-unknown { opacity: 1; box-shadow: none; outline: 1px dashed currentColor; outline-offset: -1px; }
      ${S} .fdot.f-unknown { color: #e0a800; }
      ${S} .fdot.f-unknown ha-icon { color: currentColor !important; filter: none; }
      ${S} .lockmark.on { color: #ffb000; filter: drop-shadow(0 0 3px #ff8a00); } ${S} .lockmark.free { color: #c9a23c; }
      /* ---------- Nostromo: amber ship computer, no screen flicker (cursor, typing, afterglow instead) ---------- */
      ${S} { font-family: "Courier New", ui-monospace, monospace; letter-spacing: .03em; border: 3px solid #5a3a00; border-radius: 6px; background-image: radial-gradient(ellipse at center, rgba(255,176,0,.06), transparent 75%); position: relative; overflow: hidden; overflow: clip; --hr-fire: #ffb000; --hr-danger: #ffb000; }
      ${S}::after { content: ""; position: absolute; left: 0; right: 0; top: -20%; height: 24px; pointer-events: none; z-index: 6; background: linear-gradient(180deg, transparent, rgba(255,176,0,.035), transparent); animation: nxrefresh 9s linear infinite; }
      ${S} * { text-shadow: 0 0 5px rgba(255,176,0,.45); }
      ${S} ha-icon { color: #ffb000 !important; filter: drop-shadow(0 0 3px rgba(255,176,0,.6)); }
      ${S} .tile, ${S} .key, ${S} .rocker, ${S} button, ${S} .hlink.hsel { border: 1px solid #7a5200; border-radius: 0; background-image: none; color: #ffb000; }
      ${S} .key { background: linear-gradient(#2a1b00, #120a00); box-shadow: 0 2px 0 #3a2600, 0 3px 4px #000; transition: transform .1s, box-shadow .1s; }
      ${S} .key.sel:not(.mute), ${S} .key.on:not(.mute), ${S} .key.muted, ${S} .ic-row.on, ${S} .appcell.svc.on, ${S} .key.lit, ${S} .key:active { background: #0d0700 !important; border-color: #ffb000; color: #ffc840; transform: translateY(2px); box-shadow: inset 0 2px 6px #000, 0 0 8px rgba(255,176,0,.5); }
      ${S} .appcell.svc { --c: #120a00 !important; --fg: #ffb000 !important; border: 1px solid #7a5200; }
      ${S} .grid { grid-template-columns: 1fr !important; gap: 4px !important; } ${S} .grid > * { grid-column: auto !important; }   /* one column: a span would open new ones */
      ${S} .grid > .tile:not(.off) > span { text-align: left; }
      ${S} .tile:not(.dev) { display: flex; flex-direction: row; justify-content: flex-start; align-items: center; gap: 10px; padding: 8px 12px; min-height: 40px; text-align: left; }
      ${S} .tile:not(.dev):not(.off)::before { content: ">"; color: #a06a00; }
      ${S} .tile.on, ${S} .tile.going { background: #ffb000; color: #1a0f00; box-shadow: 0 0 12px rgba(255,176,0,.45); text-shadow: none; }
      ${S} .tile.on *, ${S} .tile.going * { color: #1a0f00 !important; text-shadow: none; } ${S} .tile.on::before { content: "\\25B6"; color: #1a0f00; }
      ${S} .tile.on span::after { content: "\\2588"; margin-left: 4px; animation: nxcur 1.1s steps(1) infinite; }
      ${S} .tile.going { outline: none; --pr-t: none; --pr-f: brightness(.6); }   /* starting: a screen has no depth, the line dims and brightens slowly */
      ${S} .tile.going span { display: inline-block; overflow: hidden; white-space: nowrap; animation: nxtype .25s steps(14) 1; }
      ${S} .tile.dev.sel { background: #ffb000; color: #1a0f00; } ${S} .tile.dev.sel * { color: #1a0f00 !important; text-shadow: none; }
      ${S} .tile.dev.inuse { box-shadow: inset 0 0 14px rgba(255,176,0,.45); animation: nxglow 4s ease-in-out infinite; }
      ${S} .tile.off.holdoff { justify-content: center; position: relative; overflow: hidden; }
      ${S} .tile.off.holdoff::before { content: ""; position: absolute; left: 0; top: 0; bottom: 0; width: calc(var(--p, 0) * 1%); background: repeating-linear-gradient(90deg, rgba(255,176,0,.75) 0 7px, transparent 7px 10px); }
      ${S} .holdoff .hring { display: none; } ${S} .holdoff.fired { background: #ffb000 !important; } ${S} .holdoff.fired * { color: #1a0f00 !important; }
      ${S} .volslider.h { -webkit-appearance: none; appearance: none; height: 24px; border: 1px solid #ffb000; border-radius: 0; background: repeating-linear-gradient(90deg, #ffb000 0 6px, transparent 6px 9px); }
      ${S} .volslider.h::-webkit-slider-runnable-track { height: 24px; background: transparent; } ${S} .volslider.h::-moz-range-track { height: 24px; background: transparent; }
      ${S} .volslider.h::-webkit-slider-thumb { -webkit-appearance: none; width: 6px; height: 24px; border-radius: 0; background: #ffe08a; box-shadow: 0 0 8px #ffb000; border: none; }
      ${S} .volslider.h::-moz-range-thumb { width: 6px; height: 24px; border-radius: 0; background: #ffe08a; border: none; }
      ${S} .sw:has(> input) i { border-radius: 0; background: #0d0700; border: 1px solid #7a5200; box-shadow: none; } ${S} .sw:has(> input) i::after { border-radius: 0; background: #7a5200; box-shadow: none; }
      ${S} .sw:has(> input) input:checked + i { border-color: #ffb000; } ${S} .sw:has(> input) input:checked + i::after { background: #ffb000; box-shadow: 0 0 8px #ffb000; }
      ${S} .hmenu { background: #120a00; border: 1px solid #ffb000; border-radius: 0; } ${S} select, ${S} .profchip { background-color: #120a00; border: 1px solid #7a5200; border-radius: 0; color: #ffb000; }
      ${S} .hubtabs button.sel { background: #ffb000; color: #1a0f00; text-shadow: none; }
      ${S} .hubtabs button.sel .ico { background: #1a0f00; box-shadow: 0 0 0 1px #1a0f00; }
      /* amber fills always carry dark ink, icons included (the generic amber icon rule would make them invisible) */
      ${S} .favkind button.sel, ${S} .favkind button.sel *, ${S} .editdone, ${S} .editdone *, ${S} .hint-row button, ${S} .hint-row button *, ${S} .helpall, ${S} .helpall *, ${S} .pbtn.pri, ${S} .pbtn.pri * { color: #1a0f00 !important; text-shadow: none; filter: none; }
      ${S} :is(.fchip input:checked + span, .pchip.sel, .mini.txt.sel, .etabs button.sel, .vseg button.sel) ha-icon { color: #1a0f00 !important; filter: none; }
      ${S} .editdone, ${S} .hint-row button, ${S} .helpall, ${S} .pbtn.pri { background: #ffb000; border-color: #ffb000; }
      @keyframes nxcur { 0%, 55% { opacity: 1; } 56%, 100% { opacity: 0; } }
      @keyframes nxtype { from { max-width: 0; } to { max-width: 30ch; } }
      @keyframes nxglow { 0%, 100% { box-shadow: inset 0 0 8px rgba(255,176,0,.3); } 50% { box-shadow: inset 0 0 18px rgba(255,176,0,.6); } }
      @keyframes nxrefresh { from { top: -20%; } to { top: 120%; } }
      @media (prefers-reduced-motion: reduce) { ${S}, ${S}::after, ${S} * { animation: none !important; transition: none !important; } }
      /* ---------- Fire TV badge (0.22): no plate, no frame, just the symbol in the skin's colour with a glow, laid over the original ---------- */
      ${S} .fdot { background: transparent !important; box-shadow: none !important; outline: none !important; border: 0 !important; clip-path: none !important; border-radius: 50% !important; width: 16px; height: 16px; }
      ${S} .fdot ha-icon { --mdc-icon-size: 14px; width: 14px; height: 14px; filter: drop-shadow(0 0 1.5px rgba(0,0,0,.95)) drop-shadow(0 0 3px var(--fdc)); }
      ${S} .fdot.f-unknown { opacity: .8; }
      ${S} .fdot.f-unknown ha-icon { filter: drop-shadow(0 0 1.5px rgba(0,0,0,.9)); }
      ${S} :is(.infoitem, .sbtn) .sample .fdot { background: #14110d !important; width: 20px; height: 20px; }
      ${S} .fdot { --fdc: #ffb000; color: #ffb000 !important; }
      ${S} .fdot ha-icon { color: inherit !important; }
      /* ---------- Header symbols (0.22): round, no plate and no frame around profile, help, gear and room tools; transport keys without outline ---------- */
      ${S} :is(.ib, .profchip) { border: 0 !important; background: transparent !important; box-shadow: none !important; clip-path: none !important; border-radius: 50% !important; }
      ${S} .ib.sel, ${S} .ib.hl { background: color-mix(in srgb, var(--hr-accent) 26%, transparent) !important; box-shadow: 0 0 8px color-mix(in srgb, var(--hr-accent) 60%, transparent) !important; }
      ${S} .transport .key { border-color: transparent !important; box-shadow: none !important; }
      /* red, green, yellow and blue keys stay recognisable in every skin: full colour in clay, restrained in the single-colour skins */
      ${S} .key.color.red { --cc: #d9453a; } ${S} .key.color.green { --cc: #3f9e4d; } ${S} .key.color.yellow { --cc: #e8bf2c; } ${S} .key.color.blue { --cc: #3579cf; }
      ${S} .key.color:not(.ghost):not(:disabled):not(.locked) { background: color-mix(in srgb, var(--cc) 58%, var(--ck)); border-color: color-mix(in srgb, var(--cc) 75%, var(--ck)); }
      ${S} { --ck: #2a1b00; }
      ${S} .tile.off.trn.one > .offin { flex: 0 0 auto; margin-inline: 0; }
      /* ---------- security card (0.43): square boxes with a thin line ---------- */
      ${S}.sec :is(.esec, .secstate) { border-radius: 0; border: 1px solid color-mix(in srgb, var(--hr-accent) 38%, transparent); }
      ${S}.sec .fchip input:not(:checked) + span { box-shadow: inset 0 0 0 1px #7a5200; }
`;

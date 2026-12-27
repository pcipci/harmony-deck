// Skin "terminal": green phosphor screen with scanlines, snow, a rolling bar and block graphics.
// Loaded only while the skin is shown (style-layers.js); the colours are in ../skins.js. Every selector starts with S.

const S = 'ha-card[data-skin="terminal"]';

export const css = `
      ${S} .stchip { --st-bg: #0d1210; --st-fg: #c4d2c9; --st-bd: #5d6b63; border-radius: 3px; }
      ${S} .stchip.st-ok { --st-bg: #04220d; --st-fg: #6dffa0; --st-bd: #25b552; } ${S} .stchip.st-warn { --st-bg: #241800; --st-fg: #ffc857; --st-bd: #b07d0a; } ${S} .stchip.st-err { --st-bg: #2c0907; --st-fg: #ff9588; --st-bd: #c33f31; }
      ${S} .skin-glare, ${S} .skin-tear { display: none; }
      /* Terminal: phosphor glass with scanlines, snow, a rolling bar, now and then a flicker */
      ${S} { position: relative; overflow: hidden; overflow: clip; font-family: "Courier New", ui-monospace, monospace; border-radius: 44px / 36px; border: 12px solid #101510;
        background-image: repeating-linear-gradient(0deg, rgba(0,0,0,.30) 0 1px, transparent 1px 3px), radial-gradient(ellipse at center, rgba(61,255,107,.10), transparent 70%);
        box-shadow: inset 0 0 70px 14px rgba(0,0,0,.6), inset 0 0 0 2px #1fa63f, 0 0 0 3px #2a3a2a; animation: skflick 6s infinite steps(1); }
      ${S}::before { content: ""; position: absolute; left: 0; right: 0; top: 0; height: 90px; pointer-events: none; z-index: 5;
        background: linear-gradient(180deg, transparent, rgba(61,255,107,.10), transparent); animation: skroll 7s linear infinite; }
      ${S}::after { content: ""; position: absolute; inset: 0; pointer-events: none; z-index: 6; opacity: .14; mix-blend-mode: screen; animation: sksnow .6s infinite steps(3);
        background-image: url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='160' height='160'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='.9' numOctaves='2' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 .2  0 0 0 1 0  0 0 0 0 .3  0 0 0 .9 0'/></filter><rect width='160' height='160' filter='url(%23n)'/></svg>"); }
      ${S} .skin-glare { display: block; position: absolute; inset: 0; z-index: 8; pointer-events: none; border-radius: inherit;
        background: radial-gradient(ellipse 60% 35% at 28% 6%, rgba(190,255,200,.18), transparent 70%), radial-gradient(ellipse at center, transparent 52%, rgba(0,0,0,.5) 100%), linear-gradient(115deg, rgba(255,255,255,.06), transparent 28%); }
      ${S} .skin-tear { display: block; position: absolute; left: 0; right: 0; top: 46%; height: 14px; z-index: 7; pointer-events: none; background: rgba(61,255,107,.06);
        box-shadow: -5px 0 0 rgba(255,60,60,.22), 5px 0 0 rgba(60,120,255,.22); animation: sktear 9s infinite steps(1); }
      ${S} { --hr-fire: #3dff6b; --hr-danger: #3dff6b; }
      ${S} * { text-shadow: -1px 0 rgba(255,60,60,.4), 1px 0 rgba(60,140,255,.4), 0 0 6px rgba(61,255,107,.5); letter-spacing: .02em; }
      ${S} ha-icon { filter: drop-shadow(0 0 4px rgba(61,255,107,.7)); }
      ${S} .key, ${S} .tile, ${S} .rocker, ${S} button, ${S} .hlink.hsel { border: 1px solid #1fa63f; background-image: none;
        box-shadow: 0 0 8px rgba(61,255,107,.25), inset 0 0 8px rgba(61,255,107,.10); }
      ${S} .key { border-radius: 0; }
      ${S} .key.color { box-shadow: 0 0 10px currentColor; }
      /* the cross: framed fields with cut corners, a square OK */
      ${S} .dpad { background: none; border: none; box-shadow: none; }
      ${S} .dpad .key { clip-path: polygon(0 0, calc(100% - 10px) 0, 100% 10px, 100% 100%, 10px 100%, 0 calc(100% - 10px)); }
      ${S} .dpad .key.ok, ${S} .dpad [data-cmd*="Ok"] { clip-path: none; border: 2px solid #3dff6b; box-shadow: 0 0 16px rgba(61,255,107,.6); }
      /* activities as list lines, the running one inverted */
      ${S} .grid { grid-template-columns: 1fr !important; gap: 4px !important; } ${S} .grid > * { grid-column: auto !important; }   /* one column: a span would open new ones */
      ${S} .grid > .tile:not(.off) > span { text-align: left; }
      ${S} .tile:not(.dev) { display: flex; flex-direction: row; justify-content: flex-start; align-items: center; gap: 10px; text-align: left; padding: 8px 12px; min-height: 44px; }
      ${S} .tile:not(.dev)::before { content: ">"; color: #1fa63f; margin-right: 2px; }
      ${S} .tile.on, ${S} .tile.dev.sel, ${S} .actbtn.acton, ${S} .key.sel, ${S} .mini.sel { background: #3dff6b; color: #021a05; text-shadow: none; box-shadow: 0 0 14px rgba(61,255,107,.55); outline: none; }
      ${S} .tile.going { outline: none; border-color: #3dff6b; background: #0b4a1b; --pr-t: none; --pr-f: brightness(1.7); }   /* starting: a screen has no depth, the line brightens slowly */
      ${S} .tile.on:not(.dev)::before { content: "\\25B6"; color: #021a05; }
      ${S} .tile.on ha-icon, ${S} .tile.on span, ${S} .tile.on small, ${S} .tile.dev.sel ha-icon, ${S} .tile.dev.sel span, ${S} .tile.dev.sel small, ${S} .actbtn.acton *, ${S} .key.sel *, ${S} .mini.sel * { color: #021a05 !important; filter: none; text-shadow: none; }
      /* switches: a lit slider on black: left = off (dim), right = on (glowing green) */
      ${S} .sw:has(> input) i { border-radius: 0; background: #010a02; border: 1px solid #1fa63f; box-shadow: inset 0 0 6px rgba(0,0,0,.9); }
      ${S} .sw:has(> input) i::after { border-radius: 0; width: 20px; height: 20px; top: 3px; background: #14602a; box-shadow: none; }
      ${S} .sw:has(> input) input:checked + i { background: #010a02; border-color: #3dff6b; box-shadow: 0 0 10px rgba(61,255,107,.55), inset 0 0 8px rgba(61,255,107,.25); }
      ${S} .sw:has(> input) input:checked + i::after { transform: translateX(20px); background: #3dff6b; box-shadow: 0 0 10px 2px #3dff6b; }
      /* status line: the small buttons (pause, power) carry no frame */
      ${S} .status button, ${S} .chip button, ${S} .chips button { border: none; box-shadow: none; background: transparent; }
      /* the tools next to the room tabs: no frame, active = brighter glow */
      ${S} .bbtns .ib, ${S} .bbtns .profchip { border: none; box-shadow: none; background: transparent; color: #3dff6b; }
      ${S} .bbtns .ib.sel ha-icon { filter: drop-shadow(0 0 6px #3dff6b) drop-shadow(0 0 12px #3dff6b) brightness(1.35); }
      ${S} .ib.gear[class*="sev-"] { background: #3dff6b !important; box-shadow: 0 0 12px rgba(61,255,107,.7) !important; } ${S} .ib.gear[class*="sev-"] ha-icon { color: #021a05 !important; filter: none; } ${S} .gbadge { background: #021a05 !important; color: #3dff6b !important; border: 1px solid #3dff6b; border-radius: 0 !important; }
      ${S} .hmenu { background: #021a05; border: 1px solid #3dff6b; border-radius: 0; box-shadow: 0 0 14px rgba(61,255,107,.4); } ${S} .hint-row > ha-icon, ${S} .mentry ha-icon { color: #3dff6b !important; } ${S} .hint-row button { background: #3dff6b; color: #021a05; border-radius: 0; } ${S} .mentry { border-radius: 0; border: 1px solid #1fa63f; background: #021a05; color: #3dff6b; }
      /* everything green: On/Off keys, the off button, Fire TV app keys and badges in Pip-Boy style (no brand colours) */
      /* wide letters: On / Off / Toggle stay on one line on narrow cards */
      @container (max-width: 380px) { ${S} .power .cells > .cell { padding: 0 3px; gap: 4px; } ${S} .power .cells > .cell ha-icon { --mdc-icon-size: 16px; } }
      ${S} .key.pon ha-icon, ${S} .key.poff ha-icon, ${S} .ib.offb, ${S} .ib.offb ha-icon { color: #3dff6b !important; }
      ${S} .appcell.svc { --c: #021a05 !important; --fg: #3dff6b !important; border: 1px solid #1fa63f; }
      ${S} .appcell.svc.on { --c: #3dff6b !important; --fg: #021a05 !important; } ${S} .appcell.svc.on * { text-shadow: none; }
      ${S} .appbadge { --c: transparent !important; --fg: #3dff6b !important; box-shadow: inset 0 0 0 1px #3dff6b; }
      ${S} .key.muted { background: #3dff6b !important; color: #021a05; box-shadow: 0 0 14px rgba(61,255,107,.55); } ${S} .key.muted ha-icon { color: #021a05 !important; filter: none; }
      /* the Activities / Devices switch: the block jumps over */
      /* volume slider: a bar of green blocks (like a loading bar) */
      ${S} .volslider.h { -webkit-appearance: none; appearance: none; height: 28px; min-height: 28px; border: 1px solid #3dff6b; background: repeating-linear-gradient(90deg, #3dff6b 0 8px, transparent 8px 11px) 3px 3px / calc((100% - 6px) * var(--v, 0) / 100) calc(100% - 6px) no-repeat, #021a05; box-shadow: 0 0 8px rgba(61,255,107,.4); }
      ${S} .volslider.h::-webkit-slider-runnable-track { height: 28px; background: transparent; } ${S} .volslider.h::-moz-range-track { height: 28px; background: transparent; }
      ${S} .volslider.h::-webkit-slider-thumb { -webkit-appearance: none; width: 6px; height: 28px; border-radius: 0; background: #b8ffc9; border: none; box-shadow: 0 0 8px #3dff6b; }
      ${S} .volslider.h::-moz-range-thumb { width: 6px; height: 28px; border-radius: 0; background: #b8ffc9; border: none; }
      ${S} .volslider.v { -webkit-appearance: none; appearance: none; width: 30px; border: 1px solid #3dff6b; box-shadow: 0 0 8px rgba(61,255,107,.35); background: repeating-linear-gradient(0deg, #3dff6b 0 8px, transparent 8px 11px) 3px calc(100% - 3px) / calc(100% - 6px) calc((100% - 6px) * var(--v, 0) / 100) no-repeat, repeating-linear-gradient(0deg, rgba(61,255,107,.16) 0 8px, transparent 8px 11px) 3px calc(100% - 3px) / calc(100% - 6px) calc(100% - 6px) no-repeat, #021a05 !important; }
      ${S} .volslider.v::-webkit-slider-runnable-track { width: 100%; background: transparent; } ${S} .volslider.v::-moz-range-track { background: transparent; }
      ${S} .volslider.v::-webkit-slider-thumb { -webkit-appearance: none; width: 30px; height: 10px; border-radius: 0; background: transparent; border: none; box-shadow: none; }
      ${S} .volslider.v::-moz-range-thumb { width: 30px; height: 10px; border-radius: 0; background: transparent; border: none; box-shadow: none; }
      /* hold to switch off: green like everything else; blocks fill the whole tile left to right, then the picture shrinks to a line */
      ${S} .holdoff ha-icon, ${S} .tile.off ha-icon { color: #3dff6b !important; }
      ${S} .tile.off.holdoff { justify-content: center; gap: 12px; position: relative; overflow: hidden; }
      ${S} .tile.off.holdoff::before { content: "" !important; margin: 0 !important; }
      ${S} .holdoff .hring { display: none; }
      ${S} .holdoff.holding { background: #021a05 !important; }
      ${S} .tile.holdoff.holding, ${S} .ib.holdoff.holding { background: color-mix(in srgb, #3dff6b calc(var(--p, 0) * 1%), #021a05) !important; box-shadow: 0 0 calc(var(--p, 0) * .2px) rgba(61,255,107,.7), inset 0 0 8px rgba(61,255,107,.2); }
      ${S} .holding::after { display: none !important; }
      ${S} .tile.locked.holding, ${S} .actbtn.holding { animation: skfill .7s linear forwards; } ${S} .tile.locked.holding *, ${S} .actbtn.holding * { animation: skfilltx .7s linear forwards; text-shadow: none; }
      @keyframes skfill { from { background: #021a05; } to { background: #3dff6b; box-shadow: 0 0 16px rgba(61,255,107,.7); } } @keyframes skfilltx { from { color: #3dff6b; } to { color: #021a05; } }
      ${S} .holdoff.holding ha-icon, ${S} .holdoff.holding span { color: color-mix(in srgb, #021a05 calc(var(--p, 0) * 1%), #3dff6b) !important; text-shadow: none; filter: none; }
      /* devices that take part in the running activity: faint phosphor flicker instead of a dot */
      ${S} .tile.dev.inuse::after { display: none; }
      ${S} .tile.dev.inuse { animation: skphos 3.4s infinite steps(1); }
      @keyframes skphos { 0%, 100% { filter: none; opacity: 1; } 8% { opacity: .72; } 9% { opacity: 1; } 41% { filter: brightness(1.35); } 42% { filter: none; } 63% { opacity: .82; } 65% { opacity: 1; } 88% { filter: brightness(1.2); } 89% { filter: none; } }
      /* lists in the screen's look */
      ${S} select, ${S} .profchip { font-family: inherit; color: #3dff6b; background-color: #021a05; border: 1px solid #1fa63f; border-radius: 0; box-shadow: 0 0 8px rgba(61,255,107,.25); } ${S} select option { background: #021a05; color: #3dff6b; font-family: inherit; }
      ${S} .holdoff.fired { background: #3dff6b !important; color: #021a05; transform: scaleY(.14); transition: transform .35s ease-in; box-shadow: 0 0 22px 6px rgba(184,255,201,.8); }
      ${S} .holdoff.fired ha-icon, ${S} .holdoff.fired span { opacity: 0; }
      @keyframes skroll { from { transform: translateY(-120px); } to { transform: translateY(1400px); } }
      @keyframes sksnow { 0% { background-position: 0 0; } 33% { background-position: -40px 25px; } 66% { background-position: 30px -50px; } 100% { background-position: 0 0; } }
      @keyframes skflick { 0%, 92%, 100% { filter: none; transform: none; } 93% { filter: brightness(1.25); transform: translateX(2px); } 94% { filter: brightness(.8); transform: translateX(-3px) skewX(1deg); } 95% { filter: none; transform: none; } }
      @keyframes sktear { 0%, 70%, 100% { opacity: 0; } 71% { opacity: 1; top: 30%; } 73% { opacity: 1; top: 62%; } 75% { opacity: 0; } }
      /* 0.16.1: calmer flicker (slow and smooth), thin sunken rims, pressed state keys, hold-to-switch effects */
      ${S} .tile.dev.inuse { animation: skphos2 5s ease-in-out infinite; }
      @keyframes skphos2 { 0%, 100% { box-shadow: inset 0 0 20px 3px rgba(61,255,107,.42); } 50% { box-shadow: inset 0 0 6px 0 rgba(61,255,107,.1); } }
      /* hold to start an activity: Terminal fills with a lighter green, tube radio heats up to white-hot */
      ${S} .tile.holdsw.holding { animation: skfillw .7s linear forwards; } ${S} .tile.holdsw.holding * { animation: skfillwtx .7s linear forwards; text-shadow: none; }
      @keyframes skfillw { from { background: #021a05; } to { background: #c8ffd8; box-shadow: 0 0 18px rgba(200,255,216,.8); } } @keyframes skfillwtx { from { color: #3dff6b; } to { color: #021a05; } }
      /* Terminal: state keys are green blocks too */
      ${S} .key.on, ${S} .ic-row.on, ${S} .appcell.svc.on { background: #3dff6b !important; color: #021a05; box-shadow: 0 0 14px rgba(61,255,107,.55); } ${S} .key.on *, ${S} .ic-row.on *, ${S} .appcell.svc.on * { color: #021a05 !important; text-shadow: none; filter: none; }
      @media (prefers-reduced-motion: reduce) { ${S}, ${S}::before, ${S}::after, ${S} .skin-tear, ${S} .tile.dev.inuse { animation: none !important; transition: none !important; } }
      /* lock marks in the skin's own colour (never the default blue); Nixie: a locked tube stays dark and carries a brass lock */
      ${S} .tile .lockic { color: #3dff6b !important; filter: drop-shadow(0 0 3px rgba(61,255,107,.6)); } ${S} .tile.locked { color: #1fa63f; border-style: dashed; }
      /* angular skins: chips have the corners of their keys, not pills */
      ${S}.sec :is(.fchip, .fchip span, .favkind button, .pbtn) { border-radius: 0 !important; }
      ${S} { --hint-bg: #021a05; --hint-fg: #3dff6b; --hint-bd: 1px solid #3dff6b; --hint-r: 0; }
      ${S} .fdot { border-radius: 0; background: #021a05; color: #3dff6b; box-shadow: 0 0 0 1px #3dff6b; } ${S} .ib.gear .gbadge { border-radius: 0; background: #3dff6b; color: #021a05; text-shadow: none; }
      /* Fire TV not reachable: a clearly readable dashed badge instead of a dim black square */
      ${S} .fdot.f-unknown { opacity: 1; box-shadow: none; outline: 1px dashed currentColor; outline-offset: -1px; }
      ${S} .fdot.f-unknown { color: #3dff6b; }
      ${S} .fdot.f-unknown ha-icon { color: currentColor !important; filter: none; }
      ${S} .editdone.warn, ${S} .key.warn { color: #021a05; }
      ${S} .lockmark.on { color: #3dff6b; filter: drop-shadow(0 0 3px #3dff6b); } ${S} .lockmark.free { color: #1fa83c; }
      /* ---------- Fire TV badge (0.22): no plate, no frame, just the symbol in the skin's colour with a glow, laid over the original ---------- */
      ${S} .fdot { background: transparent !important; box-shadow: none !important; outline: none !important; border: 0 !important; clip-path: none !important; border-radius: 50% !important; width: 16px; height: 16px; }
      ${S} .fdot ha-icon { --mdc-icon-size: 14px; width: 14px; height: 14px; filter: drop-shadow(0 0 1.5px rgba(0,0,0,.95)) drop-shadow(0 0 3px var(--fdc)); }
      ${S} .fdot.f-unknown { opacity: .8; }
      ${S} .fdot.f-unknown ha-icon { filter: drop-shadow(0 0 1.5px rgba(0,0,0,.9)); }
      ${S} :is(.infoitem, .sbtn) .sample .fdot { background: #14110d !important; width: 20px; height: 20px; }
      ${S} .fdot { --fdc: #3dff6b; color: #3dff6b !important; }
      ${S} .fdot ha-icon { color: inherit !important; }
      ${S} .hubtabs button.sel .fdot { color: #03200a !important; --fdc: #b8ffc8; }
      /* ---------- Header symbols (0.22): round, no plate and no frame around profile, help, gear and room tools; transport keys without outline ---------- */
      ${S} :is(.ib, .profchip) { border: 0 !important; background: transparent !important; box-shadow: none !important; clip-path: none !important; border-radius: 50% !important; }
      ${S} .ib.sel, ${S} .ib.hl { background: color-mix(in srgb, var(--hr-accent) 26%, transparent) !important; box-shadow: 0 0 8px color-mix(in srgb, var(--hr-accent) 60%, transparent) !important; }
      ${S} .tile.off.trn.one > .offin { flex: 0 0 auto; margin-inline: 0; }
      /* ---------- security card (0.43): square boxes with a thin line ---------- */
      ${S}.sec :is(.esec, .secstate) { border-radius: 0; border: 1px solid color-mix(in srgb, var(--hr-accent) 38%, transparent); }
      ${S}.sec .fchip input:not(:checked) + span { box-shadow: inset 0 0 0 1px #1fa63f; }
`;

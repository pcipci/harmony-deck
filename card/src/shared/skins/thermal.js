// Skin "thermal" (Wärmebild): violet-blue night, heat colours, names in segment letters.
// Loaded only while the skin is shown (style-layers.js); the colours are in ../skins.js. Every selector starts with S.

const S = 'ha-card[data-skin="thermal"]';

// three dots in a triangle (bottom left, bottom right, top) as one background, n = how many are lit
const tri = (n) => [["8px 21px", 1], ["22px 21px", 2], ["15px 9px", 3]].map(([p, i]) => `radial-gradient(circle at ${p}, ${i <= n ? "#ff2a1a 0 3.4px, rgba(255,42,26,.45) 4px 7px" : "rgba(42,26,80,0) 0 3.4px"}, transparent 7.5px)`).join(",");

// heat spot: one soft irregular blob per area (hot core, yellow, green, teal edge); position/size vary per element via --bx/--by/--bw/--bh/--sx/--sy
const BL = "radial-gradient(ellipse var(--bw) var(--bh) at var(--bx) var(--by), #ff3a2a 0%, #ffb02a 28%, #e8e83a 50%, #38d070 72%, #1a8aa0 88%, transparent 100%), radial-gradient(ellipse calc(var(--bw) * .55) calc(var(--bh) * .6) at calc(var(--bx) + var(--sx)) calc(var(--by) + var(--sy)), #ffcf3a 0%, #58d868 60%, transparent 100%)";
const BLO = "radial-gradient(ellipse calc(var(--bw) * .85) calc(var(--bh) * .85) at var(--bx) var(--by), #ff8a2a 0%, #f0c02a 34%, #58d070 62%, #1a9aa8 86%, transparent 100%)";
const BLP = "radial-gradient(ellipse 60% 85% at 50% 55%, #ffd23a 0%, #ff7a1c 42%, #ff3a2a 70%, transparent 100%)";
const BASE = "linear-gradient(135deg, rgba(13,10,58,.92), rgba(10,7,36,.94))";
// dark rim that keeps white lettering readable on the hot colours
const INK = "0 0 1px #0a0724, 0 0 2px #0a0724, 0 0 3px #0a0724, 0 0 5px #0a0724, 0 0 7px #0a0724";
const DOTBOX = "content: ''; position: absolute; left: 0; top: -1px; width: 56px; height: 52px; background-size: 28px 26px; background-repeat: no-repeat; background-position: 14px 13px; pointer-events: none; transform: scale(.55); transform-origin: 0 0;";

export const css = `
      ${S} .stchip { --st-bg: #0d1210; --st-fg: #c4d2c9; --st-bd: #5d6b63; border-radius: 3px; }
      ${S} .stchip.st-ok { --st-bg: #04220d; --st-fg: #6dffa0; --st-bd: #25b552; } ${S} .stchip.st-warn { --st-bg: #241800; --st-fg: #ffc857; --st-bd: #b07d0a; } ${S} .stchip.st-err { --st-bg: #2c0907; --st-fg: #ff9588; --st-bd: #c33f31; }
      /* ---------- Wärmebild: violet-blue night, heat colours, segment letters ---------- */
      ${S} { font-family: "Bahnschrift", "DIN Alternate", "Arial Narrow", Arial, sans-serif; letter-spacing: .04em; position: relative; overflow: hidden; overflow: clip; border-radius: 10px 26px 10px 26px;
        background-color: #0a0724; background-image: radial-gradient(ellipse 70% 45% at 20% 22%, rgba(255,40,20,.85), rgba(255,210,20,.75) 30%, rgba(25,210,110,.6) 55%, rgba(25,90,255,.45) 78%, transparent 100%), radial-gradient(ellipse 60% 40% at 85% 62%, rgba(255,150,20,.7), rgba(40,220,120,.55) 50%, rgba(30,70,230,.45) 80%, transparent 100%), radial-gradient(ellipse 60% 30% at 30% 92%, rgba(255,60,40,.55), rgba(255,200,30,.4) 45%, transparent 100%); --hr-fire: #ff3a2a; --hr-danger: #ff3a2a; }
      ${S} .segtxt { max-width: 100%; height: auto; vertical-align: middle; filter: drop-shadow(0 0 4px currentColor); }
      ${S} .esub, ${S} .etitle, ${S} .sub, ${S} .blabel, ${S} .dname, ${S} .rooms-lab { color: #ff3a2a; text-transform: uppercase; }
      ${S} .tile, ${S} .key, ${S} .rocker, ${S} button, ${S} .hlink.hsel { background-image: none; border: 1px solid #2f8f9a; box-shadow: none; }
      ${S} .tile { background: linear-gradient(135deg, rgba(13,10,58,.82), rgba(10,7,36,.86)); color: #6fd0c0; clip-path: polygon(10px 0, 100% 0, 100% calc(100% - 10px), calc(100% - 10px) 100%, 0 100%, 0 10px); position: relative; }
      ${S} .tile ha-icon, ${S} .tile.dev ha-icon { color: #6fd0c0 !important; }
      ${S} .tile:not(.off) ha-icon { display: none; }
      ${S} .grid .acttile:has(> .actmore) { padding-top: 26px; }   /* no symbol above the name: keep it clear of the arrow */
      /* heat spot (one soft blob per area, shape and place vary from element to element) */
      ${S} .tile, ${S} .key, ${S} .mini, ${S} .appcell { --bx: 38%; --by: 56%; --bw: 46%; --bh: 64%; --sx: 22%; --sy: -14%; }
      ${S} :is(.tile, .key, .mini, .appcell):nth-child(4n+2) { --bx: 62%; --by: 46%; --bw: 44%; --bh: 70%; --sx: -18%; --sy: 16%; }
      ${S} :is(.tile, .key, .mini, .appcell):nth-child(4n+3) { --bx: 48%; --by: 62%; --bw: 52%; --bh: 60%; --sx: 20%; --sy: -10%; }
      ${S} :is(.tile, .key, .mini, .appcell):nth-child(4n) { --bx: 30%; --by: 44%; --bw: 42%; --bh: 72%; --sx: 24%; --sy: 14%; }
      ${S} .tile.dev.inuse, ${S} .tile.on, ${S} .tile.going { border-color: #4a3a90; color: #fff; background: ${BL}, ${BASE}; box-shadow: none; }
      ${S} .tile.dev.inuse *, ${S} .tile.on *, ${S} .tile.going *, ${S} .tile.dev.sel * { color: #fff !important; text-shadow: ${INK}; }
      ${S} :is(.tile.dev.inuse, .tile.on, .tile.going, .tile.dev.sel, .key.sel, .key.on) .segtxt { filter: drop-shadow(0 0 1.5px #0a0724) drop-shadow(0 0 2px #0a0724) drop-shadow(0 0 3px #0a0724); }
      ${S} .tile.dev.sel:not(.inuse) { border-color: #7a6ad0; color: #fff; background: ${BLO}, ${BASE}; box-shadow: none; }
      /* heat dots: one = belongs to the running activity, three = shown (selected); dots that are not lit stay invisible, the three fly in from outside */
      ${S} .tile.dev.inuse::after { display: none; }
      ${S} .tile.dev.inuse::before, ${S} .tile.dev.sel::before, ${S} .tile.on::before { ${DOTBOX} }
      ${S} .tile.dev.inuse::before { background-image: ${tri(1)}; } ${S} .tile.dev.sel::before, ${S} .tile.on::before { background-image: ${tri(3)}; animation: thfly .7s ease-out both; }
      /* unavailable = cold blue, locked = darker violet (like a cold object in a heat image) */
      ${S} .tile.locked, ${S} .key.locked, ${S} .appcell.locked { opacity: 1; filter: none; background: radial-gradient(ellipse 80% 120% at 50% 60%, #1a1060 0%, #0a0630 75%) !important; border-color: #2a1a70; color: #5a3fb0 !important; box-shadow: none; }
      ${S} .tile.locked.offline, ${S} .key:disabled, ${S} .ib[disabled] { opacity: 1; background: radial-gradient(ellipse 80% 120% at 50% 60%, #1c2a8a 0%, #10104a 70%) !important; border-color: #2a3a9a; color: #4a62c8 !important; }
      ${S} .tile.locked *, ${S} .key.locked *, ${S} .appcell.locked *, ${S} .key:disabled *, ${S} .ib[disabled] * { color: inherit !important; text-shadow: none; }
      ${S} .tile .lockic { color: #5a3fb0 !important; } ${S} .tile.offline .lockic { color: #4a62c8 !important; }
      ${S} .key { background: #0d0a3a; border-color: #5b3fd0; border-radius: 0; clip-path: polygon(7px 0, 100% 0, calc(100% - 7px) 100%, 0 100%); color: #6fd0c0; }
      ${S} .key ha-icon { color: #6fd0c0 !important; }
      /* the slanted cut would also cut off the tap area: the colour keys keep a strip above and below, small text keys are 36 px high */
      ${S} .key.color:enabled:not(.locked) { clip-path: polygon(-5px -14px, calc(100% + 5px) -14px, calc(100% + 5px) 0, 100% 0, calc(100% - 7px) 100%, calc(100% + 5px) 100%, calc(100% + 5px) calc(100% + 14px), -5px calc(100% + 14px), -5px 100%, 0 100%, 7px 0, -5px 0); }
      ${S} :is(.actbtns .key, .stepacts .key, .seqstop) { min-height: 36px; }
      /* keys that carry a text label show only the segment text; icon-only keys (arrows, volume, transport) keep the icon */
      ${S} .key:not(.ic):has(span[data-segtxt]) ha-icon:not(.star) { display: none; }
      ${S} .cell .star.eye { color: #b9a8ff !important; } ${S} .cell.hid .star.eye { color: #ff5a4a !important; }
      /* keyboard keys: icon keys keep their icon (the small label is hidden on narrow screens), held modifiers light up like any active key, narrow keys leave room for the slanted corners */
      ${S} .kk.isfav.shiftkey, ${S} .kk.shiftkey.on { background: ${BL}, #0d0a3a !important; border-color: #4a3a90; color: #fff !important; } ${S} .kk.isfav.shiftkey *, ${S} .kk.shiftkey.on * { color: #fff !important; text-shadow: ${INK}; }
      ${S} .kbrow .kk span[data-segtxt] svg { max-width: 80%; }
      ${S} .key.sel:not(.mute), ${S} .key.on:not(.mute), ${S} .key.muted, ${S} .appcell.svc.on, ${S} .ic-row.on { background: ${BL}, #0d0a3a !important; border-color: #4a3a90; color: #fff !important; }
      ${S} .key.sel *, ${S} .key.on *, ${S} .key.muted *, ${S} .appcell.svc.on *, ${S} .ic-row.on * { color: #fff !important; text-shadow: ${INK}; }
      /* press feedback: a pressed key lights up with a hot heat spot that then shrinks and cools down slowly (to green and teal), like residual heat */
      ${S} .key, ${S} .mini, ${S} .tile { position: relative; isolation: isolate; }
      ${S} .key::after, ${S} .mini::after, ${S} .tile::after { content: ""; position: absolute; inset: 0; z-index: -1; pointer-events: none; background: ${BLP}; opacity: 0; transform: scale(.55); filter: hue-rotate(95deg); transition: opacity 1.8s ease-out, transform 1.8s ease-out, filter 1.8s ease-out; }
      ${S} .key.lit::after, ${S} .key:active::after, ${S} .mini.lit::after, ${S} .mini:active::after, ${S} .tile.lit::after, ${S} .tile:active::after { opacity: 1; transform: scale(1); filter: none; transition: opacity .05s, transform .15s, filter .05s; }
      /* the line of the head: dark ground, or its texts would sink in the heat picture */
      ${S} .cbar { background: rgba(10,7,36,.86); } ${S} .cmain .ctx small { color: #ffb08a !important; }
      /* starting: the heat of the press spreads slowly and cools down again */
      ${S} .tile.going { outline: none; background: ${BASE}; border-color: #ff9a2a; --pr-t: none; --pr-f: brightness(1.05); } ${S} .tile.going::after { opacity: 1; transform: none; filter: none; transition: none; animation: hdpress-heat 2.2s ease-in-out infinite; }
      @keyframes hdpress-heat { 0%, 10%, 100% { opacity: 0; filter: hue-rotate(95deg); } 50%, 62% { opacity: 1; filter: hue-rotate(0deg); } }
      ${S} .key.lit, ${S} .key:active, ${S} .mini.lit, ${S} .mini:active, ${S} .tile.lit, ${S} .tile:active { border-color: #ff9a2a; }
      ${S} .key *, ${S} .mini *, ${S} .tile * { transition: color 1.8s ease-out; }
      ${S} .key.lit *, ${S} .key:active *, ${S} .mini.lit *, ${S} .mini:active *, ${S} .tile.lit *, ${S} .tile:active * { color: #fff !important; text-shadow: 0 0 3px #2a0600, 0 0 7px #2a0600; transition: color .05s; }
      ${S} .appcell.svc { --c: #0a0724 !important; --fg: #6fd0c0 !important; }
      ${S} .tile.holdoff { background: #0b0830; border-color: #5a4ad0; color: #8fa6ff; position: relative; overflow: hidden; }
      ${S} .tile.holdoff::before { content: ""; position: absolute; left: 50%; top: 50%; width: 28px; height: 26px; margin: -13px 0 0 -40px; background: ${tri(0)}; background-size: 28px 26px; background-repeat: no-repeat; transform: scale(.8); display: block; }
      ${S} .tile.holdoff.holding::before { animation: thlock .7s steps(1) forwards; }
      ${S} .tile.holdoff.holding { animation: none; } ${S} .holdoff .hring { display: none; }
      ${S} .holdoff.fired { background: radial-gradient(circle, #fff, #ffd24a 60%, #ff7a1c) !important; color: #2a0600; transition: background .3s; } ${S} .holdoff.fired * { color: #2a0600 !important; }
      ${S} .volslider.h { -webkit-appearance: none; appearance: none; height: 22px; border: 1px solid #5b3fd0; border-radius: 0; background: linear-gradient(90deg, #1a1a8a, #1f7ab0, #1fb07a, #9ad21c, #ffe85a, #ff7a1c, #ff2a1a); }
      ${S} .volslider.h::-webkit-slider-runnable-track { height: 22px; background: transparent; } ${S} .volslider.h::-moz-range-track { height: 22px; background: transparent; }
      ${S} .volslider.h::-webkit-slider-thumb { -webkit-appearance: none; width: 4px; height: 28px; border-radius: 0; background: #fff; box-shadow: 0 0 8px #fff; border: none; margin-top: -3px; }
      ${S} .volslider.h::-moz-range-thumb { width: 4px; height: 28px; border-radius: 0; background: #fff; border: none; }
      ${S} .sw:has(> input) i { border-radius: 0; background: #0a0724; border: 1px solid #ffe36a; box-shadow: none; }
      ${S} .sw:has(> input) i::after { border-radius: 0; background: #4a3a90; box-shadow: none; }
      ${S} .sw:has(> input) input:checked + i::after { background: linear-gradient(90deg, #ffe85a, #ff4a12); box-shadow: 0 0 10px #ff7a1c; }
      ${S} .hmenu { background: #0a0724; border: 1px solid #5b3fd0; border-radius: 0; }
      ${S} select, ${S} .profchip { background-color: #0a0724; border: 1px solid #5b3fd0; border-radius: 0; color: #6fd0c0; }
      ${S} .hubtabs.wide button.sel .rn { display: flex; align-items: center; gap: 6px; } ${S} .hubtabs.wide button.sel .rn2 { flex: 0 1 auto; min-width: 0; }
      ${S} .hubtabs button.sel { background: linear-gradient(90deg, #6a1fb0, #ff3a2a); color: #fff; border-color: transparent; } ${S} .hubtabs button { color: #6fd0c0; }
      /* settings: every field follows the skin (closed dropdown, its list where the browser allows, text fields, labels) */
      ${S} input[type="text"], ${S} input[type="search"], ${S} input[type="number"], ${S} input[type="password"], ${S} textarea { background: #0a0724; color: #6fd0c0; border: 1px solid #5b3fd0; border-radius: 0; } ${S} select option { background: #0a0724; color: #6fd0c0; }
      ${S} .editbox, ${S} .egrp, ${S} .erow { color: #6fd0c0; }
      ${S} .etabs button.sel, ${S} .editbox .sel { background: linear-gradient(90deg, #ffe85a, #ff7a1c); color: #2a0600; }
      @keyframes thfly { from { background-position: -14px 40px, 56px 40px, 14px -26px; opacity: .2; } to { background-position: 14px 13px, 14px 13px, 14px 13px; opacity: 1; } }
      @keyframes thlock { 0% { background: ${tri(1)}; } 33% { background: ${tri(2)}; } 66%, 100% { background: ${tri(3)}; } }
      /* angular skins: chips have the corners of their keys, not pills */
      ${S}.sec :is(.fchip, .fchip span, .favkind button, .pbtn) { border-radius: 0 !important; }
      ${S}.sec .fchip input:checked + span { --bx: 46%; --by: 56%; --bw: 50%; --bh: 78%; --sx: 20%; --sy: -12%; background: ${BL}, #0d0a3a !important; color: #fff !important; box-shadow: inset 0 0 0 1px #4a3a90; text-shadow: ${INK}; }
      ${S}.sec .favkind button.sel { --bx: 46%; --by: 56%; --bw: 50%; --bh: 78%; --sx: 20%; --sy: -12%; background: ${BL}, #0d0a3a !important; color: #fff !important; text-shadow: ${INK}; } ${S}.sec .favkind button.sel * { color: #fff !important; }
      ${S}.sec .fchip span { clip-path: polygon(5px 0, 100% 0, calc(100% - 5px) 100%, 0 100%); padding-left: 12px; padding-right: 12px; }
      /* hint bubbles (locked / unavailable / hold): each skin brings its own plate */
      ${S} .tile > .hintbub { left: 10px; right: 10px; }
      ${S} { --hint-bg: #0a0724; --hint-fg: #6fd0c0; --hint-bd: 1px solid #2f8f9a; --hint-r: 0; }
      /* small badges (Fire TV dot at the room icon, hint count at the gear) in the skin's own colours */
      ${S} .fdot { border-radius: 0; clip-path: polygon(3px 0, 100% 0, calc(100% - 3px) 100%, 0 100%); background: #1a0a30; color: #ffe85a; box-shadow: 0 0 0 1px #ff7a1c, 0 0 8px 1px rgba(255,122,28,.8); width: 18px; height: 16px; }
      ${S} .fdot ha-icon { filter: drop-shadow(0 0 3px #ff7a1c); }
      ${S} .ib.gear .gbadge { border-radius: 0; clip-path: polygon(3px 0, 100% 0, calc(100% - 3px) 100%, 0 100%); background: linear-gradient(90deg, #ffe85a, #ff4a12); color: #2a0600; box-shadow: 0 0 8px 1px rgba(255,122,28,.8); }
      /* Fire TV not reachable: a clearly readable dashed badge instead of a dim black square */
      ${S} .fdot.f-unknown { opacity: 1; box-shadow: none; outline: 1px dashed currentColor; outline-offset: -1px; }
      ${S} .fdot.f-unknown { color: #b9a8ff; }
      ${S} .fdot.f-unknown ha-icon { color: currentColor !important; filter: none; }
      ${S} .lockmark.on { color: #ff5a1c; filter: drop-shadow(0 0 4px #ff5a1c); } ${S} .lockmark.free { color: #ffe85a; }
      @media (prefers-reduced-motion: reduce) { ${S} *, ${S} *::before, ${S} *::after { animation: none !important; transition: none !important; } }
      /* ---------- Thermal: the edit header sits on a dark plate so the lettering is readable on the heat gradient ---------- */
      ${S} .edittool { background: #0a0614; border-radius: 3px; padding: 8px; }
      ${S} :is(.favhint, .fithint) { background: rgba(10,6,20,.86); border-radius: 3px; padding: 8px 12px; }
      /* ---------- Fire TV badge (0.22): no plate, no frame, just the symbol in the skin's colour with a glow, laid over the original ---------- */
      ${S} .fdot { background: transparent !important; box-shadow: none !important; outline: none !important; border: 0 !important; clip-path: none !important; border-radius: 50% !important; width: 16px; height: 16px; }
      ${S} .fdot ha-icon { --mdc-icon-size: 14px; width: 14px; height: 14px; filter: drop-shadow(0 0 1.5px rgba(0,0,0,.95)) drop-shadow(0 0 3px var(--fdc)); }
      ${S} .fdot.f-unknown { opacity: .8; }
      ${S} .fdot.f-unknown ha-icon { filter: drop-shadow(0 0 1.5px rgba(0,0,0,.9)); }
      ${S} :is(.infoitem, .sbtn) .sample .fdot { background: #14110d !important; width: 20px; height: 20px; }
      ${S} .fdot { --fdc: #ff7a1c; color: #ffe85a !important; }
      ${S} .fdot ha-icon { color: inherit !important; }
      /* ---------- Header symbols (0.22): round, no plate and no frame around profile, help, gear and room tools; transport keys without outline ---------- */
      ${S} :is(.ib, .profchip) { border: 0 !important; background: transparent !important; box-shadow: none !important; clip-path: none !important; border-radius: 50% !important; }
      ${S} .ib.sel, ${S} .ib.hl { background: color-mix(in srgb, var(--hr-accent) 26%, transparent) !important; box-shadow: 0 0 8px color-mix(in srgb, var(--hr-accent) 60%, transparent) !important; }
      ${S} .transport .key { border-color: transparent !important; box-shadow: none !important; }
      /* red, green, yellow and blue keys stay recognisable in every skin: full colour in clay, restrained in the single-colour skins */
      ${S} .key.color.red { --cc: #d9453a; } ${S} .key.color.green { --cc: #3f9e4d; } ${S} .key.color.yellow { --cc: #e8bf2c; } ${S} .key.color.blue { --cc: #3579cf; }
      ${S} .key.color:not(.ghost):not(:disabled):not(.locked) { background: color-mix(in srgb, var(--cc) 58%, var(--ck)); border-color: color-mix(in srgb, var(--cc) 75%, var(--ck)); }
      ${S} { --ck: #0d0a3a; }
      /* ---------- time block and security card (0.43): segment letters, square plates ---------- */
      ${S} :is(.offin, .tnote > span, .zt span, .zt b, .m3 span, .etitle, .shead b, .secstate b, .secstate button, .fchip span, .hubtabs .rn, .wsub) { font-family: var(--tfont); text-transform: uppercase; }
      ${S} :is(.ztl b, .ztl b *, .offin, .offin *) { color: #ffb84a !important; text-shadow: 0 0 6px #ff5a1f; }
      ${S}.sec :is(.esec, .secstate) { border-radius: 0; border: 1px solid #2f3f9a; } ${S} .segline svg { max-width: 100%; }
      ${S}.sec .fchip span span { background: none !important; clip-path: none; padding: 0; box-shadow: none; }
      ${S}.sec .favkind button span { background: none !important; box-shadow: none !important; overflow: visible; }
      ${S}.sec .favkind button.sel :is(span, ha-icon), ${S}.sec .secdays .fchip input:checked + span { color: #1a0630 !important; text-shadow: none !important; filter: none !important; font-weight: 700; }
      ${S}.sec .secdays .fchip span { padding-left: 8px; padding-right: 8px; }
`;

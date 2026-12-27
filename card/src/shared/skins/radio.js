// Skin "radio" (Röhrenradio): 1950s tube radio, wood and brass, pilot lamps behind a wire grille, a magic eye.
// Loaded only while the skin is shown (style-layers.js); the colours are in ../skins.js. Every selector starts with S.

const S = 'ha-card[data-skin="radio"]';

export const css = `
      ${S} .skin-head { display: none; }
      /* Radio: wood and brass, glass pilot lamps, a magic eye, wire grille, toggle switches */
      ${S} { font-family: Georgia, "Times New Roman", serif; border-radius: 22px;
        background-image: repeating-linear-gradient(92deg, rgba(0,0,0,.10) 0 2px, rgba(255,255,255,.03) 2px 5px), linear-gradient(180deg, #6b4226, #3d2412);
        box-shadow: inset 0 0 0 6px #2a170a, inset 0 0 0 8px #c8a24a, 0 6px 18px rgba(0,0,0,.5); padding: 22px; }
      ${S} .skin-head { display: flex; align-items: center; gap: 16px; padding: 4px 6px 0; }
      ${S} .skin-dial { flex: 1; height: 44px; border-radius: 8px; border: 2px solid #c8a24a; position: relative; overflow: hidden;
        background: linear-gradient(180deg, #2a1a10, #120a05); box-shadow: inset 0 0 12px rgba(0,0,0,.8); }
      ${S} .skin-dial::before { content: ""; position: absolute; inset: 0;
        background: repeating-linear-gradient(90deg, rgba(241,227,193,.55) 0 1px, transparent 1px 12px), repeating-linear-gradient(90deg, rgba(241,227,193,.9) 0 1px, transparent 1px 60px); background-size: 100% 10px, 100% 18px; background-repeat: no-repeat; background-position: 0 0, 0 0; }
      ${S} .skin-dial b { position: absolute; top: 20px; left: 12px; font: 600 11px Georgia, serif; letter-spacing: .2em; color: #ffcf70; text-shadow: 0 0 6px rgba(255,150,30,.8); text-transform: uppercase; }
      ${S} .skin-dial i { position: absolute; top: 0; bottom: 0; left: var(--needle, 40%); width: 2px; background: #ff7a1a; box-shadow: 0 0 8px 2px rgba(255,120,20,.8); transition: left .8s; }
      ${S} .skin-wrap { flex: 1; min-width: 0; position: relative; padding-bottom: 18px; }
      ${S} .skin-sta { position: absolute; bottom: 0; left: var(--needle, 40%); max-width: 55%; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font: 600 10px Georgia, serif; letter-spacing: .08em; color: #ffcf70; text-shadow: 0 0 6px rgba(255,150,30,.8); text-transform: uppercase; transition: left .8s; }
      ${S} .skin-sta.left { left: auto; right: calc(100% - var(--needle, 40%)); }
      ${S} .skin-eye { position: relative; flex: none; width: 54px; height: 54px; border-radius: 50%; border: 3px solid #c8a24a;
        box-shadow: 0 0 0 3px #2a170a, 0 0 14px rgba(255,170,60,.55); filter: drop-shadow(0 0 6px rgba(255,170,60,.6));
        --w: calc((1 - var(--eye, .5)) * 150deg);
        background: radial-gradient(circle at 50% 50%, #0c1f0c 0 15%, transparent 16%), conic-gradient(from 0deg, #ffb84a 0 calc(180deg - var(--w) / 2), #3a1802 0 calc(180deg + var(--w) / 2), #ffb84a 0), radial-gradient(circle, #1a0d05, #0a0502); }
      ${S} .skin-eye::after { content: ""; position: absolute; inset: 0; border-radius: 50%; background: radial-gradient(ellipse at 35% 22%, rgba(255,255,255,.55), transparent 38%); }
      /* every tile is a pilot lamp under a wire grille: unlit = dark amber glass, lit (running / selected) = glowing */
      ${S} .tile { position: relative; border: 3px solid #b9b19a; color: #e2c58a; text-shadow: 0 1px 0 rgba(0,0,0,.8);
        background: radial-gradient(ellipse at 50% 16%, rgba(255,255,255,.38) 0 6%, rgba(255,255,255,0) 28%), radial-gradient(circle at 50% 58%, #7a4414 0, #43230a 55%, #1d0f05 100%);
        box-shadow: inset 0 0 14px rgba(0,0,0,.8), inset 0 -6px 10px rgba(0,0,0,.5), 0 3px 6px rgba(0,0,0,.6); }
      ${S} .tile:not(.locked):not(.edit-tile)::after { content: ""; position: absolute; inset: 3px; border-radius: inherit; pointer-events: none; opacity: .55;
        background: repeating-linear-gradient(0deg, rgba(0,0,0,.65) 0 1.5px, transparent 1.5px 10px), repeating-linear-gradient(90deg, rgba(0,0,0,.65) 0 1.5px, transparent 1.5px 10px); }
      ${S} .tile ha-icon { color: inherit; }
      /* starting: the lamp key goes down slowly and its light comes and goes */
      ${S} .tile.going { --pr-t: translateY(4px) scale(.98); --pr-f: brightness(.72); color: #ffd9a0; outline: none; border-color: #ffb84a; background: radial-gradient(ellipse at 50% 16%, rgba(255,255,255,.38) 0 6%, rgba(255,255,255,0) 28%), radial-gradient(circle at 50% 58%, #c86a14 0, #8a420c 50%, #3a1a06 100%); }
      ${S} .tile.on, ${S} .tile.dev.sel, ${S} .actbtn.acton { position: relative; color: #3a1802; border: 3px solid #d9d2bc; text-shadow: 0 1px 0 rgba(255,220,150,.7); outline: none;
        background: radial-gradient(ellipse at 50% 18%, rgba(255,255,255,.75) 0 7%, rgba(255,255,255,0) 30%), radial-gradient(ellipse at 50% 120%, rgba(255,240,170,.9), rgba(255,240,170,0) 55%), radial-gradient(circle at 50% 55%, #ffb347 0, #ff8a12 45%, #a8480a 85%, #5a2403 100%);
        box-shadow: 0 0 22px 4px rgba(255,150,30,.65), inset 0 0 14px rgba(255,200,90,.7), inset 0 -6px 12px rgba(120,40,0,.55); }
      ${S} .tile.on ha-icon, ${S} .tile.dev.sel ha-icon, ${S} .tile.on small, ${S} .tile.dev.sel small, ${S} .actbtn.acton * { color: #3a1802; filter: none; }
      ${S} .tile.on::after, ${S} .tile.dev.sel::after { opacity: .4; }
      /* status line: one green pilot lamp per running device */
      ${S} .bar .chip { color: #e2c58a; border-color: rgba(200,162,74,.5); background: transparent; box-shadow: none; }
      ${S} .bar .chip::before { content: ""; flex: none; width: 11px; height: 11px; border-radius: 50%; margin-right: 2px;
        background: radial-gradient(circle at 38% 32%, #eaffea, #4dff6b 45%, #127a2a); box-shadow: 0 0 8px 2px rgba(77,255,107,.7); }
      ${S} .key, ${S} .rocker { border: 2px solid #c8a24a; background: linear-gradient(180deg, #efe3c4, #c9b78d); color: #2a170a; box-shadow: 0 4px 0 #6b4a1a, 0 6px 8px rgba(0,0,0,.5); }
      ${S} .key ha-icon, ${S} .rocker ha-icon { color: #2a170a !important; }
      ${S} .rocker .rk { background: transparent !important; box-shadow: none !important; border: none !important; }
      ${S} .key.mute.round, ${S} .key.mute { background: linear-gradient(180deg, #efe3c4, #c9b78d) !important; color: #2a170a !important; }
      /* Mute inside the volume rocker: a round brass button, raised = sound on, pressed in = muted */
      ${S} .rocker .rk.mute.round { background: radial-gradient(circle at 38% 32%, #fff3c4, #c9a23c 55%, #5c4210) !important; border: 2px solid #2a170a !important; box-shadow: 0 3px 0 #3b2a14, 0 5px 6px rgba(0,0,0,.6) !important; transition: transform .12s, box-shadow .12s; }
      ${S} .rocker .rk.mute.round.muted { transform: translateY(3px); filter: brightness(.82); box-shadow: inset 0 3px 6px rgba(0,0,0,.65), 0 0 0 #3b2a14 !important; }
      /* keys with a state are pressed in while active; keys without one go down on a tap and come back */
      ${S} .key.muted { transform: translateY(3px); box-shadow: 0 1px 0 #6b4a1a, inset 0 3px 6px rgba(0,0,0,.45) !important; filter: brightness(.9); }
      ${S} .key { transition: transform .12s ease, box-shadow .12s ease; }
      ${S} .key.lit, ${S} .key:active { transform: translateY(3px); background: linear-gradient(180deg, #e3d5b0, #bba97f) !important; color: #2a170a; box-shadow: 0 1px 0 #6b4a1a, 0 2px 3px rgba(0,0,0,.5); }
      ${S} .rocker .rk.lit, ${S} .rocker .rk:active { background: transparent !important; box-shadow: none !important; }
      ${S} .key.color { border-color: #2a170a; }
      ${S} .dpad { background: radial-gradient(circle at 40% 35%, #3a2a1c, #150c06); border: 3px solid #c8a24a; box-shadow: 0 0 0 4px #2a170a, 0 4px 10px rgba(0,0,0,.6); }
      /* toggle switch, horizontal: brass nut, chrome lever pointing right = ON (AN, nut glows) or left = OFF (AUS) */
      ${S} .sw:has(> input) { position: relative; width: 82px; height: 36px; margin-left: 6px; flex: none; }
      ${S} .sw:has(> input) i { background: none; border: none; box-shadow: none; }
      ${S} .sw:has(> input) i::before { content: ""; position: absolute; top: 7px; left: 30px; width: 22px; height: 22px; border-radius: 50%; inset: auto; bottom: auto; right: auto; top: 7px; left: 30px;
        background: radial-gradient(circle at 40% 35%, #f6e2a2, #a98530 70%, #5c4210); box-shadow: 0 3px 5px rgba(0,0,0,.7); }
      ${S} .sw:has(> input) input:checked + i::before { box-shadow: 0 3px 5px rgba(0,0,0,.7), 0 0 12px 3px rgba(255,150,30,.7); }
      ${S} .sw:has(> input) i::after { content: ""; position: absolute; height: 10px; width: 24px; top: 13px; left: 6px; border-radius: 5px; transform: none; background: linear-gradient(180deg, #666, #f7f7f7 50%, #666); box-shadow: 0 3px 4px rgba(0,0,0,.6); }
      ${S} .sw:has(> input) input:checked + i::after { left: 52px; transform: none; box-shadow: 0 3px 4px rgba(0,0,0,.6); }
      /* On/Off of a device: one row (label, switch, Toggle). Known state = sunken brass button with a lamp behind; unknown = short keys I and O */
      ${S} .rpow .pwrow { display: flex; align-items: center; gap: 14px; padding: 8px 6px; }
      ${S} .pwlab { flex: 1; min-width: 0; color: #e2c58a; font: 600 13px Georgia, serif; letter-spacing: .04em; }
      ${S} .pwknob { position: relative; flex: none; width: 62px; height: 62px; border-radius: 50%; display: flex; align-items: center; justify-content: center;
        background: radial-gradient(circle, #1a0d05 55%, #4a3012 70%, #c8a24a 72%, #6b4a1a 80%); box-shadow: 0 3px 6px rgba(0,0,0,.6); }
      ${S} .pwknob.on { background: radial-gradient(circle, #3a1802 40%, #7a3a05 62%, #ffb84a 70%, #c8a24a 74%, #6b4a1a 82%); box-shadow: 0 0 0 2px #ffb84a, 0 0 18px 6px rgba(255,150,30,.75), 0 3px 6px rgba(0,0,0,.6); animation: rlamp 4.2s infinite steps(1); }
      ${S} .pwknob .knob { width: 44px; height: 44px; padding: 0; border-radius: 50%; border: 2px solid #2a170a; cursor: pointer; display: flex; align-items: center; justify-content: center; color: #2a170a; background: radial-gradient(circle at 38% 32%, #fff3c4, #c9a23c 55%, #5c4210); box-shadow: 0 4px 0 #3b2a14, 0 6px 6px rgba(0,0,0,.6); transition: transform .12s, box-shadow .12s; }
      ${S} .pwknob .knob ha-icon { color: #2a170a !important; }
      ${S} .pwknob.on .knob { transform: translateY(3px); filter: brightness(.88); box-shadow: inset 0 3px 6px rgba(0,0,0,.6), 0 1px 0 #3b2a14; }
      ${S} .pwio { display: flex; gap: 10px; } ${S} .key.pwio { width: 52px; height: 46px; min-height: 0; flex-direction: column; gap: 1px; padding: 0; border-radius: 14px; } ${S} .key.pwio span { font: 700 10px Georgia, serif; } ${S} .key.pwio ha-icon { --mdc-icon-size: 18px; }
      ${S} .key.pwtg { flex: none; height: 44px; min-height: 0; padding: 0 16px; border-radius: 999px; gap: 6px; } ${S} .key.pwtg span { font: 600 12px Georgia, serif; }
      /* keys with a state: dark glass behind a grille, the letters lit orange (and a faint lamp flicker); Mute stays a pressed brass button */
      ${S} .key.sel:not(.mute), ${S} .key.on:not(.mute), ${S} .appcell.svc.on, ${S} .ic-row.on, ${S} .mini.sel, ${S} .mini.txt.sel { transform: translateY(3px); border-color: #8a6a2a;
        background: repeating-linear-gradient(0deg, rgba(0,0,0,.55) 0 1px, transparent 1px 7px), repeating-linear-gradient(90deg, rgba(0,0,0,.55) 0 1px, transparent 1px 7px), linear-gradient(180deg, #1f0f05, #3a1d08) !important;
        box-shadow: inset 0 3px 8px rgba(0,0,0,.8), 0 1px 0 #6b4a1a !important; filter: none; animation: rlamp 4.2s infinite steps(1); }
      ${S} .key.sel:not(.mute) *, ${S} .key.on:not(.mute) *, ${S} .appcell.svc.on *, ${S} .ic-row.on *, ${S} .mini.sel *, ${S} .mini.txt.sel * { color: #ffb84a !important; text-shadow: 0 0 6px rgba(255,150,30,.95), 0 0 14px rgba(255,120,20,.7); }
      /* lamps breathe a little: irregular, faint; devices that take part in the running activity flicker weaker */
      ${S} .tile.on, ${S} .tile.dev.sel, ${S} .actbtn.acton { animation: rlamp 4.6s infinite steps(1); }
      ${S} .tile.dev.inuse { box-shadow: inset 0 0 14px rgba(0,0,0,.8), 0 0 12px 1px rgba(255,150,30,.38), 0 3px 6px rgba(0,0,0,.6); animation: rlampw 5.3s infinite steps(1); }
      ${S} .tile.dev.inuse::after { top: 3px; right: 3px; bottom: 3px; left: 3px; width: auto; height: auto; border-radius: inherit; background: repeating-linear-gradient(0deg, rgba(0,0,0,.65) 0 1.5px, transparent 1.5px 10px), repeating-linear-gradient(90deg, rgba(0,0,0,.65) 0 1.5px, transparent 1.5px 10px); }
      @keyframes rlamp { 0%, 100% { filter: none; } 11% { filter: brightness(.86); } 12% { filter: none; } 37% { filter: brightness(1.12); } 38% { filter: none; } 61% { filter: brightness(.9); } 63% { filter: none; } 86% { filter: brightness(1.08); } 87% { filter: none; } }
      @keyframes rlampw { 0%, 100% { filter: none; } 18% { filter: brightness(.82); } 20% { filter: none; } 52% { filter: brightness(1.1); } 54% { filter: none; } 79% { filter: brightness(.88); } 81% { filter: none; } }
      /* lists and the gear in the radio's look */
      ${S} select, ${S} .profchip { font-family: inherit; color: #e2c58a; background-color: #2a170a; border: 2px solid #c8a24a; border-radius: 10px; box-shadow: 0 2px 4px rgba(0,0,0,.5); } ${S} select option { background: #2a170a; color: #e2c58a; font-family: inherit; }
      ${S} .bbtns .ib.gear { width: 36px; height: 36px; border-radius: 50%; border: 2px solid #c8a24a; background: radial-gradient(circle at 40% 35%, #6b4a1a, #2a170a); box-shadow: 0 2px 4px #000; } ${S} .ib.gear ha-icon { color: #c8a24a !important; --mdc-icon-size: 18px; filter: none; }
      ${S} .ib.gear.sev-r { background: radial-gradient(circle at 40% 35%, #ffd0b0, #ff5a2a 50%, #7a1a05); box-shadow: 0 0 14px 4px rgba(255,80,30,.8); } ${S} .ib.gear.sev-o, ${S} .ib.gear.sev-b { background: radial-gradient(circle at 40% 35%, #fff3c4, #ffb347 50%, #a8480a); box-shadow: 0 0 14px 4px rgba(255,150,30,.8); }
      ${S} .ib.gear[class*="sev-"] ha-icon { color: #2a170a !important; } ${S} .gbadge { background: #2a170a !important; color: #ffcf70 !important; border: 1px solid #c8a24a; }
      ${S} .hmenu { background: #2a170a; border: 3px solid #c8a24a; border-radius: 16px; } ${S} .whead { border-color: #6b4a1a; } ${S} .wtitle { color: #ffcf70; font-family: Georgia, serif; letter-spacing: .06em; text-transform: uppercase; font-size: .8em; } ${S} .win .helpbox, ${S} .win .hrow { color: #e2c58a; } ${S} .hint-row { color: #e2c58a; } ${S} .hint-row button, ${S} .mentry { background: linear-gradient(180deg, #efe3c4, #c9b78d); color: #2a170a; border: 2px solid #c8a24a; } ${S} .mentry ha-icon { color: #2a170a; }
      /* volume slider: a wedge from small to big with a brass knob */
      ${S} .volslider.h { -webkit-appearance: none; appearance: none; height: 34px; min-height: 34px; background: transparent; }
      ${S} .volslider.h::-webkit-slider-runnable-track { height: 22px; clip-path: polygon(0 88%, 100% 0, 100% 100%, 0 100%); box-shadow: inset 0 2px 4px #000;
        background: linear-gradient(90deg, #ff9a1f, #ffd27a calc(var(--v, 0) * 1%), #2a1408 calc(var(--v, 0) * 1%)); }
      ${S} .volslider.h::-moz-range-track { height: 22px; clip-path: polygon(0 88%, 100% 0, 100% 100%, 0 100%); background: #2a1408; }
      ${S} .volslider.h::-moz-range-progress { height: 22px; clip-path: polygon(0 88%, 100% 0, 100% 100%, 0 100%); background: linear-gradient(90deg, #ff9a1f, #ffd27a); }
      ${S} .volslider.h::-webkit-slider-thumb { -webkit-appearance: none; width: 30px; height: 30px; margin-top: -4px; border-radius: 50%; border: 2px solid #2a170a; background: radial-gradient(circle at 38% 32%, #fff3c4, #c9a23c 55%, #5c4210); box-shadow: 0 3px 5px rgba(0,0,0,.7); }
      ${S} .volslider.h::-moz-range-thumb { width: 26px; height: 26px; border-radius: 50%; border: 2px solid #2a170a; background: radial-gradient(circle at 38% 32%, #fff3c4, #c9a23c 55%, #5c4210); }
      ${S} .volslider.v { -webkit-appearance: none; appearance: none; width: 30px; background: transparent; }
      ${S} .volslider.v::-webkit-slider-runnable-track { width: 12px; border-radius: 6px; box-shadow: inset 0 2px 4px #000; background: linear-gradient(0deg, #ff9a1f, #ffd27a calc(var(--v, 0) * 1%), #2a1408 calc(var(--v, 0) * 1%)); }
      ${S} .volslider.v::-moz-range-track { width: 12px; border-radius: 6px; background: #2a1408; } ${S} .volslider.v::-moz-range-progress { width: 12px; background: #ff9a1f; }
      ${S} .volslider.v::-webkit-slider-thumb { -webkit-appearance: none; width: 30px; height: 30px; margin-left: -9px; border-radius: 50%; border: 2px solid #2a170a; background: radial-gradient(circle at 38% 32%, #fff3c4, #c9a23c 55%, #5c4210); box-shadow: 0 3px 5px rgba(0,0,0,.7); }
      ${S} .volslider.v::-moz-range-thumb { width: 26px; height: 26px; border-radius: 50%; border: 2px solid #2a170a; background: radial-gradient(circle at 38% 32%, #fff3c4, #c9a23c 55%, #5c4210); }
      /* vertical volume: a straight rail with a scale of tick marks left and right */
      ${S} .rocker.slr { position: relative; }
      ${S} .rocker.slr::before, ${S} .rocker.slr::after { content: ""; position: absolute; top: 18px; bottom: 62px; width: 9px; pointer-events: none; background: repeating-linear-gradient(0deg, #6b4a1a 0 1.5px, transparent 1.5px 12px); }
      ${S} .rocker.slr::before { left: 5px; } ${S} .rocker.slr::after { right: 5px; }
      ${S} .rocker.slr:not(:has(.mute))::before, ${S} .rocker.slr:not(:has(.mute))::after { bottom: 18px; }
      /* round typewriter keys on the keyboard */
      ${S} .kbrow .key, ${S} .kbarr .key, ${S} .kbud .key { border-radius: 999px; border: 3px solid #8f8f8f; background: radial-gradient(circle at 35% 28%, #fffaf0, #d9cba5 70%); box-shadow: 0 0 0 2px #2a170a, 0 4px 0 #3b2a14, 0 6px 8px rgba(0,0,0,.5); min-height: 38px; }
      /* readable text on the light brass-cream surfaces: buttons of the editors, favourites and the small buttons */
      ${S} .mini, ${S} .editdone, ${S} button.txt, ${S} .egrp button:not(.tile):not(.key):not(.sel):not(.iconbtn) { color: #2a170a; }
      ${S} .mini:not(.txt) ha-icon, ${S} .mini.txt ha-icon { color: inherit; }
      ${S} .key.isfav, ${S} .editmark { color: #2a170a; }
      ${S} .mini.ic, ${S} .mini.txt { background: linear-gradient(180deg, #efe3c4, #c9b78d); color: #2a170a; border: 2px solid #c8a24a; box-shadow: 0 3px 0 #6b4a1a; text-shadow: none; }
      ${S} .mini.txt.sel { background: linear-gradient(180deg, #ffd27a, #ff9a1f); color: #3a1802; }
      ${S} .infoedit, ${S} .infoedit * { color: #2a170a; text-shadow: none; }
      /* hold to switch off: the lamp heats up from dark through orange to red, then goes out with a faint afterglow */
      ${S} .holdoff .hring { display: none; }
      ${S} .tile.holdoff.holding { border-color: #d9d2bc; color: #fff3e0;
        background: radial-gradient(ellipse at 50% 16%, rgba(255,255,255,.5) 0 6%, rgba(255,255,255,0) 28%), radial-gradient(circle at 50% 58%, rgba(255,70,20,calc(var(--p, 0) / 110)) 0, rgba(180,40,10,calc(var(--p, 0) / 130)) 55%, #1d0f05 100%) !important;
        box-shadow: 0 0 calc(var(--p, 0) * .3px) calc(var(--p, 0) * .06px) rgba(255,70,20,.85), inset 0 0 14px rgba(0,0,0,.6) !important; }
      ${S} .tile.holdoff.holding ha-icon { color: #fff3e0 !important; filter: drop-shadow(0 0 6px #ff6a2a); }
      ${S} .tile.holdoff.fired { background: radial-gradient(circle at 50% 58%, #3a1208, #120804) !important; border-color: #8a8472; box-shadow: 0 0 10px 1px rgba(255,120,60,.35), inset 0 0 14px #000 !important; color: #6b4a2a; }
      ${S} .tile.holdoff.fired ha-icon { color: #6b4a2a !important; filter: none; }
      ${S} .tile.on, ${S} .tile.dev.sel, ${S} .actbtn.acton, ${S} .pwknob.on { animation: rlamp2 6s ease-in-out infinite; }
      ${S} .tile.dev.inuse { animation: rinuse 5s ease-in-out infinite; }
      @keyframes rinuse { 0%, 100% { filter: none; box-shadow: inset 0 0 26px 4px rgba(255,170,60,.6), 0 3px 6px rgba(0,0,0,.6); } 50% { filter: none; box-shadow: inset 0 0 12px 0 rgba(0,0,0,.8), 0 3px 6px rgba(0,0,0,.6); } }
      ${S} .key.sel:not(.mute), ${S} .key.on:not(.mute), ${S} .appcell.svc.on, ${S} .ic-row.on, ${S} .mini.sel, ${S} .mini.txt.sel { animation: rlamp2 5.5s ease-in-out infinite; }
      @keyframes rlamp2 { 0%, 100% { filter: brightness(1); } 35% { filter: brightness(.7); } 70% { filter: brightness(1.2); } }
      ${S} .key.sel:not(.mute), ${S} .key.on:not(.mute), ${S} .ic-row.on, ${S} .mini.sel, ${S} .mini.txt.sel, ${S} .appcell.svc { border: 2px solid #4a3414 !important;
        box-shadow: inset 0 3px 8px rgba(0,0,0,.85), inset 0 0 0 1px rgba(200,162,74,.28), 0 1px 0 rgba(255,235,170,.22) !important; }
      /* Fire TV keys of the direct block: always dark glass, dim letters; the running app lights up */
      ${S} .appcell.svc { background: repeating-linear-gradient(0deg, rgba(0,0,0,.55) 0 1px, transparent 1px 7px), repeating-linear-gradient(90deg, rgba(0,0,0,.55) 0 1px, transparent 1px 7px), linear-gradient(180deg, #160a04, #2e1708) !important; transform: translateY(2px); }
      ${S} .appcell.svc * { color: #9a7633 !important; text-shadow: none; }
      ${S} .appcell.svc.on * { color: #ffb84a !important; text-shadow: 0 0 6px rgba(255,150,30,.95), 0 0 14px rgba(255,120,20,.7); }
      /* Mute pressed: amber ring */
      ${S} .rocker .rk.mute.round.muted, ${S} .key.muted { box-shadow: inset 0 3px 6px rgba(0,0,0,.65), 0 0 0 3px #2a170a, 0 0 0 5px #ffb84a, 0 0 16px 4px rgba(255,150,30,.65) !important; }
      /* dial: only the activity */
      ${S} .skin-dial b { display: none; }
      ${S} .tile:not(.on):not(.locked):not(.edit-tile):not(.dev.sel)::after { opacity: 1; background: repeating-linear-gradient(0deg, rgba(255,190,90,.17) 0 1px, transparent 1px 8px), repeating-linear-gradient(90deg, rgba(255,190,90,.17) 0 1px, transparent 1px 8px); }
      /* keys without a memory: while pressed they glow around the edge, gone on release */
      ${S} .key.lit, ${S} .key:active, ${S} .mini.lit, ${S} .tile.lit { box-shadow: 0 1px 0 #6b4a1a, 0 0 0 3px rgba(255,184,74,.45), 0 0 18px 6px rgba(255,150,30,.75) !important; }
      /* power knob switching: the lamp pulses until the device confirms */
      ${S} .pwknob.pend { animation: rpend .6s ease-in-out infinite alternate; }
      @keyframes rpend { from { filter: brightness(.7); } to { filter: brightness(1.3); } }
      ${S} .tile.holdsw.holding::after { display: none !important; }
      ${S} .tile.holdsw.holding { border-color: #d9d2bc; background: radial-gradient(circle at 50% 58%, #fffbe8, #ffd27a 45%, #ff9a1f 100%) !important; animation: rheat .7s ease-in forwards; }
      ${S} .tile.holdsw.holding * { color: #3a1802 !important; text-shadow: none; }
      @keyframes rheat { from { filter: brightness(.2) saturate(.6); box-shadow: inset 0 0 14px rgba(0,0,0,.6); } 60% { filter: brightness(1) saturate(1); } to { filter: brightness(1.45) saturate(.7); box-shadow: 0 0 24px 8px rgba(255,235,170,.9); } }
      /* settings switches: a small round brass button to press (out = off, pressed in with an amber ring = on), no dot */
      ${S} .sw:has(> input) { width: 34px; height: 34px; margin-left: 6px; flex: none; position: relative; }
      ${S} .sw:has(> input) i { position: absolute; inset: 0; border-radius: 50%; border: 2px solid #2a170a; background: radial-gradient(circle at 38% 32%, #fff3c4, #c9a23c 55%, #5c4210); box-shadow: 0 3px 0 #3b2a14, 0 4px 5px rgba(0,0,0,.6); transition: transform .12s, box-shadow .12s, filter .12s; }
      ${S} .sw:has(> input) i::before, ${S} .sw:has(> input) i::after, ${S} .sw:has(> input) input:checked + i::before, ${S} .sw:has(> input) input:checked + i::after { display: none; }
      ${S} .sw:has(> input) input:checked + i { transform: translateY(2px); filter: brightness(.9); box-shadow: inset 0 2px 5px rgba(0,0,0,.6), 0 0 0 2px #2a170a, 0 0 0 4px #ffb84a, 0 0 12px 3px rgba(255,150,30,.6); }
      @media (prefers-reduced-motion: reduce) { ${S} .skin-dial i, ${S} .pwknob.pend, ${S} .tile.dev.inuse { animation: none !important; transition: none !important; } }
      ${S} input[type="text"], ${S} input[type="search"], ${S} input[type="number"], ${S} input[type="password"], ${S} textarea { background: #2a1a10; color: #f1e3c1; border: 1px solid #c8a24a; } ${S} select option { background: #2a1a10; color: #f1e3c1; }
      ${S} .tile .lockic { color: #e8b84a !important; filter: drop-shadow(0 0 3px rgba(255,150,30,.6)); }
      ${S} { --hint-bg: #2a1a10; --hint-fg: #f1e3c1; --hint-bd: 1px solid #c8a24a; --hint-r: 10px; }
      ${S} .fdot { background: radial-gradient(circle at 38% 32%, #fff3c4, #c9a23c 60%, #5c4210); color: #2a170a; box-shadow: 0 0 0 1px #2a170a, 0 0 6px rgba(255,150,30,.6); } ${S} .fdot ha-icon { filter: none; }
      /* Fire TV not reachable: a clearly readable dashed badge instead of a dim black square */
      ${S} .fdot.f-unknown { opacity: 1; box-shadow: none; outline: 1px dashed currentColor; outline-offset: -1px; }
      ${S} .fdot.f-unknown { color: #2a170a; }
      ${S} .fdot.f-unknown ha-icon { color: currentColor !important; filter: none; }
      ${S} .lockmark.on { color: #e8b84a; filter: drop-shadow(0 0 3px rgba(255,150,30,.8)); } ${S} .lockmark.free { color: #9c8450; }
      ${S} .ib.gear .gbadge { background: radial-gradient(circle at 38% 32%, #fff3c4, #ffb84a 60%, #a8480a); color: #2a170a; box-shadow: 0 0 0 1px #2a170a; }
      /* the pager clips its content with the tile radius: with big radii it cut the bottom corners of the last tile row */
      ${S} .pager { border-radius: 0; } ${S} .pager .pane { padding: 2px 2px 10px; }
      ${S} .key.kk { overflow: hidden; padding-left: 3px; padding-right: 3px; letter-spacing: 0; }
      /* ---------- Tube radio: an active Fire TV direct key is a pressed brass key with a border (app keys stay dark glass) ---------- */
      ${S} .key.ic-row.on:not(.mute) { background: linear-gradient(180deg, #e3d5b0, #bba97f) !important; border: 2px solid #8a6a2a !important; color: #2a170a !important; animation: none !important; transform: translateY(3px); box-shadow: inset 0 3px 6px rgba(0,0,0,.45), 0 1px 0 #6b4a1a, 0 0 0 2px rgba(255,184,74,.55), 0 0 10px 2px rgba(255,150,30,.45) !important; }
      ${S} .key.ic-row.on:not(.mute) *, ${S} .key.ic-row.on:not(.mute) ha-icon { color: #2a170a !important; text-shadow: none !important; }
      /* ---------- Fire TV badge (0.22): no plate, no frame, just the symbol in the skin's colour with a glow, laid over the original ---------- */
      ${S} .fdot { background: transparent !important; box-shadow: none !important; outline: none !important; border: 0 !important; clip-path: none !important; border-radius: 50% !important; width: 16px; height: 16px; }
      ${S} .fdot ha-icon { --mdc-icon-size: 14px; width: 14px; height: 14px; filter: drop-shadow(0 0 1.5px rgba(0,0,0,.95)) drop-shadow(0 0 3px var(--fdc)); }
      ${S} .fdot.f-unknown { opacity: .8; }
      ${S} .fdot.f-unknown ha-icon { filter: drop-shadow(0 0 1.5px rgba(0,0,0,.9)); }
      ${S} :is(.infoitem, .sbtn) .sample .fdot { background: #14110d !important; width: 20px; height: 20px; }
      ${S} .fdot { --fdc: #ff9a3a; color: #ffd27a !important; }
      ${S} .fdot ha-icon { color: inherit !important; }
      ${S} .hubtabs button.sel .fdot { color: #2a170a !important; --fdc: #ffe29a; }
      /* 0.40: power row without a heading (the symbol says it): switch and Toggle side by side, same height */
      ${S} .rpow .pwlab { display: none !important; }
      ${S} .rpow .pwrow { display: flex; flex-wrap: nowrap; align-items: center; justify-content: flex-start; gap: 14px; padding: 2px 0; }
      ${S} .rpow .pwrow > .pwknob, ${S} .rpow .pwrow > span.pwio { flex: 0 0 auto; grid-column: auto; justify-self: auto; }
      ${S} .rpow .pwrow .key.pwtg { flex: 0 0 auto; width: auto; min-width: 120px; min-height: 46px; height: 46px; flex-direction: row; gap: 8px; padding: 0 16px; margin: 0; }
      ${S} .block.rpow { padding-top: 0; padding-bottom: 0; min-height: 0; }
      /* red, green, yellow and blue keys stay recognisable in every skin: full colour in clay, restrained in the single-colour skins */
      ${S} .key.color.red { --cc: #d9453a; } ${S} .key.color.green { --cc: #3f9e4d; } ${S} .key.color.yellow { --cc: #e8bf2c; } ${S} .key.color.blue { --cc: #3579cf; }
      ${S} .key.color:not(.ghost):not(:disabled):not(.locked) { background: linear-gradient(180deg, color-mix(in srgb, var(--cc) 62%, #efe3c4), color-mix(in srgb, var(--cc) 72%, #6b4a1a)); }
      /* radio, room menu: light symbols on the dark plate, dark text on the ivory key */
      ${S} .hubpick .ico ha-icon { color: #ffcf70; } ${S} .hubpick .hpn small { color: #6b4413; }
      /* ---------- time block and security card (0.43): ivory keys in brass, the selected one lit by a lamp ---------- */
      ${S} :is(.ztl b, .offin) { color: #ffcf70 !important; text-shadow: 0 0 6px rgba(255,150,30,.9), 0 0 14px rgba(255,150,30,.5); }
      ${S} :is(.zt, .tnote) .pbtn, ${S} .m3 button, ${S}.sec .fchip span { background: linear-gradient(180deg, #efe3c4, #c9b78d) !important; color: #2a170a !important; border: 2px solid #c8a24a !important; box-shadow: 0 3px 0 #6b4a1a !important; text-shadow: none !important; }
      ${S} :is(.zt, .tnote) .pbtn *, ${S} .m3 button * { color: #2a170a !important; text-shadow: none; }
      ${S} .m3 button.sel, ${S}.sec .fchip input:checked + span { background: radial-gradient(ellipse at 50% 60%, #ffc766, #e8871e 75%) !important; color: #3a1802 !important; border-color: #d9d2bc !important; box-shadow: 0 0 16px rgba(255,150,40,.7) !important; }
`;

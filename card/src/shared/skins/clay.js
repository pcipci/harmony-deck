// Skin "clay" (Knetmasse): bubbles you press, dents for surfaces and states.
// Loaded only while the skin is shown (style-layers.js); the colours are in ../skins.js. Every selector starts with S.
import { PRESSED, ACTIVE, on, SURF, FIELD, BTN } from "./kit.js";

const S = 'ha-card[data-skin="clay"]';

export const css = `
      /* security card chips: the whole plate carries the look and the selection, the inner span only holds the text */
      /* (the card itself carries the class "sec", so the selector is ha-card[...].sec, not a descendant) */
      ${S}.sec .fchip span { background: transparent !important; color: inherit !important; border-radius: inherit; box-shadow: none; }
      ${S} { --hint-bg: #fffaf0; --hint-fg: #4a3a30; --hint-bd: 0; --hint-r: 14px; --hint-sh: 0 3px 8px rgba(60,80,50,.3); }
      /* ---------- Knetmasse: bubbles you press, dents for surfaces and states ---------- */
      ${S} { --cl-green: #eaf3e4; --cl-coral: #d94a30; --cl-dent: #bcd3b3; --cl-shade: rgba(60,100,50,.28); --hr-fire: #b85f00; }
      ${on(S, [".key:where(:not(.ghost):not(.svc))", ".kk:where(:not(.ghost))", ".pill", ".chip", ".d:where(:not(.ok))", ".actbtn", ".tile", ".linkbar button", ".pbtn", ".fchip", ".ib", ".hubtabs button.sel"])} {
        border: none !important; background: radial-gradient(circle at 30% 22%, #fff 0 7%, rgba(255,255,255,0) 30%), radial-gradient(circle at 50% 120%, var(--cl-shade), transparent 60%), var(--cl-green) !important;
        box-shadow: inset -3px -6px 10px var(--cl-shade), inset 3px 4px 6px rgba(255,255,255,.95), 0 6px 8px rgba(50,80,40,.35), 0 2px 0 rgba(50,80,40,.25) !important;
        transition: transform .25s cubic-bezier(.3, 1.6, .5, 1), box-shadow .25s, background .25s, color .25s; color: var(--hr-text); }
      ${S} .d.ok { background: radial-gradient(circle at 30% 22%, #fff 0 7%, rgba(255,255,255,0) 30%), var(--cl-green) !important; box-shadow: inset -3px -6px 10px var(--cl-shade), inset 3px 4px 6px rgba(255,255,255,.95), 0 6px 8px rgba(50,80,40,.35) !important; }
      ${S} .dpad::before, ${S} .dpad::after { display: none; }
      ${S} .status.chip { background: var(--cl-dent) !important; box-shadow: inset 0 4px 8px rgba(40,70,35,.45), inset 0 -2px 3px rgba(255,255,255,.55) !important; border: none !important; }
      ${on(S, [".key ha-icon", ".kk ha-icon", ".pill ha-icon", ".chip ha-icon", ".d ha-icon", ".tile ha-icon", ".actbtn ha-icon"])} { color: var(--hr-text); }
      ${S} .colorful .cell ha-icon, ${S} .colorful .rocker .rk ha-icon, ${S} .colorful .power .key ha-icon { color: var(--hr-text) !important; }
      /* pressed: squashed, lower, highlight smaller; springs back */
      ${on(S, PRESSED)} { transform: scale(1.04, .92) translateY(3px) !important;
        box-shadow: inset -2px -3px 7px var(--cl-shade), inset 2px 3px 5px rgba(255,255,255,.8), 0 2px 3px rgba(50,80,40,.35) !important; }
      /* running / selected: a coral bubble, slightly pressed, soft red glow, one jelly wobble when it appears */
      ${on(S, ACTIVE)}, ${S} .hubtabs button.sel .ico { color: #fff !important; transform: scale(.98, .95) translateY(2px);
        background: radial-gradient(circle at 30% 22%, rgba(255,255,255,.7) 0 6%, rgba(255,255,255,0) 28%), radial-gradient(circle at 50% 120%, rgba(120,20,5,.4), transparent 60%), var(--cl-coral) !important;
        box-shadow: inset -3px -6px 10px rgba(110,20,5,.4), inset 3px 4px 6px rgba(255,200,190,.6), 0 2px 3px rgba(50,80,40,.35), 0 6px 18px rgba(228,87,61,.45) !important; }
      ${on(S, [".tile.on", ".actbtn.acton"])} { animation: clayjelly .4s ease-out 1; }
      ${S} .tile.going { outline: none; --pr-t: scale(1.04, .9) translateY(4px); --pr-f: brightness(.86); }
      ${on(S, [".tile.on ha-icon", ".tile.on span", ".tile.on small", ".actbtn.acton span", ".actbtn.acton ha-icon", ".tile.dev.sel ha-icon", ".tile.dev.sel span", ".tile.dev.sel small", ".key.sel *", ".mini.sel *"])} { color: #fff !important; }
      @keyframes clayjelly { 0% { transform: scale(1, 1); } 25% { transform: scale(1.07, .9); } 55% { transform: scale(.96, 1.06); } 80% { transform: scale(1.02, .98); } 100% { transform: scale(.98, .95) translateY(2px); } }
      /* not available: a deep dent */
      ${on(S, [".key.ghost", ".tile.locked", ".key:disabled", ".actbtn.miss", ".pill.ghost"])} { background: var(--cl-dent) !important; box-shadow: inset 0 5px 9px rgba(40,70,35,.5), inset 0 -2px 3px rgba(255,255,255,.55) !important; opacity: 1; filter: none; }
      /* hold: sinks deeper and turns red */
      ${S} .tile.holdsw.holding, ${S} .actbtn.holding, ${S} .tile.off.holding { transform: scale(.97, .92) translateY(4px); }
      ${S} .tile.holdsw::after, ${S} .tile.locked::after { background: color-mix(in srgb, var(--cl-coral) 60%, transparent); border-radius: inherit; }
      /* device page: devices of the running activity carry a soft pink rim (strong at the edge, fading to the centre) and wobble once, a little staggered */
      ${S} .tile.dev.inuse { background: radial-gradient(circle at 30% 22%, #fff 0 6%, rgba(255,255,255,0) 26%), radial-gradient(ellipse at center, rgba(255,190,205,0) 45%, rgba(255,170,190,.32) 100%), var(--cl-green) !important;
        box-shadow: inset 0 0 12px 1px rgba(255,160,185,.34), inset -3px -6px 10px rgba(60,100,50,.2), inset 3px 4px 6px rgba(255,255,255,.9), 0 6px 8px rgba(50,80,40,.35) !important; animation: claywob .5s ease-out 1 both; }
      ${S} .tile.dev.inuse:nth-child(2) { animation-delay: .06s; } ${S} .tile.dev.inuse:nth-child(3) { animation-delay: .12s; } ${S} .tile.dev.inuse:nth-child(4) { animation-delay: .18s; } ${S} .tile.dev.inuse:nth-child(n+5) { animation-delay: .24s; }
      @keyframes claywob { 0% { transform: scale(1); } 30% { transform: scale(1.06, .93) translateY(2px); } 60% { transform: scale(.95, 1.05) translateY(-2px); } 100% { transform: scale(1); } }
      ${S} .tile.dev.sel { animation: none; }
      /* Activities / Devices switch: the chosen side is written in coral like everything chosen */
      /* security card: chips are clay bubbles, a chosen one is a coral bubble */
      ${S} .fchip { border-radius: 999px !important; padding: 0; }
      ${S} .fchip:has(input:checked) { color: #fff !important; background: radial-gradient(circle at 30% 22%, rgba(255,255,255,.7) 0 6%, rgba(255,255,255,0) 28%), radial-gradient(circle at 50% 120%, rgba(120,20,5,.4), transparent 60%), var(--cl-coral) !important; box-shadow: inset -3px -6px 10px rgba(110,20,5,.4), inset 3px 4px 6px rgba(255,200,190,.6), 0 2px 3px rgba(50,80,40,.35), 0 6px 14px rgba(228,87,61,.4) !important; transform: scale(.98, .95) translateY(1px); }
      ${S} .fchip:has(input:checked) * { color: #fff !important; }
      /* switch: the track is a dent, the bubble travels and turns redder on the way */
      ${S} .sw i { background: #a9c79f; box-shadow: inset 0 3px 6px rgba(40,70,35,.5), inset 0 -2px 3px rgba(255,255,255,.5); }
      ${S} .sw i::after { background: radial-gradient(circle at 30% 25%, #fff 0 12%, rgba(255,255,255,0) 40%), #eaf3e4; box-shadow: inset -2px -3px 5px var(--cl-shade), 0 3px 4px rgba(50,80,40,.4); transition: transform .3s cubic-bezier(.3, 1.6, .5, 1), background .3s; }
      ${S} .sw input:checked + i { background: #a9c79f; }
      ${S} .sw input:checked + i::after { background: radial-gradient(circle at 30% 25%, rgba(255,255,255,.7) 0 12%, rgba(255,255,255,0) 40%), var(--cl-coral); animation: claysw .35s ease-out 1; }
      @keyframes claysw { 0% { transform: translateX(0) scale(1, 1); background-color: #eaf3e4; } 40% { transform: translateX(14px) scale(1.25, .82); background-color: #f0a08e; } 100% { transform: translateX(20px) scale(1, 1); background-color: #e4573d; } }
      /* volume: only the dent is filled, the colour runs from light salmon to red by position, no knob */
      ${S} .volslider { -webkit-appearance: none; appearance: none; background: transparent; }
      ${S} .volslider.h::-webkit-slider-runnable-track { height: 30px; border-radius: 999px; background: linear-gradient(90deg, transparent calc(var(--v, 0) * 1%), var(--cl-dent) calc(var(--v, 0) * 1%)), linear-gradient(90deg, #f7b7a5, #e4573d); box-shadow: inset 0 4px 7px rgba(40,70,35,.5); }
      ${S} .volslider.v::-webkit-slider-runnable-track { width: 30px; border-radius: 999px; background: linear-gradient(0deg, transparent calc(var(--v, 0) * 1%), var(--cl-dent) calc(var(--v, 0) * 1%)), linear-gradient(0deg, #f7b7a5, #e4573d); box-shadow: inset 4px 0 7px rgba(40,70,35,.5); }
      ${S} .volslider::-webkit-slider-thumb { -webkit-appearance: none; width: 0; height: 0; background: none; box-shadow: none; }
      ${S} .volslider.h::-moz-range-track { height: 30px; border-radius: 999px; background: var(--cl-dent); box-shadow: inset 0 4px 7px rgba(40,70,35,.5); }
      ${S} .volslider::-moz-range-progress { background: linear-gradient(90deg, #f7b7a5, #e4573d); height: 30px; border-radius: 999px; }
      ${S} .volslider::-moz-range-thumb { width: 0; height: 0; border: none; background: none; }
      /* header: rooms as bubbles, the symbol sits directly on the bubble; hints as a big dent with bubbles inside */
      ${S} .hubtabs button { background: none !important; box-shadow: none !important; }
      ${S} .hubtabs .ico { background: none !important; box-shadow: none !important; }
      ${S} .hubtabs button.sel { background: radial-gradient(circle at 30% 22%, rgba(255,255,255,.7) 0 6%, rgba(255,255,255,0) 28%), var(--cl-coral) !important; color: #fff; box-shadow: inset -3px -6px 10px rgba(110,20,5,.4), inset 3px 4px 6px rgba(255,200,190,.6), 0 6px 14px rgba(228,87,61,.4) !important; border-radius: 999px; }
      ${S} .hubtabs button.sel .ico { background: none !important; box-shadow: none !important; transform: none; animation: none; }
      ${S} .hubtabs button.sel ha-icon { color: #fff; } ${S} .hubtabs .fdot ha-icon, ${S} .hubtabs button.sel .fdot ha-icon { color: var(--hr-fire); }
      ${S} .ib { border-radius: 50% !important; }
      ${S} .hint-row, ${S} .helpbox, ${S} .infopanel { background: var(--cl-dent) !important; box-shadow: inset 0 5px 9px rgba(40,70,35,.45), inset 0 -2px 3px rgba(255,255,255,.55) !important; border-radius: 20px; }
      ${S} .hint-row button { border-radius: 999px; background: var(--cl-green); color: var(--hr-text); box-shadow: inset -2px -3px 6px var(--cl-shade), inset 2px 3px 4px rgba(255,255,255,.9), 0 3px 4px rgba(50,80,40,.3); }
      /* no red dot on device tiles (the pink rim / coral bubble says it), room tabs keep room for their shadow */
      ${S} .tile.dev.inuse::after, ${S} .tile.dev.sel::after { display: none; }
      ${S} .hubtabs { padding: 2px 12px 10px 4px; }
      /* settings, profile window, info tables, help: surfaces are dents, fields are dents, tabs and buttons are bubbles */
      ${on(S, SURF)} { border: none !important; border-radius: 18px !important; background: var(--cl-dent) !important; box-shadow: inset 0 5px 9px rgba(40,70,35,.45), inset 0 -2px 3px rgba(255,255,255,.55) !important; color: var(--hr-text); }
      ${on(S, FIELD)} { border: none !important; border-radius: 14px !important; background: #a9c79f !important; color: var(--hr-text); box-shadow: inset 0 3px 6px rgba(40,70,35,.5), inset 0 -2px 3px rgba(255,255,255,.5); }
      ${on(S, BTN)} { border: none !important; border-radius: 999px !important; background: radial-gradient(circle at 30% 22%, #fff 0 7%, rgba(255,255,255,0) 30%), var(--cl-green) !important; color: var(--hr-text); box-shadow: inset -3px -6px 10px var(--cl-shade), inset 3px 4px 6px rgba(255,255,255,.95), 0 4px 6px rgba(50,80,40,.3) !important; }
      ${S} .etabs button.sel, ${S} .favkind button.sel { background: radial-gradient(circle at 30% 22%, rgba(255,255,255,.7) 0 6%, rgba(255,255,255,0) 28%), var(--cl-coral) !important; color: #fff !important; }
      ${S} :is(.pbadge, .gbadge) { border-radius: 999px; }
      ${S} :is(.pitem.on, .profrow.act) { background: radial-gradient(circle at 30% 22%, rgba(255,255,255,.7) 0 6%, rgba(255,255,255,0) 28%), var(--cl-coral) !important; color: #fff !important; }
      ${S} :is(.pitem.on, .profrow.act) :is(ha-icon, small, b, span) { color: #fff !important; }
      ${S} :is(.pbtn.pri, .editdone:not(.warn), .helpall, .addact, .profdlg .editrow button:last-child) { background: radial-gradient(circle at 30% 22%, rgba(255,255,255,.7) 0 6%, rgba(255,255,255,0) 28%), var(--cl-coral) !important; color: #fff !important; }
      ${S} :is(.helpall, .addact, .editdone:not(.warn)) :is(ha-icon, span) { color: #fff !important; }
      ${on(S, [".win", ".helpbox", ".infopanel", ".hmenu"])} { background: #c3d8bb !important; }
      ${S} :is(.helpbox, .infopanel, .hint-row, .profdlg) ha-icon { color: var(--hr-text) !important; }
      ${S} .sdot.lit { box-shadow: inset -1px -1px 2px rgba(110,20,5,.4), 0 0 6px var(--hr-accent); }
      /* device with a known power state: a dent with a bubble that travels and turns coral */
      ${S} .rpow .pwrow { display: flex; align-items: center; gap: 14px; padding: 8px 6px; } ${S} .pwlab { flex: 1; min-width: 0; color: var(--hr-text); font-weight: 600; }
      ${S} .pwio { display: flex; gap: 10px; } ${S} .key.pwio { width: 52px; min-height: 44px; flex-direction: column; gap: 1px; padding: 0; }
      ${S} .pwknob { flex: none; position: relative; width: 70px; height: 38px; border-radius: 999px; background: #a9c79f; box-shadow: inset 0 3px 6px rgba(40,70,35,.5), inset 0 -2px 3px rgba(255,255,255,.5); }
      ${S} .pwknob .knob { position: absolute; left: 3px; top: 3px; width: 32px; height: 32px; padding: 0; min-height: 0; border-radius: 50% !important; cursor: pointer; display: flex; align-items: center; justify-content: center; transition: transform .3s cubic-bezier(.3, 1.6, .5, 1); }
      ${S} .pwknob .knob ha-icon { --mdc-icon-size: 16px; }
      ${S} .pwknob.on .knob { transform: translateX(32px); color: #fff !important; background: radial-gradient(circle at 30% 25%, rgba(255,255,255,.7) 0 12%, rgba(255,255,255,0) 40%), var(--cl-coral) !important; }
      ${S} .pwknob.on .knob ha-icon { color: #fff !important; } ${S} .pwknob.pend .knob { animation: claypend .6s ease-in-out infinite alternate; }
      @keyframes claypend { from { filter: brightness(.9); } to { filter: brightness(1.2); } }
      @media (prefers-reduced-motion: reduce) { ${S} *, ${S} *::after { animation: none !important; transition: none !important; } }
      /* ---------- Fire TV badge (0.22): no plate, no frame, just the symbol in the skin's colour with a glow, laid over the original ---------- */
      ${S} .fdot { background: transparent !important; box-shadow: none !important; outline: none !important; border: 0 !important; clip-path: none !important; border-radius: 50% !important; width: 16px; height: 16px; }
      ${S} .fdot ha-icon { --mdc-icon-size: 14px; width: 14px; height: 14px; filter: drop-shadow(0 0 1.5px rgba(0,0,0,.95)) drop-shadow(0 0 3px var(--fdc)); }
      ${S} .fdot.f-unknown { opacity: .8; }
      ${S} .fdot.f-unknown ha-icon { filter: drop-shadow(0 0 1.5px rgba(0,0,0,.9)); }
      ${S} :is(.infoitem, .sbtn) .sample .fdot { background: #14110d !important; width: 20px; height: 20px; }
      ${S} .fdot { --fdc: #ff8a7a; color: #e04a3a !important; }
      ${S} .fdot ha-icon { color: inherit !important; }
      ${S} :is(.key.svc, .appcell.svc) { background: radial-gradient(ellipse at 30% 20%, rgba(255,255,255,.55), transparent 46%), var(--c) !important; border: 0 !important; border-radius: 999px !important; box-shadow: inset -3px -6px 10px rgba(0,0,0,.25), inset 3px 4px 8px rgba(255,255,255,.35), 0 6px 10px rgba(60,80,50,.35) !important; }
      ${S} .appcell.svc.on { box-shadow: inset -3px -6px 10px rgba(0,0,0,.25), inset 3px 4px 8px rgba(255,255,255,.4), 0 0 0 3px color-mix(in srgb, var(--c) 40%, transparent), 0 0 16px 2px color-mix(in srgb, var(--c) 60%, transparent) !important; animation: claywob .5s ease-out 1; }
      ${S} .appcell.svc:active { transform: scale(1.05, .92) translateY(2px); box-shadow: inset 2px 4px 10px rgba(0,0,0,.3), 0 2px 4px rgba(60,80,50,.3) !important; }
      /* ---------- Clay (0.22): volume as a bubble that fills (lighter to redder with the level), imprinted lettering in dents, selected device = selected activity ---------- */
      ${S} .volslider { --cf: color-mix(in srgb, #e4573d calc(var(--v, 0) * 1%), #f7b7a5); }
      ${S} .volslider.h::-webkit-slider-runnable-track { background:
        linear-gradient(180deg, rgba(255,255,255,.55), rgba(255,255,255,0) 42%, rgba(80,10,0,.22)) 0 0 / max(0px, calc(var(--v, 0) * 1% - 15px)) 100% no-repeat,
        radial-gradient(circle 15px at calc(var(--v, 0) * 1% - 15px) 50%, var(--cf) 14.5px, transparent 15px),
        linear-gradient(90deg, #f7b7a5, var(--cf)) 0 0 / max(0px, calc(var(--v, 0) * 1% - 15px)) 100% no-repeat,
        var(--cl-dent); box-shadow: inset 0 4px 7px rgba(40,70,35,.5); }
      ${S} .volslider.v::-webkit-slider-runnable-track { background:
        linear-gradient(90deg, rgba(255,255,255,.55), rgba(255,255,255,0) 42%, rgba(80,10,0,.22)) 0 100% / 100% max(0px, calc(var(--v, 0) * 1% - 15px)) no-repeat,
        radial-gradient(circle 15px at 50% calc(100% - var(--v, 0) * 1% + 15px), var(--cf) 14.5px, transparent 15px),
        linear-gradient(0deg, #f7b7a5, var(--cf)) 0 100% / 100% max(0px, calc(var(--v, 0) * 1% - 15px)) no-repeat,
        var(--cl-dent); box-shadow: inset 4px 0 7px rgba(40,70,35,.5); }
      ${S} .volslider::-moz-range-progress { background: var(--cf); }
      ${on(S, [".key.ghost", ".tile.locked", ".key:disabled", ".actbtn.miss", ".pill.ghost"])}, ${on(S, [".key.ghost *", ".tile.locked *", ".key:disabled *", ".actbtn.miss *", ".pill.ghost *"])} { color: rgba(45,75,40,.6) !important; text-shadow: 0 1px 0 rgba(255,255,255,.6); }
      ${on(S, [".key.ghost ha-icon", ".tile.locked ha-icon", ".key:disabled ha-icon", ".actbtn.miss ha-icon", ".pill.ghost ha-icon"])} { filter: drop-shadow(0 1px 0 rgba(255,255,255,.6)); }
      ${S} .tile.dev.inuse:not(.sel) ha-icon { color: #e0788f !important; }
      ${S} .tile.dev.inuse:not(.sel) { color: var(--hr-text) !important; } ${S} .tile.dev.inuse:not(.sel) :is(span, small) { color: var(--hr-text) !important; }
      ${S} .tile.dev.sel, ${S} .tile.dev.inuse.sel { background: radial-gradient(circle at 30% 22%, rgba(255,255,255,.7) 0 6%, rgba(255,255,255,0) 28%), radial-gradient(circle at 50% 120%, rgba(120,20,5,.4), transparent 60%), var(--cl-coral) !important;
        box-shadow: inset -3px -6px 10px rgba(110,20,5,.4), inset 3px 4px 6px rgba(255,200,190,.6), 0 2px 3px rgba(50,80,40,.35), 0 6px 18px rgba(228,87,61,.45) !important; transform: scale(.98, .95) translateY(2px); }
      ${S} .tile.dev.sel ha-icon, ${S} .tile.dev.sel span, ${S} .tile.dev.sel small { color: #fff !important; }
      /* 0.40: power row without a heading (the symbol says it): switch and Toggle side by side, same height */
      ${S} .rpow .pwlab { display: none !important; }
      ${S} .rpow .pwrow { display: flex; flex-wrap: nowrap; align-items: center; justify-content: flex-start; gap: 14px; padding: 2px 0; }
      ${S} .rpow .pwrow > .pwknob, ${S} .rpow .pwrow > span.pwio { flex: 0 0 auto; grid-column: auto; justify-self: auto; }
      ${S} .rpow .pwrow .key.pwtg { flex: 0 0 auto; width: auto; min-width: 120px; min-height: 46px; height: 46px; flex-direction: row; gap: 8px; padding: 0 16px; margin: 0; }
      ${S} .block.rpow { padding-top: 0; padding-bottom: 0; min-height: 0; }
      ${S} .holdoff.holding { background: radial-gradient(circle at 30% 22%, rgba(255,255,255,.7) 0 6%, rgba(255,255,255,0) 28%), radial-gradient(circle at 50% 120%, rgba(120,20,5,.4), transparent 60%), color-mix(in srgb, var(--cl-coral) calc(var(--p, 0) * 1%), var(--cl-green)) !important;
        transform: scale(.97, .92) translateY(4px); }
      ${S} .holdoff.holding ha-icon { color: color-mix(in srgb, #fff calc(var(--p, 0) * 1%), var(--hr-text)) !important; }
      ${S} .holdoff.fired { background: radial-gradient(circle at 30% 22%, rgba(255,255,255,.7) 0 6%, rgba(255,255,255,0) 28%), var(--cl-coral) !important; } ${S} .holdoff.fired ha-icon { color: #fff !important; }
      ${S} .tile.holdsw::after, ${S} .tile.locked::after, ${S} .actbtn.holding::after { background: color-mix(in srgb, var(--cl-coral) 85%, transparent); border-radius: inherit; }
      /* clay: the round ends need more room for symbol and name */
      ${S} .profrow { padding-left: 18px; padding-right: 18px; }
      /* red, green, yellow and blue keys stay recognisable in every skin: full colour in clay, restrained in the single-colour skins */
      ${S} .key.color.red { --cc: #d9453a; } ${S} .key.color.green { --cc: #3f9e4d; } ${S} .key.color.yellow { --cc: #e8bf2c; } ${S} .key.color.blue { --cc: #3579cf; }
      ${S} .key.color:not(.ghost):not(:disabled):not(.locked) { background: radial-gradient(ellipse at 30% 20%, rgba(255,255,255,.55), transparent 46%), var(--cc) !important; }
      /* ---------- time block and security card (0.43): lettering pressed into the clay ---------- */
      ${S} :is(.ztl b, .wtitle) { text-shadow: 0 1px 0 rgba(255,255,255,.75), 0 -1px 1px rgba(40,70,35,.4); }
      ${S}.sec .etitle, ${S} .secstate :is(b, button) { color: #3d5a38 !important; text-shadow: 0 1px 0 rgba(255,255,255,.75), 0 -1px 1px rgba(40,70,35,.4); }
      ${S} .secstate { border: 0; box-shadow: inset 0 4px 8px rgba(40,70,35,.4), inset 0 -2px 3px rgba(255,255,255,.55); }
      ${S} :is(.secinfo, .secstate, .cmain, .shead) > ha-icon { color: #3d5a38 !important; filter: drop-shadow(0 1px 0 rgba(255,255,255,.75)); }
      ${S} .hubwarn.tnote { background: #c4d9bb !important; border: 0; box-shadow: 0 8px 18px rgba(40,70,35,.45), inset 0 2px 3px rgba(255,255,255,.7); border-radius: 18px; } ${S} .hubwarn.tnote ha-icon { color: var(--hr-text) !important; }
`;

// Skin "glass" (Glas): dark acrylic plates that light from behind, three light styles (classes gl-a / gl-b / gl-c).
// Loaded only while the skin is shown (style-layers.js); the colours are in ../skins.js. Every selector starts with S.
import { PRESSED, ACTIVE, SEL, PRIMARY, on, SURF, FIELD, BTN } from "./kit.js";

const S = 'ha-card[data-skin="glass"]';
const onNot = (base, list, not) => list.map((s) => `${base} ${s}:where(${not})`).join(", ");

// Lit plate: a lamp sits behind the plate at an uneven spot (--lx/--ly) and lights it from there. k = strength of the lamp per light style.
const SPOT = "radial-gradient(ellipse 55% 140% at var(--lx, 50%) var(--ly, 50%), color-mix(in srgb, color-mix(in srgb, var(--gc) 85%, #fff) calc(var(--k) * 1%), transparent) 0, color-mix(in srgb, var(--gc) calc(var(--k) * .6%), transparent) 45%, color-mix(in srgb, var(--gc) calc(var(--k) * .15%), transparent) 100%)";
const SHEEN = "linear-gradient(180deg, rgba(255,255,255,.14), transparent 45%)";
const lit = (list, kA, kB, kC, tone) => {
  const l = list.join(", ");
  const mid = "color: color-mix(in srgb, var(--gc) 35%, #fff) !important;";
  const textA = tone === "press" ? "color: var(--gi) !important; text-shadow: none;" : tone === "sel" ? "color: #fff !important; text-shadow: 0 0 8px #fff;" : `${mid} text-shadow: none;`;
  // B: the lettering glows in the function colour; C: light lettering with a coloured halo
  const textB = tone === "belong" ? `${mid} text-shadow: 0 0 6px color-mix(in srgb, var(--gc) 70%, transparent);` : "color: color-mix(in srgb, var(--gc) 70%, #fff) !important; text-shadow: 0 0 4px var(--gc), 0 0 16px var(--gc), 0 0 34px var(--gc);";
  const textC = tone === "belong" ? `${mid} text-shadow: 0 0 6px color-mix(in srgb, var(--gc) 70%, transparent);` : "color: color-mix(in srgb, var(--gc) 25%, #fff) !important; text-shadow: 0 0 5px #fff, 0 0 18px var(--gc), 0 0 34px var(--gc);";
  return `
      ${on(S, list)} { background: ${SPOT}, ${SHEEN}, var(--gl-base) !important; border-color: color-mix(in srgb, var(--gc) 55%, transparent) !important; border-top-color: rgba(255,255,255,${tone === "belong" ? ".5" : ".85"}) !important;
        box-shadow: inset 0 0 ${tone === "belong" ? 22 : 18}px color-mix(in srgb, var(--gc) ${tone === "belong" ? 14 : 30}%, ${tone === "belong" ? "transparent" : "rgba(255,255,255,.4)"}), 0 0 ${tone === "belong" ? 14 : 42}px ${tone === "belong" ? 0 : 3}px color-mix(in srgb, var(--gc) ${tone === "belong" ? 24 : 75}%, transparent), 0 4px 8px rgba(0,0,0,.45) !important; ${tone === "press" ? "transition: none !important;" : ""} }
      ${S}.gl-a :is(${l}) { --k: ${kA}; ${textA} } ${S}.gl-b :is(${l}) { --k: ${kB}; ${textB} } ${S}.gl-c :is(${l}) { --k: ${kC}; ${textC} }
      ${S}.gl-b :is(${l}) ha-icon, ${S}.gl-c :is(${l}) ha-icon { filter: drop-shadow(0 0 4px var(--gc)); } ${S} :is(${l}) ha-icon { color: inherit !important; }`;
};

// Volume: ten lamps behind the glass; lamp i is lit from level 10*i, colours run from calm green to warm red
const LAMPS = ["#35f08a", "#5ae87a", "#8ee068", "#c4dc55", "#e8cf4a", "#ffbd47", "#ffa24a", "#ff864c", "#ff6a50", "#ff5a4a"];
const lamps = (vertical) => LAMPS.map((c, i) => {
  const at = vertical ? `50% ${100 - (5 + 10 * i)}%` : `${5 + 10 * i}% 50%`;
  const p = `calc(clamp(0, (var(--v, 0) - ${10 * i}) * 10, 100) * .72%)`;
  return `radial-gradient(circle 46px at ${at}, color-mix(in srgb, #fff ${p}, transparent) 0 2px, color-mix(in srgb, ${c} ${p}, transparent) 3px 5px, color-mix(in srgb, ${c} calc(${p} * .7), transparent) 9px, color-mix(in srgb, ${c} calc(${p} * .3), transparent) 24px, transparent 46px)`;
}).join(", ");
const LAMPS_H = lamps(false);
const LAMPS_V = lamps(true);

export const css = `
      ${S} .stchip { --st-bg: #0d1210; --st-fg: #c4d2c9; --st-bd: #5d6b63; border-radius: 3px; }
      ${S} .stchip.st-ok { --st-bg: #04220d; --st-fg: #6dffa0; --st-bd: #25b552; } ${S} .stchip.st-warn { --st-bg: #241800; --st-fg: #ffc857; --st-bd: #b07d0a; } ${S} .stchip.st-err { --st-bg: #2c0907; --st-fg: #ff9588; --st-bd: #c33f31; }
      /* security card chips: the whole plate carries the look and the selection, the inner span only holds the text */
      /* (the card itself carries the class "sec", so the selector is ha-card[...].sec, not a descendant) */
      ${S}.sec .fchip span { background: transparent !important; color: inherit !important; border-radius: inherit; box-shadow: none; }
      ${S} { --hint-bg: rgba(14,20,26,.94); --hint-fg: #e8eef2; --hint-bd: 1px solid rgba(255,255,255,.3); --hint-r: 2px; --hint-sh: 0 0 10px rgba(255,255,255,.15); }
      /* ---------- Glas: dark acrylic plates, a lamp behind each plate lights it from an uneven spot ---------- */
      ${S} { --gl-green: #35f08a; --gl-blue: #4aa8ff; --gl-red: #ff6a5a; --gl-amber: #ffb340; --gl-violet: #9b7bff; --gl-rest: #aab6bf; --gl-base: rgba(14,20,26,.78); --gc: var(--gl-press, var(--gl-blue)); --gi: #fff; --k: 0;
        font-family: "Segoe UI", Roboto, Arial, sans-serif; background-color: #07090c; background-image: radial-gradient(ellipse at 50% 0, #1a2028, #07090c 70%); color: var(--hr-text); }
      ${S}.ga-cyan { --gl-violet: #2fd8e8; --gl-acc: #a9f1f8; --gl-onacc: #06282c; } ${S}.ga-pink { --gl-violet: #ff5fd2; --gl-acc: #ffc4ee; --gl-onacc: #33102b; } ${S}.ga-amber { --gl-violet: #ffb340; --gl-acc: #ffd9a0; --gl-onacc: #2e1d00; }
      ${S}.gp-white { --gl-press: #cfe4ff; } ${S}.gp-warm { --gl-press: #ffe9c4; }
      ${S} * { backdrop-filter: none; }
      /* background (setting): black (default), black with fine carbon weave, aluminium, circuit board */
      ${S}.gb-carbon { background-image: repeating-linear-gradient(45deg, rgba(255,255,255,.035) 0 2px, transparent 2px 5px), repeating-linear-gradient(-45deg, rgba(255,255,255,.025) 0 2px, transparent 2px 5px), radial-gradient(ellipse at 50% 0, #1a2028, #07090c 70%); --gl-base: rgba(14,20,26,.66); }
      ${S}.gb-alu { background-image: repeating-linear-gradient(90deg, rgba(255,255,255,.05) 0 1px, rgba(0,0,0,.05) 1px 3px), linear-gradient(180deg, #6a737c, #3b4249 40%, #555e67 60%, #2a3036); --gl-base: rgba(14,20,26,.62); }
      ${S}.gb-board { background-color: #0b3a2c; background-image: repeating-linear-gradient(0deg, rgba(255,214,120,.09) 0 1px, transparent 1px 16px), repeating-linear-gradient(90deg, rgba(255,214,120,.07) 0 1px, transparent 1px 22px), radial-gradient(circle at 20% 30%, rgba(255,214,120,.1) 0 2px, transparent 3px), linear-gradient(135deg, #0e4a38, #072a20); background-size: auto, auto, 44px 44px, auto; --gl-base: rgba(8,20,18,.68); }
      /* where the lamp sits behind each plate (uneven, stable per position) */
      ${S} :is(.key, .tile, .actbtn, .kk, .pill, .chip, .d, .hint-row, .etabs button, .favkind button):nth-child(6n+1) { --lx: 22%; --ly: 40%; } ${S} :is(.key, .tile, .actbtn, .kk, .pill, .chip, .d, .hint-row, .etabs button, .favkind button):nth-child(6n+2) { --lx: 70%; --ly: 60%; }
      ${S} :is(.key, .tile, .actbtn, .kk, .pill, .chip, .d, .hint-row, .etabs button, .favkind button):nth-child(6n+3) { --lx: 40%; --ly: 30%; } ${S} :is(.key, .tile, .actbtn, .kk, .pill, .chip, .d, .hint-row, .etabs button, .favkind button):nth-child(6n+4) { --lx: 78%; --ly: 45%; }
      ${S} :is(.key, .tile, .actbtn, .kk, .pill, .chip, .d, .hint-row, .etabs button, .favkind button):nth-child(6n+5) { --lx: 30%; --ly: 65%; } ${S} :is(.key, .tile, .actbtn, .kk, .pill, .chip, .d, .hint-row, .etabs button, .favkind button):nth-child(6n) { --lx: 60%; --ly: 35%; }
      /* function colours: green = OK / play / confirm, blue = navigation, red = off / stop, violet = running / selected, amber = hint */
      ${S} .key[data-cmd*="Ok"], ${S} .key[data-cmd*="Select"], ${S} .key[data-cmd*="Play"], ${S} .key[data-cmd*="Enter"], ${S} .d.ok, ${S} .pbtn.pri { --gc: var(--gl-green); --gi: #05261a; }
      ${S} .key[data-cmd*="Power"], ${S} .key[data-cmd*="Stop"], ${S} .key[data-cmd*="Record"], ${S} .key.pon, ${S} .key.warn, ${S} .tile.off, ${S} .editdone.warn { --gc: var(--gl-red); --gi: #fff; }
      ${S} .tile:not(.dev), ${S} .actbtn, ${S} .tile.dev.inuse, ${S} .tile.dev.sel, ${S} .key.sel, ${S} .mini.sel, ${S} .etabs button, ${S} .favkind button, ${S} .hubtabs button.sel .ico { --gc: var(--gac, var(--gl-violet)); --gi: #fff; }
      ${S} .tile.off { --gc: var(--gl-red); }
      ${on(S, PRIMARY)} { --gc: var(--gl-green); --gi: #05261a; }
      ${S} .hint-row.r { --gc: var(--gl-red); --gi: #fff; } ${S} .hint-row.o { --gc: var(--gl-amber); --gi: #2a1700; } ${S} .hint-row.b { --gc: var(--gl-blue); --gi: #fff; }
      /* the resting plate: dark, half transparent, light edge on top, light grey lettering; after a press the light fades out over a second */
      ${onNot(S, [".key", ".kk", ".pill", ".chip", ".d", ".actbtn", ".tile", ".ib", ".hubtabs .ico", ".linkbar", ".hint-row", ".helpbtn", ...BTN], ":not(.ghost):not(.svc)")} {
        border: 1px solid rgba(255,255,255,.2) !important; border-top: 2px solid rgba(255,255,255,.55) !important; border-radius: 2px !important; background: ${SHEEN}, var(--gl-base) !important; color: var(--hr-text);
        box-shadow: 0 4px 8px rgba(0,0,0,.45) !important; transition: box-shadow 1s ease-out, text-shadow 1s ease-out, color 1s ease-out, border-color 1s ease-out; }
      ${S} .key:not(.ghost):not(.svc), ${S} .kk, ${S} .pill, ${S} .chip, ${S} .d, ${S} .actbtn, ${S} .tile { color: var(--gl-rest); }
      ${S} .key ha-icon, ${S} .kk ha-icon, ${S} .pill ha-icon, ${S} .chip ha-icon, ${S} .d ha-icon, ${S} .actbtn ha-icon, ${S} .tile ha-icon, ${S} .tile.dev ha-icon, ${S} .colorful .cell ha-icon, ${S} .colorful .rocker .rk ha-icon, ${S} .colorful .power .key ha-icon { color: inherit !important; }
      ${S} .tile.off ha-icon { color: var(--gl-red) !important; }
      ${S} .key.ghost, ${S} .dpad, ${S} .rocker { background: none !important; box-shadow: none !important; border-color: transparent !important; }
      ${S} .dpad::before, ${S} .dpad::after { display: none; }
      ${S} .tile, ${S} .actbtn { position: relative; }
      ${S} .color.red { border-bottom: 3px solid var(--gl-red) !important; } ${S} .color.green { border-bottom: 3px solid var(--gl-green) !important; } ${S} .color.yellow { border-bottom: 3px solid var(--gl-amber) !important; } ${S} .color.blue { border-bottom: 3px solid var(--gl-blue) !important; }
      ${S} .tile:active, ${S} .tile.on { transform: none; }
      ${S} .tile.locked, ${S} .key:disabled, ${S} .actbtn.miss { opacity: .55; }
      /* unavailable = fine crack in the glass; locked = the same crack and a darker plate (no lock symbol) */
      ${S} :is(.tile.locked, .key:disabled, .actbtn.miss, .key.locked, .appcell.locked) { position: relative; overflow: hidden; }
      ${S} :is(.tile.locked, .key:disabled, .actbtn.miss, .key.locked, .appcell.locked)::before { content: ""; position: absolute; inset: 0; z-index: 1; pointer-events: none; background: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 40' preserveAspectRatio='none'%3E%3Cpath d='M78 0 L70 9 L74 15 L62 24 L66 28 L54 40 M70 9 L58 8 L50 14 M74 15 L86 18 L92 26 M62 24 L50 26' fill='none' stroke='rgba(255,255,255,.65)' stroke-width='.7' stroke-linejoin='bevel'/%3E%3C/svg%3E") center / 100% 100% no-repeat; }
      ${S} :is(.tile.locked:not(.offline), .key.locked, .appcell.locked) { filter: brightness(.72); opacity: .8; }
      ${S} .lockic { display: none; }
      /* three levels: rest, belongs to the running activity (weak), selected (bright); pressed is strongest and fades out after release */
      ${lit(ACTIVE, 45, 8, 32, "belong")}
      ${lit(SEL, 100, 14, 56, "sel")}
      ${lit(PRESSED, 95, 18, 62, "press")}
      ${lit(PRIMARY, 34, 6, 26, "belong")}
      ${S} .tile.going { outline: none; --pr-t: none; --pr-f: brightness(1.7); }   /* starting: glass does not move, its light swells as when pressed */
      /* hint and info lines: the whole plate lights in the colour of the message */
      ${S} .hint-row { padding: 8px 10px; --k: 36; background: ${SPOT}, ${SHEEN}, var(--gl-base) !important; border-color: color-mix(in srgb, var(--gc) 55%, transparent) !important; }
      ${S}.gl-a .hint-row { --k: 60; } ${S}.gl-b .hint-row { --k: 16; } ${S}.gl-c .hint-row { --k: 38; }
      ${S}.gl-a .hint-row, ${S}.gl-a .hint-row > ha-icon { color: var(--gi) !important; } ${S}.gl-b .hint-row, ${S}.gl-b .hint-row > ha-icon { color: color-mix(in srgb, var(--gc) 70%, #fff) !important; text-shadow: 0 0 3px var(--gc), 0 0 10px var(--gc); }
      ${S}.gl-c .hint-row, ${S}.gl-c .hint-row > ha-icon { color: color-mix(in srgb, var(--gc) 25%, #fff) !important; text-shadow: 0 0 5px var(--gc), 0 0 12px var(--gc); }
      ${S} .hint-row button { border-radius: 2px; background: rgba(255,255,255,.14); color: inherit; border: 1px solid rgba(255,255,255,.35); }
      /* device page: no squares or dots, only light (belongs = weak violet, shown = bright violet) */
      ${S} .tile.dev.inuse::after, ${S} .tile.dev.inuse::before, ${S} .tile.dev.sel::after, ${S} .tile.dev.sel::before { display: none; }
      /* plain surfaces, fields, tabs and buttons of the settings, the profile window, hints and info tables: the same square plate */
      ${on(S, SURF)} { border: 1px solid rgba(255,255,255,.18) !important; border-top: 2px solid rgba(255,255,255,.4) !important; border-radius: 2px !important; background: ${SHEEN}, var(--gl-base) !important; color: var(--hr-text); box-shadow: 0 4px 8px rgba(0,0,0,.35); }
      ${S} .kbar { background: linear-gradient(180deg, rgba(255,255,255,.06), rgba(255,255,255,0) 40%), #0c1117 !important; backdrop-filter: none !important; -webkit-backdrop-filter: none !important; }
      ${on(S, [".win", ".helpbox", ".infopanel", ".hmenu"])} { background: ${SHEEN}, #0e1419 !important; }
      ${on(S, FIELD)} { border: 1px solid rgba(255,255,255,.24) !important; border-radius: 2px !important; background: rgba(6,9,12,.72) !important; color: var(--hr-text); color-scheme: dark; box-shadow: inset 0 2px 5px rgba(0,0,0,.5); }
      ${S} select option, ${S} select optgroup { background-color: #12181e; color: var(--hr-text); }
      ${S} .etabs button.sel, ${S} .favkind button.sel { font-weight: 700; }
      ${S} :is(.pbadge, .gbadge, .fdot, .sdot, .dmark, .badge) { border-radius: 2px !important; }
      ${S} :is(.pbadge, .gbadge) { background: var(--gl-base); border: 1px solid rgba(255,255,255,.3); }
      ${S} .editbar select, ${S} .irow.prow select, ${S} .hlink select { border-radius: 2px; }
      /* hold ("all off"): the whole plate brightens from within, no rising bar */
      ${S} .tile.holdsw::after, ${S} .tile.locked::after { transform: none !important; opacity: 0; background: color-mix(in srgb, var(--gl-red) 70%, transparent) !important; transition: opacity .7s linear; }
      ${S} .tile.holdsw.holding::after, ${S} .tile.locked.holding::after { opacity: 1; }
      ${S} .actbtn.holding::after { transform: none !important; opacity: 0; background: color-mix(in srgb, var(--gl-red) 70%, transparent) !important; animation: glhold .7s linear 1 forwards !important; }
      @keyframes glhold { from { opacity: 0; } to { opacity: 1; } }
      /* header: plates with large white, softly glowing symbols */
      ${S} .hubtabs button { border-radius: 2px; background: none; }
      @container (min-width: 760px) { ${S} .setl .hubrow.cur { box-shadow: 0 0 18px color-mix(in srgb, var(--hr-accent) 70%, transparent), inset 0 0 22px color-mix(in srgb, var(--hr-accent) 55%, transparent) !important; } }
      ${S} .hubtabs .ico { width: 36px; height: 36px; }
      ${S} .hubtabs ha-icon, ${S} .ib ha-icon { --mdc-icon-size: 22px; color: #fff; filter: drop-shadow(0 0 4px rgba(255,255,255,.7)); }
      ${S} .ib { color: #fff; }
      ${S} .ib.gear[class*="sev-"] ha-icon { color: var(--gc, #fff); }
      /* Ja/Nein: a plate that lights red or green, no symbol, no sliding */
      ${S} .sw i { border-radius: 2px; --gc: var(--gl-red); --k: 55; background: ${SPOT}, var(--gl-base); border: 1px solid color-mix(in srgb, var(--gc) 60%, transparent); box-shadow: 0 0 10px color-mix(in srgb, var(--gc) 30%, transparent); transition: box-shadow .4s ease-out; }
      ${S} .sw i::after { display: none !important; }
      ${S} .sw input:checked + i { --gc: var(--gl-green); animation: glflash .35s ease-out 1; }
      @keyframes glflash { 0% { filter: brightness(1.9); } 100% { filter: none; } }
      /* volume: ten lamps behind the glass, soft overlapping halos; colour from calm green to warm red */
      ${S} .volslider { -webkit-appearance: none; appearance: none; background: transparent; accent-color: var(--gl-green); }
      ${S} .volslider.h::-webkit-slider-runnable-track { height: 52px; border-radius: 2px; border: 1px solid rgba(255,255,255,.3); border-top: 2px solid rgba(255,255,255,.6); background: ${LAMPS_H}, linear-gradient(180deg, rgba(255,255,255,.12), transparent 50%), rgba(8,12,16,.78); overflow: hidden; }
      ${S} .volslider.v::-webkit-slider-runnable-track { width: 100%; border-radius: 2px; border: 1px solid rgba(255,255,255,.3); background: ${LAMPS_V}, rgba(8,12,16,.78); }
      ${S} .volslider::-webkit-slider-thumb { -webkit-appearance: none; background: rgba(255,255,255,.55); box-shadow: 0 0 6px #fff; border-radius: 0; }
      ${S} .volslider.h::-webkit-slider-thumb { width: 3px; height: 52px; } ${S} .volslider.v::-webkit-slider-thumb { height: 3px; width: 44px; }
      ${S} .volslider.h::-moz-range-track { height: 52px; border-radius: 2px; background: ${LAMPS_H}, rgba(8,12,16,.78); border: 1px solid rgba(255,255,255,.3); }
      ${S} .volslider.v::-moz-range-track { border-radius: 2px; background: ${LAMPS_V}, rgba(8,12,16,.78); border: 1px solid rgba(255,255,255,.3); }
      ${S} .volslider::-moz-range-thumb { background: rgba(255,255,255,.55); border: none; border-radius: 0; width: 3px; height: 52px; }
      /* device with a known power state: one plate that is red (off) or green (on), no symbol */
      ${S} .rpow .pwrow { display: flex; align-items: center; gap: 14px; padding: 8px 6px; } ${S} .pwlab { flex: 1; min-width: 0; color: var(--gl-rest); font-weight: 600; }
      ${S} .pwio { display: flex; gap: 10px; } ${S} .key.pwio { width: 52px; min-height: 44px; flex-direction: column; gap: 1px; padding: 0; }
      ${S} .pwknob { flex: none; width: 68px; height: 44px; position: relative; }
      ${S} .pwknob .knob { --gc: var(--gl-red); --k: 55; width: 100%; height: 100%; padding: 0; cursor: pointer; display: flex; align-items: center; justify-content: center; border-radius: 2px; background: ${SPOT}, var(--gl-base); border: 1px solid color-mix(in srgb, var(--gc) 60%, transparent); box-shadow: 0 0 10px color-mix(in srgb, var(--gc) 30%, transparent); transition: box-shadow .4s ease-out; }
      ${S} .pwknob.on .knob { --gc: var(--gl-green); }
      ${S} .pwknob .knob ha-icon { display: none; } ${S} .pwknob.pend .knob { animation: glpend .6s ease-in-out infinite alternate; }
      @keyframes glpend { from { filter: brightness(.8); } to { filter: brightness(1.6); } }
      @media (prefers-reduced-motion: reduce) { ${S} *, ${S} *::after { animation: none !important; transition: none !important; } }
      /* ---------- Fire TV badge (0.22): no plate, no frame, just the symbol in the skin's colour with a glow, laid over the original ---------- */
      ${S} .fdot { background: transparent !important; box-shadow: none !important; outline: none !important; border: 0 !important; clip-path: none !important; border-radius: 50% !important; width: 16px; height: 16px; }
      ${S} .fdot ha-icon { --mdc-icon-size: 14px; width: 14px; height: 14px; filter: drop-shadow(0 0 1.5px rgba(0,0,0,.95)) drop-shadow(0 0 3px var(--fdc)); }
      ${S} .fdot.f-unknown { opacity: .8; }
      ${S} .fdot.f-unknown ha-icon { filter: drop-shadow(0 0 1.5px rgba(0,0,0,.9)); }
      ${S} :is(.infoitem, .sbtn) .sample .fdot { background: #14110d !important; width: 20px; height: 20px; }
      ${S} .fdot { --fdc: #8ff0ff; color: #bff6ff !important; }
      ${S} .fdot ha-icon { color: inherit !important; }
      /* ---------- Fire TV app keys (0.22): Glass = glass plate lit from behind in the brand colour, Clay = glossy bubble in the brand colour ---------- */
      ${S} :is(.key.svc, .appcell.svc) { background: radial-gradient(130% 150% at 50% -10%, color-mix(in srgb, var(--c) 16%, transparent), color-mix(in srgb, var(--c) 6%, #0b0e14) 72%), rgba(14,20,26,.8) !important; border: 0 !important; border-radius: 2px !important; box-shadow: inset 0 1px 0 rgba(255,255,255,.14), inset 0 0 0 1px color-mix(in srgb, var(--c) 24%, transparent) !important; color: color-mix(in srgb, var(--c) 55%, #8a949c) !important; text-shadow: none; transition: box-shadow 1s, background 1s; position: relative; overflow: hidden; }
      ${S} :is(.key.svc, .appcell.svc) :is(b, small, span, ha-icon) { color: inherit !important; }
      ${S} .appcell.svc.on, ${S} :is(.key.svc, .appcell.svc):active { background: radial-gradient(130% 150% at 50% -10%, color-mix(in srgb, var(--c) 85%, transparent), color-mix(in srgb, var(--c) 30%, #0b0e14) 72%), #0b0e14 !important; box-shadow: inset 0 1px 0 rgba(255,255,255,.3), inset 0 0 0 1px color-mix(in srgb, var(--c) 60%, transparent), 0 0 20px 2px color-mix(in srgb, var(--c) 55%, transparent) !important; color: #fff !important; }
      ${S} .appcell.svc.on, ${S} :is(.key.svc, .appcell.svc):active { text-shadow: 0 0 6px color-mix(in srgb, var(--c) 70%, transparent); }
      ${S} .appcell.svc.on::after { content: ""; position: absolute; inset: 0; background: linear-gradient(105deg, transparent 35%, rgba(255,255,255,.28) 50%, transparent 65%); transform: translateX(-100%); animation: glsheen 3.6s ease-in-out infinite; pointer-events: none; }
      @keyframes glsheen { 0%, 55% { transform: translateX(-100%); } 100% { transform: translateX(100%); } }
      /* 0.40: power row without a heading (the symbol says it): switch and Toggle side by side, same height */
      ${S} .rpow .pwlab { display: none !important; }
      ${S} .rpow .pwrow { display: flex; flex-wrap: nowrap; align-items: center; justify-content: flex-start; gap: 14px; padding: 2px 0; }
      ${S} .rpow .pwrow > .pwknob, ${S} .rpow .pwrow > span.pwio { flex: 0 0 auto; grid-column: auto; justify-self: auto; }
      ${S} .rpow .pwrow .key.pwtg { flex: 0 0 auto; width: auto; min-width: 120px; min-height: 46px; height: 46px; flex-direction: row; gap: 8px; padding: 0 16px; margin: 0; }
      ${S} .block.rpow { padding-top: 0; padding-bottom: 0; min-height: 0; }
      /* ---------- Softer hold effects (0.23): no ring round the symbol; the whole key turns red step by step / the backlight grows ---------- */
      ${S} .holdoff.holding { --gc: var(--gl-red); --k: calc(var(--p, 0) * .85); background: ${SPOT}, ${SHEEN}, var(--gl-base) !important; color: color-mix(in srgb, #fff calc(var(--p, 0) * 1%), var(--gl-rest)) !important;
        border-color: color-mix(in srgb, var(--gl-red) calc(var(--p, 0) * .6%), rgba(255,255,255,.2)) !important;
        box-shadow: inset 0 0 calc(var(--p, 0) * .3px) color-mix(in srgb, var(--gl-red) calc(var(--p, 0) * .4%), transparent), 0 0 calc(var(--p, 0) * .5px) color-mix(in srgb, var(--gl-red) calc(var(--p, 0) * .8%), transparent) !important; }
      ${S} .holdoff.holding ha-icon { color: color-mix(in srgb, #fff calc(var(--p, 0) * 1%), var(--gl-red)) !important; }
      ${S} .holdoff.fired { --gc: var(--gl-red); --k: 85; background: ${SPOT}, ${SHEEN}, var(--gl-base) !important; box-shadow: inset 0 0 26px color-mix(in srgb, var(--gl-red) 40%, transparent), 0 0 40px color-mix(in srgb, var(--gl-red) 80%, transparent) !important; }
      ${S} .holdoff.fired ha-icon { color: #fff !important; }
      /* ---------- time block and security card (0.43): the light comes through the lettering ---------- */
      ${S} .offin { color: color-mix(in srgb, var(--gl-red) 45%, #fff) !important; text-shadow: 0 0 5px var(--gl-red), 0 0 14px var(--gl-red); }
      ${S} .tile.off.trn { background: radial-gradient(ellipse 60% 120% at 40% 40%, color-mix(in srgb, var(--gl-red) 26%, transparent), transparent 100%), linear-gradient(180deg, rgba(255,255,255,.12), transparent 45%), var(--gl-base) !important; border-color: color-mix(in srgb, var(--gl-red) 45%, transparent) !important; }
      ${S} .ztl { --gc: var(--gl-red); } ${S} .ztl.zt-rel { --gc: var(--gl-violet); }
      ${S} .ztl b { color: color-mix(in srgb, var(--gc) 45%, #fff) !important; text-shadow: 0 0 5px var(--gc), 0 0 16px var(--gc), 0 0 30px var(--gc); }
      ${S} .ztl span { color: color-mix(in srgb, var(--gc) 45%, #aab6bf) !important; text-shadow: 0 0 7px color-mix(in srgb, var(--gc) 70%, transparent); }
      ${S} .offb.trn ha-icon { color: color-mix(in srgb, var(--gl-red) 60%, #fff) !important; filter: drop-shadow(0 0 4px var(--gl-red)) drop-shadow(0 0 9px var(--gl-red)) !important; }
      ${S} .hubwarn.tnote { background: linear-gradient(180deg, rgba(255,255,255,.12), transparent 45%), #0e1419 !important; } ${S} .hubwarn.tnote > ha-icon { color: color-mix(in srgb, var(--gl-red) 60%, #fff) !important; filter: drop-shadow(0 0 5px var(--gl-red)); }
      ${S} :is(.zt, .tnote) .pbtn, ${S}.sec .esec .pbtn { border: 1px solid color-mix(in srgb, var(--hr-text) 26%, transparent) !important; } ${S} :is(.zt, .tnote) .pbtn :is(ha-icon, span) { color: #c9d3da !important; }
      ${S}.sec .fchip:has(input:checked) { --gc: var(--gl-violet) !important; }
      ${S} .secstate.s-on b { color: color-mix(in srgb, var(--gl-red) 45%, #fff); text-shadow: 0 0 5px var(--gl-red), 0 0 14px var(--gl-red); } ${S} .secstate.s-on ha-icon { filter: drop-shadow(0 0 5px var(--gl-red)); }
      ${S} .secstate.s-free b { color: color-mix(in srgb, var(--gl-violet) 45%, #fff); text-shadow: 0 0 5px var(--gl-violet), 0 0 14px var(--gl-violet); }
`;

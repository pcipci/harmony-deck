// Skin "pebble" (Kiesel): grey river stones with irregular shapes, carved hollows, water in the volume groove, painted symbols.
// Loaded only while the skin is shown (style-layers.js); the colours are in ../skins.js. Every selector starts with S.
import { PRESSED, ACTIVE, SEL, PRIMARY, on, SURF, FIELD, BTN } from "./kit.js";

const S = 'ha-card[data-skin="pebble"]';

// Paint filter for the symbols and names: wavy edge, stone shows through in tiny spots (small symbols keep it low so they stay readable).
export const PEBBLE_DEFS = `<svg class="pebdefs" width="0" height="0" aria-hidden="true" style="position:absolute;width:0;height:0"><defs>
  <filter id="kiPaint" x="-15%" y="-15%" width="130%" height="130%"><feTurbulence type="fractalNoise" baseFrequency=".09" numOctaves="2" seed="3" result="w"/><feDisplacementMap in="SourceGraphic" in2="w" scale="1.6" result="d"/><feTurbulence type="fractalNoise" baseFrequency=".5" numOctaves="3" seed="8" result="g"/><feColorMatrix in="g" type="matrix" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 5 0 0 0 -.8" result="m"/><feComposite in="d" in2="m" operator="in"/></filter>
  <filter id="kiPaintS" x="-5%" y="-10%" width="110%" height="120%"><feTurbulence type="fractalNoise" baseFrequency=".12" numOctaves="2" seed="5" result="w"/><feDisplacementMap in="SourceGraphic" in2="w" scale="1" result="d"/><feTurbulence type="fractalNoise" baseFrequency=".6" numOctaves="2" seed="9" result="g"/><feColorMatrix in="g" type="matrix" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 4 0 0 0 -.2" result="m"/><feComposite in="d" in2="m" operator="in"/></filter>
  <filter id="kiPaintL" x="-10%" y="-10%" width="120%" height="120%"><feTurbulence type="fractalNoise" baseFrequency=".07" numOctaves="2" seed="3" result="w"/><feDisplacementMap in="SourceGraphic" in2="w" scale="2.4" result="d"/><feTurbulence type="fractalNoise" baseFrequency=".45" numOctaves="3" seed="8" result="g"/><feColorMatrix in="g" type="matrix" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 5 0 0 0 -.9" result="m"/><feComposite in="d" in2="m" operator="in"/></filter>
  <filter id="kiPaintX" x="-15%" y="-15%" width="130%" height="130%"><feTurbulence type="fractalNoise" baseFrequency=".09" numOctaves="2" seed="3" result="w"/><feDisplacementMap in="SourceGraphic" in2="w" scale="1.1" result="d"/><feTurbulence type="fractalNoise" baseFrequency=".5" numOctaves="3" seed="8" result="g"/><feColorMatrix in="g" type="matrix" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 5 0 0 0 -.35" result="m"/><feComposite in="d" in2="m" operator="in"/></filter>
  <filter id="kiPaintXS" x="-5%" y="-10%" width="110%" height="120%"><feTurbulence type="fractalNoise" baseFrequency=".12" numOctaves="2" seed="5" result="w"/><feDisplacementMap in="SourceGraphic" in2="w" scale=".6" result="d"/><feTurbulence type="fractalNoise" baseFrequency=".6" numOctaves="2" seed="9" result="g"/><feColorMatrix in="g" type="matrix" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 4 0 0 0 .15" result="m"/><feComposite in="d" in2="m" operator="in"/></filter>
  <filter id="kiPaintXL" x="-10%" y="-10%" width="120%" height="120%"><feTurbulence type="fractalNoise" baseFrequency=".07" numOctaves="2" seed="3" result="w"/><feDisplacementMap in="SourceGraphic" in2="w" scale="1.5" result="d"/><feTurbulence type="fractalNoise" baseFrequency=".45" numOctaves="3" seed="8" result="g"/><feColorMatrix in="g" type="matrix" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 5 0 0 0 -.45" result="m"/><feComposite in="d" in2="m" operator="in"/></filter>
  <filter id="kiPaintN"><feOffset dx="0" dy="0"/></filter>
</defs></svg>`;

// Brush marks on the painted Fire TV stones (0.30): a few short broad strokes of the bare stone showing through, at varying angles and places per stone.
const MARKS = [
  [[10, 18, 62, 26, 7], [30, 44, 88, 34, 5], [48, 8, 70, 14, 4]],
  [[8, 38, 46, 20, 6], [38, 52, 92, 46, 7], [58, 12, 86, 24, 5]],
  [[16, 12, 80, 22, 5], [6, 30, 40, 48, 6], [56, 40, 94, 28, 7]],
];
const marks = (k, op) => `url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 62' preserveAspectRatio='none'><g stroke='%23c9cdce' stroke-linecap='round' fill='none' opacity='${op}'>${MARKS[k].map(([x1, y1, x2, y2, w]) => `<path d='M${x1} ${y1} L${x2} ${y2}' stroke-width='${w}'/>`).join("")}</g></svg>")`;
const NOISE = `url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='180' height='180'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='.85' numOctaves='3' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 .30 0'/></filter><rect width='100%25' height='100%25' filter='url(%23n)'/></svg>")`;

// Soft dark edge of a painted symbol. The blur stays above one pixel: with less, some phones draw a hard black ring.
const EDGE = "drop-shadow(0 .5px 1.2px rgba(0,0,0,.42))";
const NONE = "linear-gradient(transparent, transparent)";

// What counts as a stone: everything you can press. The status line, panels and fields are carved hollows instead.
const STONE = [".key:where(:not(.ghost):not(.svc))", ".kk:where(:not(.ghost))", ".pill:where(:not(.ghost))", ".chip:where(:not(.status))", ".d:where(:not(.ghost))", ".actbtn:where(:not(.miss))", ".tile:where(:not(.locked))", ".linkbar button", ".pbtn", ".ib", ".hubtabs button", ".hint-row button"];
const HOLLOW = [".cbar", ".rocker:not(.none)", ".secstate"];
const PBTN = [...BTN.filter((s) => s !== ".nettab"), ".sbtn", ".mini"];
const GHOST = [".key.ghost", ".tile.locked", ".key:disabled", ".actbtn.miss", ".pill.ghost"];

// Eight different shapes and flaws, handed out by position so neighbours differ.
const SHAPES = [
  ["72% 28% 56% 44% / 62% 38% 62% 38%", "#cdd1d2", "#9ea5a7", "radial-gradient(circle at 88% 70%, rgba(0,0,0,.3) 0 1.5px, transparent 2.5px), radial-gradient(circle at 12% 30%, rgba(0,0,0,.26) 0 1px, transparent 2px)"],
  ["34% 66% 40% 60% / 48% 66% 34% 52%", "#c8cdcf", "#98a0a4", "radial-gradient(circle at 70% 30%, rgba(0,0,0,.24) 0 1px, transparent 2px), radial-gradient(ellipse at 25% 72%, rgba(255,255,255,.2), transparent 40%)"],
  ["58% 42% 30% 70% / 70% 40% 60% 30%", "#d0cfca", "#a1a19b", "radial-gradient(circle at 82% 28%, rgba(150,95,50,.14) 0 8px, transparent 15px), radial-gradient(circle at 20% 70%, rgba(0,0,0,.3) 0 1.5px, transparent 2.5px)"],
  ["28% 72% 62% 38% / 40% 58% 42% 60%", "#c6cdcf", "#97a2a6", "radial-gradient(ellipse at 96% 46%, rgba(255,255,255,.35) 0 5px, rgba(255,255,255,.1) 10px, transparent 14px)"],
  ["64% 36% 66% 34% / 34% 62% 38% 66%", "#cdcdcc", "#a0a2a1", "radial-gradient(ellipse at 70% 60%, rgba(60,60,55,.22), transparent 40%), radial-gradient(circle at 30% 24%, rgba(0,0,0,.26) 0 1px, transparent 2px)"],
  ["46% 54% 24% 76% / 56% 36% 64% 44%", "#caced0", "#9aa2a5", "radial-gradient(ellipse at 3% 55%, rgba(255,255,255,.35) 0 5px, rgba(255,255,255,.1) 10px, transparent 14px)"],
  ["80% 20% 44% 56% / 52% 48% 52% 48%", "#cfd2d1", "#a3a8a8", NONE],
  ["38% 62% 70% 30% / 70% 70% 30% 40%", "#c9cdce", "#9ba3a5", "radial-gradient(circle at 24% 76%, rgba(0,0,0,.28) 0 1px, transparent 2px), radial-gradient(circle at 15% 78%, rgba(0,0,0,.24) 0 1px, transparent 2px)"],
];
const SHP_LIST = [".mentry", ".mini", ".pitem", ".profrow", ".profnew button", ".pbtns .pbtn", ".etabs button", ".favkind button", ".profchip", ".pbtn", ".sbtn", ".golink", ".infobtn", ".helpall", ".addact", ".editdone", ".editcancel", ".iconbtn", ".kbchip", ".fchip", ".hlink", ".key.svc", ".appcell.svc"];
const shapes2 = SHAPES.map(([r], i) => `${SHP_LIST.map((x) => `${S} ${x}:nth-child(8n+${i + 1})`).join(", ")} { --pr: ${r}; }`).join("\n      ");
const shapes = SHAPES.map(([r, a, b, f], i) => `${STONE.map((s) => `${S} ${s}:nth-child(8n+${i + 1})`).join(", ")} { --pr: ${r}; --s1: ${a}; --s2: ${b}; --fl: ${f}; }`).join("\n      ");

// Droplets: a few clear drops sit on the stone (running activity, running app)
const DROP = (x, y, s) => `radial-gradient(circle closest-side at 32% 28%, rgba(255,255,255,.95) 0 1px, transparent 2px) ${x}% ${y}% / ${s}px ${s}px no-repeat, radial-gradient(circle closest-side at 50% 52%, rgba(255,255,255,.3) 0 55%, rgba(20,30,32,.55) 94%, transparent 100%) ${x}% ${y}% / ${s}px ${s}px no-repeat`;
const DROPS = [DROP(8, 26, 13), DROP(86, 20, 15), DROP(94, 70, 9), DROP(20, 88, 9), DROP(60, 92, 11)].join(", ");

// Function colours of the painted symbols
const CREAM = "#f6efdb", GREEN = "#6fdc7a", YELLOW = "#ffd84a", RED = "#ff7a6b", BLUE = "#6ec6ff";
const ACTCOL = ["#ff7a6b", "#ffd84a", "#4fd1c5", "#ffa94d", "#6ec6ff", "#c9a3ff"];

export const css = `
      ${S} { --hr-fire: #19b6c9; }
      ${S} .nrow > .nl { color: #5f4a20 !important; opacity: 1; } ${S} .nrow > .nv, ${S} .nrow > .nv > span:not(.stchip):not(.ehint) { color: #33260b !important; }
      /* security card chips: the whole plate carries the look and the selection, the inner span only holds the text */
      /* (the card itself carries the class "sec", so the selector is ha-card[...].sec, not a descendant) */
      ${S}.sec .fchip span { background: transparent !important; color: inherit !important; border-radius: inherit; box-shadow: none; }
      ${S}.sec .pbtn:has(> span) { padding: 8px 24px; } ${S}.sec .seclog .pbtn { padding: 0 14px; } ${S} .seqhead > .key { padding-left: 18px; padding-right: 20px; }
      ${S} { --hint-bg: #e6d5a8; --hint-fg: #5e4620; --hint-bd: 0; --hint-r: 14px 12px 15px 11px; --hint-sh: 0 3px 8px rgba(0,60,70,.4), inset 0 1px 1px rgba(255,255,255,.5); }
      /* ---------- Kiesel: grey river stones, carved hollows, water in the grooves ---------- */
      ${S} { --hr-fire: #19b6c9; --kv: #1d8a86; --kf: url(#kiPaintX); --kfs: url(#kiPaintXS); --kfl: url(#kiPaintXL); --fk: .5; --fm0: ${marks(0, .5)}; --fm1: ${marks(1, .5)}; --fm2: ${marks(2, .5)}; --sand1: #cdb88a; --sand2: #e6d5a8; --sandtx: #5e4620; color: var(--hr-text); font-family: system-ui, "Segoe UI", Roboto, Arial, sans-serif;
        background-color: #1b9498; background-image: radial-gradient(ellipse at 20% 0%, rgba(210,255,245,.4), transparent 55%), radial-gradient(ellipse at 50% 112%, rgba(240,222,170,.75), transparent 55%), linear-gradient(175deg, #38c6bb, #1b9498 62%, #2a8f8a); }
      ${S}.pf-strong { --kf: url(#kiPaint); --kfs: url(#kiPaintS); --kfl: url(#kiPaintL); --fk: .85; --fm0: ${marks(0, .85)}; --fm1: ${marks(1, .85)}; --fm2: ${marks(2, .85)}; }
      ${S}.pf-clean { --kf: url(#kiPaintN); --kfs: url(#kiPaintN); --kfl: url(#kiPaintN); --fk: 0; --fm0: ${NONE}; --fm1: ${NONE}; --fm2: ${NONE}; }
      ${S}.pb-a { background-color: #12787d; background-image: radial-gradient(ellipse at 20% 0%, rgba(210,255,245,.35), transparent 55%), linear-gradient(170deg, #2bb5ad, #12787d); }
      ${S}.pb-b { background-color: #0a5a78; background-image: radial-gradient(ellipse at 20% 0%, rgba(200,250,255,.3), transparent 55%), linear-gradient(170deg, #12a9bd, #0a5a78); }
      ${S}.pb-d { background-color: #0d2022; background-image: ${NOISE}, radial-gradient(ellipse at 20% 0, rgba(60,160,150,.28), transparent 55%), linear-gradient(170deg, #183a3c, #0d2022); }
      ${S} * { backdrop-filter: none; }
      /* the stone itself */
      ${on(S, STONE)} { --pr: 56% 44% 52% 48% / 54% 50% 50% 46%; border: none !important; border-radius: var(--pr) !important; color: #2b3032; text-shadow: 0 1px 0 rgba(255,255,255,.45);
        background: var(--fl, ${NONE}), ${NOISE}, radial-gradient(ellipse at 26% 18%, rgba(255,255,255,.55), transparent 44%), radial-gradient(ellipse at 78% 96%, rgba(0,0,0,.28), transparent 60%), linear-gradient(150deg, var(--s1, #cbcfd0), var(--s2, #9ba2a4)) !important;
        box-shadow: inset 0 1px 1px rgba(255,255,255,.7), inset 0 -3px 6px rgba(0,0,0,.28), 0 6px 9px rgba(0,0,0,.5), 0 1px 0 rgba(255,255,255,.07) !important;
        transition: transform .2s, box-shadow .2s, filter 1s ease-out; }
      ${shapes}
      ${shapes2}
      ${on(S, STONE.map((s) => `${s} :is(span, small, b, i)`))} { color: inherit; }
      ${on(S, STONE.map((s) => `${s} ha-icon`))} { color: #3b4346; }
      /* pressed: the stone sinks and stays a little wet for a second */
      ${on(S, PRESSED)} { transform: translateY(3px) scale(.98) !important; filter: brightness(.84) saturate(1.15); transition: transform .1s, box-shadow .1s, filter .1s !important;
        box-shadow: inset 0 3px 8px rgba(0,0,0,.4), 0 1px 2px rgba(0,0,0,.5) !important; }
      /* running / selected: wet stone with a teal glow, clear droplets on it */
      ${on(S, [...ACTIVE, ...SEL, ".tile.going", ".hubtabs button.sel"])} { --fl: ${DROPS}; color: #17403e !important; text-shadow: 0 0 6px rgba(70,220,205,.35);
        box-shadow: inset 0 1px 1px rgba(255,255,255,.7), inset 0 -3px 6px rgba(0,0,0,.25), 0 5px 7px rgba(0,0,0,.5), 0 0 14px rgba(60,200,190,.4) !important; }
      ${on(S, [...ACTIVE, ...SEL].map((s) => `${s}:not(.tile) :is(span, small, b, i, ha-icon)`))} { color: #17403e !important; }
      /* starting an activity: no frame in the accent colour around the stone, the wet stone sinks slowly and comes up again */
      ${S} .tile.going { outline: none !important; --pr-t: translateY(5px) scale(.95); --pr-f: brightness(.78) saturate(1.15); }
      /* selections that are not drawn as full stones (mode, tabs, profile rows, small buttons): the droplets sit on a layer above (0.30) */
      ${S} :is(.favkind button.sel, .etabs button.sel, .mini.sel, .mini.txt.sel, .pitem.on, .profrow.act, .chk:has(input:checked)) { position: relative; }
      ${S} :is(.favkind button.sel, .etabs button.sel, .mini.sel, .mini.txt.sel, .pitem.on, .profrow.act, .chk:has(input:checked))::after { content: ""; position: absolute; inset: 0; border-radius: inherit; pointer-events: none; background: ${DROPS}; }
      ${on(S, [".tile.dev.inuse:not(.sel)"])} { --fl: ${NONE}; box-shadow: inset 0 1px 1px rgba(255,255,255,.7), inset 0 -3px 6px rgba(0,0,0,.28), inset 0 -14px 16px -10px rgba(60,190,180,.6), 0 6px 9px rgba(0,0,0,.5) !important; color: #2b3032 !important; }
      ${on(S, [".tile.dev.inuse:not(.sel) ha-icon"])} { color: var(--kv) !important; }
      ${S} .tile.dev::after, ${S} .tile.dev.inuse::after, ${S} .tile.dev.sel::after { display: none; }
      /* not available: carved into the stone */
      ${on(S, GHOST)} { border: none !important; border-radius: 40% 60% 46% 54% / 56% 44% 56% 44% !important; opacity: 1; filter: none; color: var(--sandtx) !important; text-shadow: 0 1px 0 rgba(255,255,255,.5);
        background: ${NOISE}, linear-gradient(180deg, var(--sand1), var(--sand2)) !important; box-shadow: inset 0 5px 8px rgba(120,90,40,.5), inset 0 -1px 1px rgba(255,255,255,.45) !important; }
      ${on(S, GHOST.map((s) => `${s} :is(*, ha-icon)`))} { color: var(--sandtx) !important; filter: none; opacity: .8; }
      /* the d-pad: five different pebbles lie in a round hollow */
      ${S} .dpad { border-radius: 50% !important; background: ${NOISE}, linear-gradient(180deg, var(--sand1), var(--sand2)) !important; box-shadow: inset 0 8px 14px rgba(120,90,40,.55), inset 0 -1px 2px rgba(255,255,255,.45) !important; }
      ${S} .dpad::before, ${S} .dpad::after { display: none; }
      ${S} .dpad .d { box-shadow: inset 0 1px 1px rgba(255,255,255,.7), inset 0 -3px 6px rgba(0,0,0,.28), 0 6px 9px rgba(0,0,0,.5) !important; }
      ${S} .dpad .d.ok { box-shadow: inset 0 1px 1px rgba(255,255,255,.7), inset 0 -3px 6px rgba(0,0,0,.28), 0 6px 9px rgba(0,0,0,.5) !important; }
      ${S} .dpad .d.up { --pr: 50% 50% 46% 54% / 56% 56% 44% 44% !important; } ${S} .dpad .d.left { --pr: 56% 44% 48% 52% / 50% 46% 54% 50% !important; }
      ${S} .dpad .d.right { --pr: 44% 56% 52% 48% / 52% 48% 54% 46% !important; } ${S} .dpad .d.down { --pr: 48% 52% 56% 44% / 44% 44% 56% 56% !important; } ${S} .dpad .d.ok { --pr: 58% 42% 50% 50% / 48% 56% 44% 52% !important; }
      /* status line, panels, tables, hints: hollows carved into the stone; fields too */
      ${S} .status.chip { border: none !important; border-radius: 40px 44px 38px 42px / 42px 38px 44px 40px !important; color: var(--sandtx); text-shadow: 0 1px 0 rgba(255,255,255,.5);
        background: ${NOISE}, linear-gradient(180deg, var(--sand1), var(--sand2)) !important; box-shadow: inset 0 5px 8px rgba(120,90,40,.5), inset 0 -1px 1px rgba(255,255,255,.45) !important; }
      ${on(S, HOLLOW)} { border: none !important; border-radius: 36px 40px 34px 38px / 38px 34px 40px 36px !important; color: var(--sandtx); text-shadow: 0 1px 0 rgba(255,255,255,.5);
        background: ${NOISE}, linear-gradient(180deg, var(--sand1), var(--sand2)) !important; box-shadow: inset 0 5px 8px rgba(120,90,40,.5), inset 0 -1px 1px rgba(255,255,255,.45) !important; }
      ${S} .cbar { padding: 6px 10px !important; } ${S} .cbar .hubtabs.stonebox button { padding: 2px 4px; min-width: 44px; } @container (max-width: 380px) { ${S} .cbar { padding: 6px 4px !important; } } ${S} .cmain, ${S} .cmain .ctx :is(b, small) { color: var(--sandtx) !important; background: none !important; } ${S} .cmain ha-icon { color: #17706d !important; }
      ${S} .secstate :is(b, span) { color: var(--sandtx); } ${S} .secstate.s-on ha-icon { color: #b8362b; } ${S} .secstate.s-free ha-icon, ${S} .secstate.s-idle ha-icon { color: #17706d; }
      /* status lines under the room bar (0.30): one sand hollow with flat rows; only keys (pause, power) are stones */
      ${S} .bar { border: none !important; border-radius: 28px 32px 26px 30px / 30px 26px 32px 28px !important; padding: 4px 12px !important; color: var(--sandtx);
        background: ${NOISE}, linear-gradient(180deg, var(--sand1), var(--sand2)) !important; box-shadow: inset 0 5px 8px rgba(120,90,40,.5), inset 0 -1px 1px rgba(255,255,255,.45) !important; }
      ${S} .bar .chips { display: flex; flex-direction: column; align-items: stretch; gap: 0; width: 100%; }
      ${S} .bar .chips > :is(.chip, .status) { flex: 0 0 auto; display: flex !important; align-items: center; gap: 10px; min-height: 44px; padding: 2px 4px !important; margin: 0 !important; border: 0 !important; border-radius: 0 !important; background: none !important; box-shadow: none !important; color: var(--sandtx) !important; text-shadow: 0 1px 0 rgba(255,255,255,.5); transform: none !important; width: 100%; }
      ${S} .bar .chips > :is(.chip, .status) + :is(.chip, .status) { border-top: 1px dashed rgba(90,74,38,.35) !important; }
      ${S} .bar .chips > :is(.chip, .status) > ha-icon { flex: none; color: #17706d !important; }
      ${S} .bar .chips > :is(.chip, .status) .ct { flex: 1; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
      ${S} .bar .chips > :is(.status.active, .firechip.f-playing, .firechip.f-on) { color: #0b5a63 !important; font-weight: 600; }
      ${S} .key.color { min-height: 16px; --cc: #888; background: var(--fl, ${NONE}), ${NOISE}, radial-gradient(ellipse at 26% 18%, rgba(255,255,255,.5), transparent 50%), linear-gradient(150deg, color-mix(in srgb, var(--cc) 75%, #fff), var(--cc)) !important; }
      ${S} .key.color.red { --cc: #d9534f; } ${S} .key.color.green { --cc: #3fae68; } ${S} .key.color.yellow { --cc: #e6b830; } ${S} .key.color.blue { --cc: #3f84d9; }
      ${on(S, [...SURF, ".block"])} { border: none !important; border-radius: 30px 34px 28px 32px / 32px 28px 34px 30px !important; color: var(--sandtx);
        background: ${NOISE}, linear-gradient(180deg, var(--sand1), var(--sand2)) !important; box-shadow: inset 0 4px 9px rgba(120,90,40,.5), inset 0 -1px 1px rgba(255,255,255,.45) !important; }
      ${on(S, [".win", ".helpbox", ".infopanel", ".hmenu", ".profdlg", ".hubinfo", ".infobox"])} { border: none !important; color: var(--sandtx) !important; background: ${NOISE}, linear-gradient(180deg, var(--sand1), var(--sand2)) !important; box-shadow: 0 8px 20px rgba(0,60,70,.4), inset 0 1px 1px rgba(255,255,255,.5) !important; }
      ${on(S, [".win", ".helpbox", ".infopanel", ".hmenu", ".profdlg", ".infoitem", ".infohead", ".hubinfo", ".infobox"].map((x) => `${x} :is(b, span, small, summary, div, p, td, th, label)`))} { color: var(--sandtx); }
      ${on(S, [".infohead", ".infoitem", ".infopanel > summary", ".hubinfo summary"])} { border: none !important; background: none !important; box-shadow: none !important; }
      ${S} :is(.win, .helpbox, .infopanel, .hmenu, .profdlg, .infoitem, .infohead) ha-icon { color: #17706d; }
      ${S} .hmenu .hdev, ${S} .win .hdev { color: var(--sandtx); } ${S} :is(.hmenu, .win, .helpbox, .seqpanel) .hrow { background: rgba(255,250,230,.38); }
      ${S} .dnow { color: #0b5a63; font-weight: 600; }
      ${S} .profrow { padding: 14px 30px 12px 32px; }
      ${S} .hfoot .hlink:not(.hsel) { padding: 8px 18px; }
      ${S} .edittool { border: none !important; background: none !important; box-shadow: none !important; }
      ${S} .edmode, ${S} .edmode :is(span, b, div, ha-icon) { color: #fff !important; text-shadow: 0 1px 2px rgba(0,60,70,.55); }
      ${S} :is(.win, .helpbox, .infopanel, .hmenu, .profdlg, .esec, .egroup, .panel) .etitle { color: var(--sandtx); }
      ${S} :is(.win, .helpbox, .infopanel, .hmenu, .profdlg, .esec, .egroup, .panel) .esub, ${S} :is(.esec, .egroup, .panel, .block, .infopanel) :is(.ehint, .dname) { color: #7a6030; }
      ${S} .tip, ${S} .tip ha-icon { color: #7a6030; }
      ${S}.pp-a :is(.esec, .egroup, .egrp, .panel, .block, .infopanel, .win, .helpbox, .hmenu, .profdlg, .editbox) :is(.etitle, .esub), ${S}.pp-c :is(.esec, .egroup, .egrp, .panel, .block, .infopanel, .win, .helpbox, .hmenu, .profdlg, .editbox) :is(.etitle, .esub), ${S}.pp-off :is(.esec, .egroup, .egrp, .panel, .block, .infopanel, .win, .helpbox, .hmenu, .profdlg, .editbox) :is(.etitle, .esub) { color: #5e4620; filter: var(--kfs); text-shadow: none; }
      ${S}.pp-b :is(.esec, .egroup, .egrp, .panel, .block, .infopanel, .win, .helpbox, .hmenu, .profdlg, .editbox) :is(.etitle, .esub) { background: linear-gradient(90deg, #a8321f, #b5651b 20%, #8a7410 40%, #1f7a55 60%, #1f5fa3 80%, #6b3fa3); -webkit-background-clip: text; background-clip: text; color: transparent; -webkit-text-fill-color: transparent; }
      ${S} :is(.esec, .egroup, .egrp, .panel, .block, .infopanel, .win, .helpbox, .hmenu, .profdlg, .chipbox, .ehint, .erow, .editbox) { --hr-text: #5e4620; --hr-muted: #7a6030; color: var(--sandtx); }
      ${S} .textopen, ${S} .dfield, ${S} .kbsw { border: none !important; border-radius: 22px 26px 20px 24px / 24px 20px 26px 22px !important; color: var(--sandtx) !important; background: ${NOISE}, linear-gradient(180deg, var(--sand1), var(--sand2)) !important; box-shadow: inset 0 4px 7px rgba(120,90,40,.5), inset 0 -1px 1px rgba(255,255,255,.45) !important; }
      ${S} .textopen :is(span, ha-icon), ${S} .dfield :is(ha-icon, input) { color: var(--sandtx) !important; }
      ${S} .kbsw button { color: var(--sandtx); } ${S} .kbsw button.sel { color: #0f5a57; background: rgba(40,170,160,.3); }
      ${on(S, FIELD)} { border: none !important; border-radius: 22px 26px 20px 24px / 24px 20px 26px 22px !important; color: var(--sandtx) !important;
        background: ${NOISE}, linear-gradient(180deg, var(--sand1), var(--sand2)) !important; box-shadow: inset 0 4px 7px rgba(120,90,40,.5), inset 0 -1px 1px rgba(255,255,255,.45) !important; }
      /* arrow and dot of an action sit on the stone, not in the corner it does not have */
      ${S} .acttile .actmore { top: 20px; right: 15px; } ${S} .acttile .acttag { top: 28px; right: 22px; } ${S} .acttile:has(> .actmore) .acttag { right: auto; left: 22px; }
      /* small plates in the sand carry brown lettering: light sand instead of the water colour */
      ${S} :is(.stepno, .pchip:not(.sel), .pnudge, .stepper button, .secwin, .vseg, .pvalin) { background: #ddcb9b; color: #4a3616; } ${S} .secwin label { color: #5e4620; } ${S} input[type=time] { color-scheme: light; }
      ${S} select option, ${S} select optgroup { background: #e6d5a8; color: #5e4620; }
      ${on(S, PBTN)} { border: none !important; border-radius: var(--pr, 52% 48% 54% 46% / 56% 50% 50% 44%) !important; color: #2b3032; text-shadow: 0 1px 0 rgba(255,255,255,.45);
        background: ${NOISE}, radial-gradient(ellipse at 26% 18%, rgba(255,255,255,.55), transparent 44%), radial-gradient(ellipse at 78% 96%, rgba(0,0,0,.28), transparent 60%), linear-gradient(150deg, #cbcfd0, #9ba2a4) !important;
        box-shadow: inset 0 1px 1px rgba(255,255,255,.7), inset 0 -3px 6px rgba(0,0,0,.28), 0 4px 7px rgba(0,0,0,.5) !important; }
      /* settings > hub overview: wide pebbles, each one a little different, no hollow around them */
      ${S} .hubrow { --pr: 44px 70px 38px 62px / 30px 34px 28px 36px; padding: 10px 26px 10px 22px; min-height: 58px; }
      ${S} .ssearch input { border: 0; background: linear-gradient(180deg, #bfa368, #cfb57c) !important; box-shadow: inset 0 3px 6px rgba(70,42,5,.45), inset 0 -1px 1px rgba(255,250,225,.6); color: #4a3616 !important; border-radius: 22px; } ${S} .ssearch input::placeholder { color: #684e22; opacity: 1; } ${S} .ssearch input:focus { outline-color: #684e22; } ${S} .ssearch ha-icon { color: #684e22 !important; }
      @container (min-width: 330px) and (max-width: 759px) { ${S} .stwo .hubrow { padding: 8px 14px 8px 14px; gap: 6px; } }
      @container (min-width: 760px) { ${S} .setl .hubrow.cur { filter: brightness(.84) drop-shadow(0 0 7px rgba(0,150,140,.8)); border: 0 !important; } ${S} .setl .hubrow.cur :is(b, ha-icon) { color: #0b4a45 !important; } }
      ${S} .hubrow:nth-child(4n+2) { --pr: 66px 40px 72px 36px / 32px 28px 36px 30px; }
      ${S} .hubrow:nth-child(4n+3) { --pr: 38px 64px 52px 74px / 36px 30px 32px 34px; }
      ${S} .hubrow:nth-child(4n+4) { --pr: 72px 48px 40px 60px / 28px 34px 30px 36px; }
      ${S} .edittool > .phead .phtitle { color: #12302f; text-shadow: 0 1px 0 rgba(255,255,255,.4); }
      ${S} .hlink.hsel { --pr: 30px 44px 26px 40px / 22px 24px 20px 24px; min-width: 190px; padding: 6px 22px 6px 18px; justify-content: center; }
      ${S} .hlink.hsel i { opacity: 1; font-size: 1.1em; margin-left: 2px; }
      ${S} .hlink.hsel :is(select, i) { color: #2b3032 !important; text-shadow: 0 1px 0 rgba(255,255,255,.45); }
      ${S} .hubrow small { opacity: .8; } ${S} .hubrow i { color: #2b3032 !important; opacity: .75; text-shadow: none; }
      ${on(S, PBTN.map((s) => `${s} :is(span, small, b, ha-icon)`))} { color: #2b3032 !important; }
      ${S} .hubrow small { opacity: 1; color: #161b1d !important; font-weight: 500; text-shadow: 0 1px 0 rgba(255,255,255,.35); } ${S} .hubrow > ha-icon { color: #1f2527 !important; opacity: 1; }
      ${on(S, [...PRIMARY, ".etabs button.sel", ".favkind button.sel", ".pitem.on", ".profrow.act"])} { --s1: #8fa9a8; --s2: #55706f; color: #e4fbf8 !important; text-shadow: 0 0 8px rgba(70,220,205,.6) !important;
        box-shadow: inset 0 2px 3px rgba(255,255,255,.25), inset 0 -4px 8px rgba(0,0,0,.45), 0 3px 5px rgba(0,0,0,.5), 0 0 14px rgba(60,200,190,.35) !important; }
      ${on(S, [...PRIMARY, ".etabs button.sel", ".favkind button.sel", ".pitem.on", ".profrow.act"].map((s) => `${s} :is(span, small, b, ha-icon)`))} { color: #e4fbf8 !important; }
      ${S} .hubtabs .ico { background: none !important; box-shadow: none !important; }
      ${S} .hubtabs button { color: #2b3032; } ${S} .hubtabs button.sel { color: #17403e; }
      ${S} .hint-row { border-radius: 30px 34px 28px 32px / 32px 28px 34px 30px; }
      ${S} .hint-row ha-icon, ${S} :is(.helpbox, .infopanel, .profdlg) ha-icon { color: var(--hr-text); }
      ${S} :is(.pbadge, .gbadge) { border-radius: 50%; }
      ${S} .sdot.lit { box-shadow: 0 0 6px var(--hr-accent); }
      /* painted symbols: function colours; cream for everything without a function */
      ${on(S, [".key ha-icon", ".kk ha-icon", ".pill ha-icon", ".d ha-icon", ".chip ha-icon", ".actbtn ha-icon", ".linkbar button ha-icon"])} { color: ${CREAM} !important; filter: var(--kf) ${EDGE}; }
      ${S} .d.ok { font-weight: 800; }
      ${S} .d.ok, ${S} .d.ok span { color: ${CREAM} !important; text-shadow: 0 0 .6px rgba(0,0,0,.7), 0 1px 1px rgba(0,0,0,.35); }
      ${S} .key[data-cmd*="Power"] ha-icon, ${S} .key[data-cmd*="Stop"] ha-icon, ${S} .key[data-cmd*="Record"] ha-icon, ${S} .key[data-cmd*="Mute"] ha-icon, ${S} .key.pon ha-icon, ${S} .key.warn ha-icon, ${S} .tile.off ha-icon { color: ${RED} !important; }
      ${S} .key[data-cmd*="Play"] ha-icon { color: ${GREEN} !important; }
      ${S} .key[data-cmd*="Pause"] ha-icon { color: ${YELLOW} !important; }
      ${S} .key[data-cmd*="Info"] ha-icon, ${S} .key[data-cmd*="Guide"] ha-icon { color: ${BLUE} !important; }
      ${S} .ib ha-icon { color: ${CREAM}; filter: var(--kf) ${EDGE}; }
      ${S} .ib.gear[class*="sev-"] ha-icon, ${S} .ib.help ha-icon { color: ${BLUE}; }
      ${S} .tile.dev ha-icon, ${S} .tile.off ha-icon { filter: var(--kf) ${EDGE}; }
      ${S} .tile.dev.inuse:not(.sel) ha-icon { color: #bdf3ee !important; }
      ${S} .key .small, ${S} .key small { font-size: .78em; text-transform: none; }
      /* Fire TV app keys: whole stone painted in the brand colour with an organic edge, a droplet when the app runs */
      ${S} :is(.key.svc, .appcell.svc) { border: 0 !important; border-radius: var(--pr) !important; color: #fff !important; text-shadow: 0 1px 2px rgba(0,0,0,.6);
        --gap: color-mix(in srgb, #bfc4c5 calc(var(--fk, .5) * 100%), transparent);
        background: radial-gradient(ellipse at 28% 18%, rgba(255,255,255,.14), transparent 46%), radial-gradient(ellipse at 80% 100%, rgba(0,0,0,.3), transparent 60%),
          var(--fm, var(--fm0)) 0 0 / 100% 100% no-repeat,
          radial-gradient(ellipse var(--pw, 96%) var(--ph, 90%) at var(--px, 48%) var(--py, 52%), color-mix(in srgb, var(--c) 84%, #cfc9b8) 0 82%, transparent 100%),
          ${NOISE}, linear-gradient(150deg, #cbcfd0, #9ba2a4) !important;
        box-shadow: inset 0 1px 1px rgba(255,255,255,.6), inset 0 -3px 6px rgba(0,0,0,.3), 0 6px 9px rgba(0,40,45,.5) !important; }
      ${S} :is(.key.svc, .appcell.svc) :is(b, small, span, ha-icon) { color: #fffaf0 !important; filter: none; }
      ${S} :is(.key.svc, .appcell.svc) { font-weight: 700; }
      ${S} :is(.key.svc, .appcell.svc) :is(b, span):not(.pwio) { filter: var(--kfs) !important; font-weight: 700; }
      ${S} :is(.key.svc, .appcell.svc):nth-child(3n+2) { --fm: var(--fm1); --pw: 100%; --ph: 86%; --px: 54%; --py: 48%; } ${S} :is(.key.svc, .appcell.svc):nth-child(3n) { --fm: var(--fm2); --pw: 92%; --ph: 94%; --px: 44%; --py: 55%; }
      ${S} :is(.key.svc, .appcell.svc):nth-child(4n+1) { --px: 51%; --py: 44%; }
      ${S} .appcell.svc.on { background: ${DROPS}, radial-gradient(ellipse at 28% 18%, rgba(255,255,255,.42), transparent 46%), radial-gradient(ellipse at 80% 100%, rgba(0,0,0,.3), transparent 60%), radial-gradient(ellipse 96% 90% at 48% 52%, color-mix(in srgb, var(--c) 94%, #fff) 0 84%, transparent 100%), ${NOISE}, linear-gradient(150deg, #cbcfd0, #9ba2a4) !important; box-shadow: inset 0 1px 1px rgba(255,255,255,.6), inset 0 -3px 6px rgba(0,0,0,.25), 0 0 14px 1px rgba(60,200,190,.55) !important; }
      /* painted stones: SVG paint layer (shared/paint.js), matte, grey rim stays where the paint stops */
      ${S} :is(.key.svc, .appcell.svc):has(> .pnt) { position: relative; overflow: hidden; background: ${NOISE}, linear-gradient(150deg, #cbcfd0, #9ba2a4) !important;
        box-shadow: inset 0 -3px 6px rgba(0,0,0,.2), 0 6px 9px rgba(0,40,45,.5) !important; }
      ${S} .pnt { display: block; position: absolute; inset: 0; width: 100%; height: 100%; pointer-events: none; color: color-mix(in srgb, var(--c) 86%, #bfb9a8); }
      ${S} .pnt .ps, ${S}.pf-strong .pnt .pl { display: none; } ${S}.pf-strong .pnt .ps { display: inline; }
      ${S} :is(.key.svc, .appcell.svc):has(> .pnt) > :is(b, span) { position: relative; z-index: 2; }
      ${S} .appcell.svc.on:has(> .pnt) { box-shadow: inset 0 -3px 6px rgba(0,0,0,.2), 0 0 14px 1px rgba(60,200,190,.55) !important; }
      ${S} .appcell.svc.on:has(> .pnt)::after { content: ""; position: absolute; inset: 0; z-index: 1; border-radius: inherit; pointer-events: none; background: ${DROPS}; }
      /* volume: sand groove with Caribbean water up to the pebble (the pebble hides where the water ends), no waves, no bubbles */
      ${S} .volslider { -webkit-appearance: none; appearance: none; background: transparent; }
      ${S} .volslider.h::-webkit-slider-runnable-track { height: 34px; border-radius: 22px 26px 18px 28px / 24px 20px 28px 22px; background: linear-gradient(180deg, #5fd9cc, #27a6a3) 0 0 / calc(var(--v, 0) * 1% - var(--v, 0) * .42px + 21px) 100% no-repeat, ${NOISE}, linear-gradient(180deg, var(--sand1), var(--sand2)); box-shadow: inset 0 5px 8px rgba(120,90,40,.5), inset 0 -1px 1px rgba(255,255,255,.45); }
      ${S} .volslider.v::-webkit-slider-runnable-track { width: 36px; border-radius: 24px 30px 18px 28px / 22px 26px 30px 20px; background: linear-gradient(90deg, #5fd9cc, #27a6a3) 0 100% / 100% calc(var(--v, 0) * 1% - var(--v, 0) * .34px + 17px) no-repeat, ${NOISE}, linear-gradient(90deg, var(--sand1), var(--sand2)); box-shadow: inset 6px 0 9px rgba(120,90,40,.5), inset -1px 0 1px rgba(255,255,255,.45); }
      ${S} .volslider::-webkit-slider-thumb { -webkit-appearance: none; width: 44px; height: 34px; border: 0; border-radius: 68% 32% 44% 56% / 44% 62% 38% 56%; cursor: pointer;
        background: ${NOISE}, radial-gradient(ellipse at 28% 20%, rgba(255,255,255,.55), transparent 45%), linear-gradient(150deg, #cdd1d1, #9aa2a4); box-shadow: inset 0 -2px 4px rgba(0,0,0,.3), 0 4px 6px rgba(0,40,45,.5); }
      ${S} .volslider.v::-webkit-slider-thumb { margin-left: -4px; }
      ${S} .volslider.h::-moz-range-track { height: 34px; border-radius: 22px; background: linear-gradient(180deg, var(--sand1), var(--sand2)); box-shadow: inset 0 5px 8px rgba(120,90,40,.5); }
      ${S} .volslider::-moz-range-progress { background: linear-gradient(180deg, #5fd9cc, #27a6a3); height: 34px; border-radius: 22px; }
      ${S} .volslider::-moz-range-thumb { width: 44px; height: 34px; border: 0; border-radius: 60% 40% 50% 50% / 50% 60% 40% 50%; background: linear-gradient(150deg, #cdd1d1, #9aa2a4); }
      /* switch: sand groove with an uneven pebble; "yes" = water fills the groove up to the pebble */
      ${S} .sw i { border-radius: 20px 24px 18px 22px / 22px 18px 24px 20px; background: ${NOISE}, linear-gradient(180deg, var(--sand1), var(--sand2)); box-shadow: inset 0 5px 8px rgba(120,90,40,.5), inset 0 -1px 1px rgba(255,255,255,.45); }
      ${S} .sw i::after { top: 4px; left: 4px; width: 27px; height: 20px; border-radius: 66% 34% 46% 54% / 46% 60% 40% 54%; background: ${NOISE}, radial-gradient(ellipse at 30% 20%, rgba(255,255,255,.55), transparent 45%), linear-gradient(150deg, #cdd1d1, #9aa2a4); box-shadow: inset 0 -2px 4px rgba(0,0,0,.3), 0 3px 5px rgba(0,40,45,.5); transition: transform .25s ease-out; }
      ${S} .sw input:checked + i { background: linear-gradient(180deg, #5fd9cc, #27a6a3), ${NOISE}, linear-gradient(180deg, var(--sand1), var(--sand2)); box-shadow: inset 0 5px 8px rgba(0,70,80,.4), inset 0 -1px 1px rgba(255,255,255,.4); }
      ${S} .sw input:checked + i::after { transform: translateX(14px); }
      ${S} .pwknob { flex: none; position: relative; width: 88px; height: 46px; border-radius: 22px 26px 20px 24px / 24px 20px 26px 22px; background: ${NOISE}, linear-gradient(180deg, var(--sand1), var(--sand2)); box-shadow: inset 0 5px 8px rgba(120,90,40,.5), inset 0 -1px 1px rgba(255,255,255,.45); }
      ${S} .pwknob.on { background: linear-gradient(180deg, #5fd9cc, #27a6a3), ${NOISE}, linear-gradient(180deg, var(--sand1), var(--sand2)); }
      ${S} .pwknob .knob { position: absolute; left: 2px; top: 2px; width: 48px; height: 41px; padding: 0; min-height: 0; border: 0 !important; border-radius: 66% 34% 46% 54% / 46% 60% 40% 54% !important; cursor: pointer; display: flex; align-items: center; justify-content: center; transition: transform .25s ease-out;
        background: ${NOISE}, radial-gradient(ellipse at 26% 18%, rgba(255,255,255,.55), transparent 44%), radial-gradient(ellipse 75% 70% at 50% 42%, transparent 72%, rgba(0,0,0,.2) 118%), linear-gradient(150deg, #cdd1d1, #8f989a) !important; box-shadow: inset 0 1px 1px rgba(255,255,255,.7), 0 6px 9px rgba(0,40,45,.5) !important; color: #3b4346 !important; }
      ${S} .pwknob.on .knob { transform: translateX(36px); } ${S} .pwknob .knob ha-icon { --mdc-icon-size: 20px; color: #3b4346 !important; filter: none; }
      ${S} .pwknob.pend .knob { animation: kipend .6s ease-in-out infinite alternate; }
      @keyframes kipend { from { filter: brightness(.9); } to { filter: brightness(1.15); } }
      /* Fire TV badge: transparent symbol over the original */
      ${S} .fdot { background: transparent !important; box-shadow: none !important; outline: none !important; border: 0 !important; border-radius: 50% !important; width: 16px; height: 16px; --fdc: #7ee0d6; color: #bdf3ee !important; }
      ${S} .fdot ha-icon { --mdc-icon-size: 14px; width: 14px; height: 14px; color: inherit !important; filter: drop-shadow(0 0 1.5px rgba(0,0,0,.95)) drop-shadow(0 0 3px var(--fdc)); }
      ${S} .fdot.f-unknown { opacity: .8; } ${S} .hubtabs button.sel .fdot { color: #0c4a46 !important; --fdc: #bff6ee; }
      /* hold: the stone sinks, water rings spread round it; when it fires the droplets are gone (the running look ends) */
      ${S} .holdoff.holding, ${S} .tile.holdsw.holding, ${S} .tile.locked.holding, ${S} .actbtn.holding { transform: translateY(3px) scale(.97); filter: brightness(.85) saturate(1.2); }
      ${S} .holdoff.holding { box-shadow: inset 0 3px 8px rgba(0,0,0,.4), 0 0 0 calc(var(--p, 0) * .09px) rgba(100,220,210,.42), 0 0 0 calc(var(--p, 0) * .18px) rgba(100,220,210,.2) !important; }
      ${S} .tile.holdsw::after, ${S} .tile.locked::after, ${S} .actbtn.holding::after { background: color-mix(in srgb, #1d8a86 55%, transparent); border-radius: inherit; }
      ${S} .holdoff.fired { filter: brightness(.7); }
      /* painted names (setting): A one colour, B rainbow, C large painted picture with the name engraved below; off = engraved names */
      ${S}.pp-a .tile:not(.off):not(.locked) span { color: var(--pc, #9c2419) !important; text-shadow: none; filter: var(--kfs); font-weight: 700; }
      ${S}.pp-b .tile:not(.off):not(.locked) span { background: linear-gradient(90deg, #c0392b, #d9822b 20%, #c9a21f 40%, #2f9e6f 60%, #2b78c9 80%, #8a4fc9); -webkit-background-clip: text; background-clip: text; color: transparent !important; -webkit-text-fill-color: transparent; text-shadow: none; filter: var(--kfl); font-weight: 700; }
      ${S}.pp-c .tile:not(.off):not(.locked) { flex-direction: column; gap: 2px; min-height: 76px; }
      ${S}.pp-c .tile:not(.off):not(.locked) ha-icon { --mdc-icon-size: 38px; }
      ${S}.pp-c .tile:not(.off):not(.locked) span { font-size: .82em; letter-spacing: .02em; }
      ${S}.pp-off .tile:not(.off):not(.locked) ha-icon { color: #4d5759 !important; filter: none; }
      ${S} .tile:not(.off):not(.locked) ha-icon { filter: var(--kfl) ${EDGE}; }
      ${S}.pp-c .tile:not(.off):not(.locked):nth-child(6n+1) { --pc: #9c2419; }
      ${S} .tile:not(.off):not(.locked):nth-child(6n+1) ha-icon { color: ${ACTCOL[0]}; } ${S} .tile:not(.off):not(.locked):nth-child(6n+2) ha-icon { color: ${ACTCOL[1]}; }
      ${S} .tile:not(.off):not(.locked):nth-child(6n+3) ha-icon { color: ${ACTCOL[2]}; } ${S} .tile:not(.off):not(.locked):nth-child(6n+4) ha-icon { color: ${ACTCOL[3]}; }
      ${S} .tile:not(.off):not(.locked):nth-child(6n+5) ha-icon { color: ${ACTCOL[4]}; } ${S} .tile:not(.off):not(.locked):nth-child(6n+6) ha-icon { color: ${ACTCOL[5]}; }
      ${S} .tile.on:not(.off) ha-icon, ${S} .tile.going:not(.off) ha-icon { filter: var(--kfl) ${EDGE}; }
      ${S}.pp-a .tile:not(.off):not(.locked):nth-child(6n+2) span { --pc: #6b5300; } ${S}.pp-a .tile:not(.off):not(.locked):nth-child(6n+3) span { --pc: #0a5a54; }
      ${S}.pp-a .tile:not(.off):not(.locked):nth-child(6n+4) span { --pc: #8a4208; } ${S}.pp-a .tile:not(.off):not(.locked):nth-child(6n+5) span { --pc: #1f5fa3; } ${S}.pp-a .tile:not(.off):not(.locked):nth-child(6n+6) span { --pc: #7a3fa3; }
      ${S}.pp-a :is(.etitle, .esub), ${S}.pp-c :is(.etitle, .esub) { color: ${CREAM}; filter: var(--kfs); }
      ${S}.pp-b :is(.etitle, .esub) { background: linear-gradient(90deg, #ff8a7a, #ffc46b 25%, #f3e27a 45%, #7be0a8 65%, #78b8ff 85%, #c9a3ff); -webkit-background-clip: text; background-clip: text; color: transparent; -webkit-text-fill-color: transparent; filter: var(--kfs); }
      ${S}.pp-off :is(.etitle, .esub) { color: #fff; text-shadow: 0 1px 2px rgba(0,60,70,.5); }
      ${S} :is(.bar, .chips) { border: none !important; }
      /* no lock symbol inside the sand imprint (the lock above and the tooltip say it) */
      ${S} .lockic { display: none !important; }
      /* badges are clear water drops: highlight, dark rim, number in the drop */
      ${S} .ib.gear .gbadge { background: radial-gradient(circle at 30% 25%, rgba(255,255,255,.9) 0 2px, transparent 3.5px), radial-gradient(circle closest-side at 50% 52%, rgba(255,255,255,.22) 0 55%, rgba(20,40,45,.45) 94%, transparent 100%) !important; color: #a8261a !important; text-shadow: 0 0 2px rgba(255,255,255,.7); box-shadow: 0 2px 3px rgba(0,40,45,.4) !important; border: 0 !important; border-radius: 50% 50% 50% 46% !important; }
      ${S} .appbadge { background: radial-gradient(circle at 30% 25%, rgba(255,255,255,.9) 0 1.5px, transparent 3px), radial-gradient(circle closest-side at 50% 52%, rgba(255,255,255,.2) 0 55%, rgba(20,40,45,.45) 94%, transparent 100%) !important; color: color-mix(in srgb, var(--c) 75%, #000) !important; box-shadow: 0 2px 3px rgba(0,40,45,.35); }
      ${S} .win .plist .appbadge { background: none !important; box-shadow: none !important; }
      ${S} .appbadge :is(b, ha-icon) { color: color-mix(in srgb, var(--c) 75%, #000) !important; filter: none; }
      /* painted rooms, buttons and tabs follow the setting Painted (colour per position, like the activities) */
      ${S} :is(.hubtabs button, .etabs button, .favkind button, .profchip) ha-icon { filter: var(--kfl) ${EDGE}; }
      ${S}.pp-off :is(.hubtabs button, .etabs button, .favkind button, .profchip) ha-icon { filter: none; color: #4d5759; }
      ${S}.pp-off .bbtns .ib ha-icon { filter: none; color: #4d5759; }
      ${S}:not(.pp-off) .hubtabs button:nth-child(6n+1) ha-icon { color: #ff7a6b; } ${S}.pp-a .hubtabs button:nth-child(6n+1) span, ${S}.pp-c .hubtabs button:nth-child(6n+1) span { color: #9c2419; filter: var(--kfs); }
      ${S}:not(.pp-off) .etabs button:nth-child(6n+1) ha-icon { color: #ff7a6b; } ${S}.pp-a .etabs button:nth-child(6n+1) span, ${S}.pp-c .etabs button:nth-child(6n+1) span { color: #9c2419; filter: var(--kfs); }
      ${S}:not(.pp-off) .favkind button:nth-child(6n+1) ha-icon { color: #ff7a6b; } ${S}.pp-a .favkind button:nth-child(6n+1) span, ${S}.pp-c .favkind button:nth-child(6n+1) span { color: #9c2419; filter: var(--kfs); }
      ${S}:not(.pp-off) .bbtns .ib:nth-child(1) ha-icon { color: #ff7a6b; filter: var(--kf) ${EDGE}; }
      ${S}:not(.pp-off) .hubtabs button:nth-child(6n+2) ha-icon { color: #ffd84a; } ${S}.pp-a .hubtabs button:nth-child(6n+2) span, ${S}.pp-c .hubtabs button:nth-child(6n+2) span { color: #6b5300; filter: var(--kfs); }
      ${S}:not(.pp-off) .etabs button:nth-child(6n+2) ha-icon { color: #ffd84a; } ${S}.pp-a .etabs button:nth-child(6n+2) span, ${S}.pp-c .etabs button:nth-child(6n+2) span { color: #6b5300; filter: var(--kfs); }
      ${S}:not(.pp-off) .favkind button:nth-child(6n+2) ha-icon { color: #ffd84a; } ${S}.pp-a .favkind button:nth-child(6n+2) span, ${S}.pp-c .favkind button:nth-child(6n+2) span { color: #6b5300; filter: var(--kfs); }
      ${S}:not(.pp-off) .bbtns .ib:nth-child(2) ha-icon { color: #ffd84a; filter: var(--kf) ${EDGE}; }
      ${S}:not(.pp-off) .hubtabs button:nth-child(6n+3) ha-icon { color: #4fd1c5; } ${S}.pp-a .hubtabs button:nth-child(6n+3) span, ${S}.pp-c .hubtabs button:nth-child(6n+3) span { color: #0a5a54; filter: var(--kfs); }
      ${S}:not(.pp-off) .etabs button:nth-child(6n+3) ha-icon { color: #4fd1c5; } ${S}.pp-a .etabs button:nth-child(6n+3) span, ${S}.pp-c .etabs button:nth-child(6n+3) span { color: #0a5a54; filter: var(--kfs); }
      ${S}:not(.pp-off) .favkind button:nth-child(6n+3) ha-icon { color: #4fd1c5; } ${S}.pp-a .favkind button:nth-child(6n+3) span, ${S}.pp-c .favkind button:nth-child(6n+3) span { color: #0a5a54; filter: var(--kfs); }
      ${S}:not(.pp-off) .bbtns .ib:nth-child(3) ha-icon { color: #4fd1c5; filter: var(--kf) ${EDGE}; }
      ${S}:not(.pp-off) .hubtabs button:nth-child(6n+4) ha-icon { color: #ffa94d; } ${S}.pp-a .hubtabs button:nth-child(6n+4) span, ${S}.pp-c .hubtabs button:nth-child(6n+4) span { color: #8a4208; filter: var(--kfs); }
      ${S}:not(.pp-off) .etabs button:nth-child(6n+4) ha-icon { color: #ffa94d; } ${S}.pp-a .etabs button:nth-child(6n+4) span, ${S}.pp-c .etabs button:nth-child(6n+4) span { color: #8a4208; filter: var(--kfs); }
      ${S}:not(.pp-off) .favkind button:nth-child(6n+4) ha-icon { color: #ffa94d; } ${S}.pp-a .favkind button:nth-child(6n+4) span, ${S}.pp-c .favkind button:nth-child(6n+4) span { color: #8a4208; filter: var(--kfs); }
      ${S}:not(.pp-off) .bbtns .ib:nth-child(4) ha-icon { color: #ffa94d; filter: var(--kf) ${EDGE}; }
      ${S}:not(.pp-off) .hubtabs button:nth-child(6n+5) ha-icon { color: #6ec6ff; } ${S}.pp-a .hubtabs button:nth-child(6n+5) span, ${S}.pp-c .hubtabs button:nth-child(6n+5) span { color: #1f5fa3; filter: var(--kfs); }
      ${S}:not(.pp-off) .etabs button:nth-child(6n+5) ha-icon { color: #6ec6ff; } ${S}.pp-a .etabs button:nth-child(6n+5) span, ${S}.pp-c .etabs button:nth-child(6n+5) span { color: #1f5fa3; filter: var(--kfs); }
      ${S}:not(.pp-off) .favkind button:nth-child(6n+5) ha-icon { color: #6ec6ff; } ${S}.pp-a .favkind button:nth-child(6n+5) span, ${S}.pp-c .favkind button:nth-child(6n+5) span { color: #1f5fa3; filter: var(--kfs); }
      ${S}:not(.pp-off) .bbtns .ib:nth-child(5) ha-icon { color: #6ec6ff; filter: var(--kf) ${EDGE}; }
      ${S}:not(.pp-off) .hubtabs button:nth-child(6n+6) ha-icon { color: #c9a3ff; } ${S}.pp-a .hubtabs button:nth-child(6n+6) span, ${S}.pp-c .hubtabs button:nth-child(6n+6) span { color: #7a3fa3; filter: var(--kfs); }
      ${S}:not(.pp-off) .etabs button:nth-child(6n+6) ha-icon { color: #c9a3ff; } ${S}.pp-a .etabs button:nth-child(6n+6) span, ${S}.pp-c .etabs button:nth-child(6n+6) span { color: #7a3fa3; filter: var(--kfs); }
      ${S}:not(.pp-off) .favkind button:nth-child(6n+6) ha-icon { color: #c9a3ff; } ${S}.pp-a .favkind button:nth-child(6n+6) span, ${S}.pp-c .favkind button:nth-child(6n+6) span { color: #7a3fa3; filter: var(--kfs); }
      ${S}:not(.pp-off) .bbtns .ib:nth-child(6) ha-icon { color: #c9a3ff; filter: var(--kf) ${EDGE}; }
      ${S}.pp-b :is(.hubtabs button, .etabs button, .favkind button) span { background: linear-gradient(90deg, #c0392b, #d9822b 20%, #c9a21f 40%, #2f9e6f 60%, #2b78c9 80%, #8a4fc9); -webkit-background-clip: text; background-clip: text; color: transparent; -webkit-text-fill-color: transparent; filter: var(--kfl); }
      ${S}.pp-off :is(.hubtabs button, .etabs button, .favkind button) span { color: #4d5759; }
      /* 0.40: power row without a heading (the symbol says it): switch and Toggle side by side, same height */
      ${S} .rpow .pwlab { display: none !important; }
      ${S} .rpow .pwrow { display: flex; flex-wrap: nowrap; align-items: center; justify-content: flex-start; gap: 14px; padding: 2px 0; }
      ${S} .rpow .pwrow > .pwknob, ${S} .rpow .pwrow > span.pwio { flex: 0 0 auto; grid-column: auto; justify-self: auto; }
      ${S} .rpow .pwrow .key.pwtg { flex: 0 0 auto; width: auto; min-width: 120px; min-height: 46px; height: 46px; flex-direction: row; gap: 8px; padding: 0 16px; margin: 0; }
      ${S} .block.rpow { padding-top: 0; padding-bottom: 0; min-height: 0; }
      /* pebble: text and badges stay inside the stone (the oval ends are narrower than the box) */
      ${S} .tile:not(.locked) { padding-left: 20px; padding-right: 20px; } ${S} .tile.dev:not(.locked) { padding-bottom: 18px; }
      ${S} .tile:not(.locked) span { max-width: 100%; overflow-wrap: break-word; hyphens: auto; }
      ${S} .hubtabs button { padding-left: 18px; padding-right: 24px; max-width: min(100%, 460px); }
      ${S} .hubtabs button small { flex: 0 50 auto; min-width: 0; overflow: hidden; text-overflow: ellipsis; }
      ${S} .hubtabs button span:not(.fdot):not(.ico) { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; min-width: 0; }
      ${S} .hubtabs button .fdot { right: 14px; }
      /* the room symbol sits on the stone itself: no round plate, no ring */
      ${S} :is(.hubtabs button, .hubtabs button.sel, .hubtabs.stonebox button, .hubpick) span.ico { background: none !important; box-shadow: none !important; border: 0 !important; filter: none !important; outline: none !important; }
      ${S} :is(.hubtabs button, .hubpick) .ico::before, ${S} :is(.hubtabs button, .hubpick) .ico::after { box-shadow: none !important; border: 0 !important; }
      ${S} .hubpick .stag, ${S} .hubtabs .stag { right: -2px; bottom: -2px; }
      /* menu stones: room for the symbol inside the rounded ends; profile and full screen share one row */
      ${S} .mentry { padding-left: 26px; padding-right: 22px; }
      /* room bar: room for the shadows (the bar scrolls sideways and clips otherwise) */
      ${S} .hubtabs { padding: 6px 8px 18px; margin: -6px -8px -14px !important; }
      /* the pop-up menu: stones differ a little in tilt and size */
      ${S} .mentry:nth-child(4n+1) { transform: rotate(-.7deg); } ${S} .mentry:nth-child(4n+2) { transform: rotate(.6deg) scale(.985); } ${S} .mentry:nth-child(4n+3) { transform: rotate(.4deg); } ${S} .mentry:nth-child(4n+4) { transform: rotate(-.5deg) scale(.99); }
      ${S} .mentry { min-height: 52px; }
      /* pop-ups scroll or clip at their edge: room for the stone shadows */
      ${S} :is(.hmenu, .win) { padding: 12px 14px 26px !important; }
      ${S} .plist { padding: 6px 8px 16px; margin: -6px -8px 0; }
      ${S} :is(.pitem, .profrow):nth-child(4n+1) { transform: rotate(-.5deg); } ${S} :is(.pitem, .profrow):nth-child(4n+2) { transform: rotate(.5deg) scale(.99); } ${S} :is(.pitem, .profrow):nth-child(4n+3) { transform: rotate(.3deg); } ${S} :is(.pitem, .profrow):nth-child(4n+4) { transform: rotate(-.4deg) scale(.99); }
      /* power row of a device: I / O / Toggle as one full-width row of three stones */
      ${S} .rpow .pwrow { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)) minmax(0, 1.45fr); gap: 12px; align-items: center; padding: 6px 12px; }
      ${S} .rpow .pwrow .key.pwtg { min-width: 0; padding: 0 12px; } ${S} .rpow .pwrow:has(> .pwknob) { display: flex; gap: 16px; } ${S} .rpow .pwrow > .pwknob ~ .key.pwtg { min-width: 128px; }
      ${S} .pwlab { grid-column: 1 / -1; color: var(--hr-text); font-weight: 600; text-shadow: 0 1px 2px rgba(0,60,70,.45); }
      ${S} span.pwio { display: contents; } ${S} .key.pwio, ${S} .key.pwtg { width: auto; min-height: 50px; flex-direction: column; gap: 1px; padding: 4px 8px; }
      ${S} .pwrow > .pwknob { grid-column: span 2; justify-self: start; }
      ${S} .key.pwio:nth-child(1) { --pr: 60% 40% 48% 52% / 56% 48% 52% 44%; } ${S} .key.pwio:nth-child(2) { --pr: 38% 62% 54% 46% / 48% 58% 42% 52%; } ${S} .key.pwtg { --pr: 52% 48% 40% 60% / 60% 44% 56% 40%; }
      /* the pager clips at its edge: give shadows room, no frame */
      ${S} .pager { border-radius: 0; margin: -8px -12px -20px; } ${S} .pager .pane { padding: 10px 14px 22px; }
      /* selectable chips (security card): same look as the device tiles, no extra pill inside */
      ${S} .fchip span { background: transparent !important; color: inherit !important; box-shadow: none !important; padding: 9px 20px; border-radius: 0; }
      ${S} .fchip:has(input:checked) { --fl: ${DROPS}; color: #17403e !important; box-shadow: inset 0 1px 1px rgba(255,255,255,.7), inset 0 -3px 6px rgba(0,0,0,.25), 0 5px 7px rgba(0,40,45,.5), 0 0 14px rgba(60,200,190,.4) !important;
        background: var(--fl), ${NOISE}, radial-gradient(ellipse at 26% 18%, rgba(255,255,255,.4), transparent 44%), linear-gradient(150deg, #a7c4c4, #7ea5a6) !important; }
      @media (prefers-reduced-motion: reduce) { ${S} *, ${S} *::after { animation: none !important; transition: none !important; } }
      /* ---------- time block and security card (0.43): in the sand text and symbols are pressed in without colour, on a stone they are painted ---------- */
      ${S} :is(.wtitle, .wsub, .ztl b, .ztl span, .chead .etitle, summary.etitle, .secstate b, .secstate button, .secnow > span, .tnote > span, .cmain b, .cmain small) { color: #684e22 !important; text-shadow: 0 1px 0 rgba(255,250,225,.75), 0 -1px 1px rgba(70,42,5,.6) !important; filter: none !important; }
      ${S} :is(.ztl b, .wtitle, .secstate b, .cmain b) { color: #5e4519 !important; }
      ${S} :is(.secstate, .secinfo, .secnow, .seclog, .secnote, .tnote, .cmain) > ha-icon { color: #6b5025 !important; filter: drop-shadow(0 1px 0 rgba(255,250,225,.75)) drop-shadow(0 -1px .5px rgba(70,42,5,.6)) !important; }
      ${S} .hubwarn.tnote { border: none !important; background: ${NOISE}, linear-gradient(180deg, var(--sand1), var(--sand2)) !important; box-shadow: 0 8px 20px rgba(0,60,70,.4), inset 0 1px 1px rgba(255,255,255,.5) !important; }
      ${S} .whead { border-bottom: 0; box-shadow: 0 1px 0 rgba(255,250,225,.6), inset 0 -1px 1px rgba(90,60,15,.35); }
      ${S} :is(.zt, .tnote) .pbtn span { color: #2b3032 !important; font-weight: 600; filter: var(--kfs); }
      ${S} :is(.zt .pbtn, .tnote .pbtn, .favkind button:not(.sel)) ha-icon { color: #f6efdb !important; filter: var(--kf) drop-shadow(0 .5px 1.2px rgba(0,0,0,.42)) !important; } ${S} .favkind button span { font-weight: 600; }
      ${S} .offin { color: #a8321f !important; font-weight: 700; filter: var(--kfs); } ${S} .cbar .offb ha-icon { color: #ff7a6b !important; }
      ${S} .seclog.sep.k-on, ${S} .seclog.sep.k-on ha-icon { color: #5e4519; } ${S} .seclog.sep.k-on { font-weight: 700; }
      ${S} .shead > ha-icon { color: #fff !important; filter: var(--kf); }
`;

// Style sheet shared by both cards and all skins. A rule for a single skin belongs into skins/<name>.js, never in here.
// --hr-cols (number of columns) is set on ha-card by render.js when the card YAML asks for another number than 3.

export const BASE_CSS = `
      :host { --hr-accent: var(--primary-color); --hr-on-accent: var(--text-primary-color, #fff); --hr-text: var(--primary-text-color);
        --hr-muted: var(--secondary-text-color); --hr-tile-bg: var(--secondary-background-color); --hr-key-bg: var(--secondary-background-color);
        --hr-radius: 14px; --hr-tile-radius: 16px; --hr-panel-bg: transparent; --hr-danger: var(--error-color, #db4437); }
      ha-card { position: relative; padding: 16px; display: flex; flex-direction: column; gap: 22px; color: var(--hr-text);
        background: var(--hr-frame, var(--hr-card-bg, var(--card-background-color))); }
      .edit { position: absolute; top: 8px; right: 8px; border: none; background: var(--hr-tile-bg); color: var(--hr-muted); cursor: pointer; opacity: 0.85; width: 34px; height: 34px; border-radius: 50%; display: flex; align-items: center; justify-content: center; }
      .edit:hover { opacity: 1; }
      section { display: flex; flex-direction: column; gap: 14px; }
      .below { display: flex; flex-direction: column; gap: 16px; } .pwrap, .pcol, .pside, .xwide { display: contents; }
      .physoffer { display: flex; align-items: center; gap: 10px; padding: 10px 12px; border-radius: 14px; background: color-mix(in srgb, var(--hr-accent) 14%, transparent); font-size: 0.9em; } .physoffer span { flex: 1; } .physoffer button { border: none; border-radius: 10px; padding: 8px 14px; font: inherit; cursor: pointer; background: var(--hr-key-bg); color: var(--hr-text); } .physoffer button.yes { background: var(--hr-accent); color: var(--hr-on-accent); }
            @container (min-width: 900px) {
        .lay-auto section:has(> .below), .lay-wide section:has(> .below) { display: grid; grid-template-columns: 210px minmax(0, 1fr); column-gap: 22px; row-gap: 0; align-items: start;
          grid-template-areas: "hdr hdr" "box box" "link link" "cap below" "pager below"; grid-template-rows: auto auto auto auto 1fr; }
        .lay-auto section:has(> .below) > *, .lay-wide section:has(> .below) > * { min-width: 0; margin-bottom: 12px; }
        .lay-auto section:has(> .below) > .hdr, .lay-wide section:has(> .below) > .hdr { grid-area: hdr; display: flex; flex-direction: column; align-items: stretch; gap: 8px; }
        .lay-auto section:has(> .below) > .hdr .hubtabs, .lay-wide section:has(> .below) > .hdr .hubtabs { margin: 0; flex: 0 1 auto; } .lay-auto section:has(> .below) .hubtabs button, .lay-wide section:has(> .below) .hubtabs button { flex: 0 0 auto; }
        .lay-auto section > .helpbox, .lay-wide section > .helpbox, .lay-auto section > .infopanel, .lay-wide section > .infopanel { grid-area: box; }
        .lay-auto section > .linkbar, .lay-wide section > .linkbar { grid-area: link; }
        .lay-auto section > .stripcap, .lay-wide section > .stripcap { grid-area: cap; display: block; font-size: 0.68em; font-weight: 600; letter-spacing: .12em; text-transform: uppercase; color: var(--hr-muted); margin-bottom: 6px; }
        .lay-auto section > .pager, .lay-wide section > .pager { grid-area: pager; }
        .lay-auto section > .below, .lay-wide section > .below { grid-area: below; margin-bottom: 0; }
        .lay-auto .rooms-lab, .lay-wide .rooms-lab, .lay-auto .hubtabs small, .lay-wide .hubtabs small { display: inline; }
        .lay-auto section:has(> .below) .grid, .lay-wide section:has(> .below) .grid { grid-template-columns: 1fr !important; }
        .lay-auto section:has(> .below) .grid .tile, .lay-wide section:has(> .below) .grid .tile { flex-direction: row; justify-content: flex-start; gap: 10px; min-height: 46px; padding: 8px 12px; text-align: left; grid-column: auto !important; }
        .lay-auto section:has(> .below) .grid .tile.off, .lay-wide section:has(> .below) .grid .tile.off { justify-content: center; }
        .lay-auto section:has(> .below) .devlist, .lay-wide section:has(> .below) .devlist { grid-template-columns: 1fr !important; }
        .lay-auto section:has(> .below) .tile.dev, .lay-wide section:has(> .below) .tile.dev { flex-direction: row; justify-content: flex-start; gap: 10px; min-height: 46px; padding: 8px 12px; text-align: left; flex-wrap: wrap; }
        .lay-auto section:has(> .below) .tile.dev small, .lay-wide section:has(> .below) .tile.dev small { flex-basis: 100%; padding-left: 34px; margin-top: -6px; text-align: left; }
        .lay-auto .below .directbox .cells, .lay-wide .below .directbox .cells { grid-template-columns: repeat(auto-fill, minmax(112px, 1fr)); }
        .lay-auto .below, .lay-wide .below { display: grid; grid-template-columns: minmax(300px, 460px) repeat(auto-fill, minmax(250px, 1fr)); grid-auto-flow: dense; gap: 16px; align-items: start; }
        .lay-auto .below > .pwrap, .lay-wide .below > .pwrap, .lay-auto .below .pside, .lay-wide .below .pside, .lay-auto .below .xwide, .lay-wide .below .xwide { display: contents; }
        .lay-auto .below .pcol, .lay-wide .below .pcol { display: flex; flex-direction: column; gap: 16px; grid-column: 1; grid-row: span 4; }
        .lay-auto .below .pcol .panel, .lay-wide .below .pcol .panel { margin: 0; max-width: none; }
        .lay-auto .below > .devremote, .lay-wide .below > .devremote { display: contents; }
        .lay-auto .below .devhead, .lay-wide .below .devhead, .lay-auto .below .block.power, .lay-wide .below .block.power { grid-column: 1 / -1; }
        .lay-auto .below .block.kbd, .lay-wide .below .block.kbd, .lay-auto .below .block.sym, .lay-wide .below .block.sym,
        .lay-auto .below .block.wide, .lay-wide .below .block.wide, .lay-auto .below .block.short, .lay-wide .below .block.short,
        .lay-auto .below .block.direct, .lay-wide .below .block.direct, .lay-auto .below .block.numpad, .lay-wide .below .block.numpad { grid-column: 1 / -1; }
      }
      .lay-narrow .pwrap { display: contents; }
      .head { display: flex; justify-content: space-between; align-items: center; gap: 12px; padding-right: 28px; }
      .hub { font-size: 1.1em; font-weight: 500; }
      .status { display: inline-flex; align-items: center; gap: 8px; font-size: 0.85em; padding: 5px 12px 5px 10px; border-radius: 999px; background: transparent; color: var(--hr-muted);
        border: 1px solid var(--divider-color, rgba(128,128,128,.35)); }
      .sdot { width: 8px; height: 8px; border-radius: 50%; background: var(--hr-muted); opacity: .55; flex: none; }
      .status.active { background: color-mix(in srgb, var(--hr-accent) 14%, transparent); color: var(--hr-accent); border-color: color-mix(in srgb, var(--hr-accent) 45%, transparent); }
      .status.active .sdot { background: var(--hr-accent); opacity: 1; box-shadow: 0 0 8px var(--hr-accent); }
      .status.busy .sdot { animation: pulse 1s ease-in-out infinite; }
      .locked { opacity: 0.35; filter: grayscale(1); pointer-events: none; }
      .tile.locked { pointer-events: auto; cursor: not-allowed; opacity: 0.7; filter: none; position: relative; overflow: hidden; background: linear-gradient(rgba(108,140,255,.16), rgba(108,140,255,.16)), var(--hr-tile-bg); }
      .tile .lockic { position: absolute; top: 6px; right: 6px; --mdc-icon-size: 16px !important; color: #8fa6ff !important; }
      .tile.locked::after { content: ""; position: absolute; inset: 0; background: color-mix(in srgb, var(--hr-accent) 45%, transparent); opacity: 0; pointer-events: none; }
      .tile.locked.holding::after { opacity: 1; transition: opacity .7s linear; }
      .tile.holdsw { position: relative; overflow: hidden; -webkit-touch-callout: none; user-select: none; -webkit-user-select: none; touch-action: manipulation; }
      .tile.holdsw::after { content: ""; position: absolute; inset: 0; background: color-mix(in srgb, var(--hr-accent) 45%, transparent); opacity: 0; pointer-events: none; }
      .tile.holdsw.holding::after { opacity: 1; transition: opacity .7s linear; }
      .tile.seclocked { cursor: not-allowed; }
      /* hint bubble (own element, so a skin's ::before cannot hide it); colours and shape come from the skin (--hint-*) */
      .hintbub { position: absolute; left: 4px; right: 4px; bottom: 4px; z-index: 5; display: block; font-style: normal; font-weight: 400; font-size: 0.7rem; line-height: 1.25; text-align: center; white-space: normal; text-transform: none; letter-spacing: 0; padding: 3px 6px; pointer-events: none; background: var(--hint-bg, #222); color: var(--hint-fg, #fff) !important; border: var(--hint-bd, 0); box-shadow: var(--hint-sh, none); border-radius: var(--hint-r, 8px); text-shadow: none; filter: none; transform: none; animation: none; }
      .actbtn > .hintbub { bottom: 6px; }
      .holdoff > .hintbub { left: auto; right: 0; bottom: auto; top: calc(100% + 4px); z-index: 20; width: max-content; max-width: 70vw; white-space: nowrap; padding: 4px 8px; font-size: 0.75rem; }
      .hintbub ha-icon, .hintbub::before, .hintbub::after { display: none !important; }
      .tile.holdoff > .hintbub { left: 4px; right: 4px; top: auto; bottom: 4px; width: auto; white-space: normal; }
      /* strong enough to win over skin rules that colour everything inside an active or pressed tile */
      ha-card [data-hint][data-hinttext] > i.hintbub.hintbub { background: var(--hint-bg, #222) !important; color: var(--hint-fg, #fff) !important; -webkit-text-fill-color: currentColor; border: var(--hint-bd, 0) !important; border-radius: var(--hint-r, 8px) !important; box-shadow: var(--hint-sh, none) !important; text-shadow: none !important; filter: none !important; opacity: 1 !important; font-family: inherit; }
      .tile.ts-text { min-height: 56px; } .tile.ts-icon { min-height: 64px; } .tile.ts-icon ha-icon { --mdc-icon-size: 32px; }
      .colorful .cell ha-icon, .colorful .helpkey.inp ha-icon { color: var(--hr-accent); }
      .colorful .power .key ha-icon { color: var(--hr-text); }
      .colorful .key.pon ha-icon { color: #43a047; } .colorful .key.poff ha-icon { color: #e53935; }
      .colorful .rocker .rk ha-icon { color: var(--hr-text); }
      .kbd { gap: 6px; } .kbhead { display: flex; justify-content: space-between; align-items: center; margin-bottom: 2px; }
      .kbsw { display: flex; gap: 2px; padding: 2px; border-radius: 8px; background: var(--hr-tile-bg); }
      .kbsw button { border: none; font: inherit; font-size: 0.7em; padding: 3px 8px; border-radius: 6px; background: none; color: var(--hr-muted); cursor: pointer; } .kbsw button.sel { background: var(--hr-accent); color: var(--hr-on-accent); }
      .kbrow { display: flex; gap: 4px; } .kbrow.f .kk { font-size: 0.68em; }
      .kbtools { display: flex; gap: 8px; justify-content: flex-end; } .physsw { display: flex; align-items: center; gap: 8px; text-transform: none; letter-spacing: 0; font-size: 1.05em; color: var(--hr-text); }
      .physlive { display: flex; align-items: center; gap: 12px; padding: 14px; border-radius: 14px; background: color-mix(in srgb, var(--hr-accent) 12%, transparent); color: var(--hr-accent); }
      .physlive div { flex: 1; color: var(--hr-text); font-size: 0.9em; } .physlive small { display: block; color: var(--hr-muted); } .block.physon { outline: 2px solid var(--hr-accent); outline-offset: -2px; }
      .kk.ic { flex-direction: column; gap: 1px; } .kk.ic span { font-size: 0.6em; color: var(--hr-muted); line-height: 1; } .kk.ic ha-icon { --mdc-icon-size: 17px !important; }
      .kk.isfav.shiftkey { background: var(--hr-accent); color: var(--hr-on-accent); } .kk.shiftkey.isfav span { color: var(--hr-on-accent); }
      @container (max-width: 380px) { .kk.ic span { display: none; } }
      .block.sym .cells { grid-template-columns: repeat(auto-fill, minmax(40px, 1fr)); } .block.wide .cells { grid-template-columns: repeat(auto-fill, minmax(128px, 1fr)); } .kbrow.m .kk { max-width: none; }
      .block.short .cells { grid-template-columns: repeat(auto-fill, minmax(84px, 1fr)); } .block.short .cell { white-space: nowrap; }
      .kk { flex: 1 1 0; min-width: 0; min-height: 38px !important; padding: 0 !important; font-size: 0.85em; justify-content: center; } .kk.ghost { background: none; }
      .kk.space { flex: 4 1 0; } .kk.enter { flex: 1.5 1 0; } .kbrow.m .kk { font-size: 0.72em; }
      .infohead { display: flex; align-items: center; gap: 10px; padding-bottom: 8px; margin-bottom: 4px; border-bottom: 1px solid color-mix(in srgb, var(--hr-muted) 25%, transparent); }
      .infohead .sdot.ok { background: #43a047; opacity: 1; box-shadow: 0 0 8px #43a047; } .infohead .sdot.bad { background: var(--hr-danger); opacity: 1; }
      .infohead > ha-icon { --mdc-icon-size: 18px; flex: none; color: var(--hr-muted); } .infohead b { flex: 1; font-weight: 500; } .infohead span { color: var(--hr-muted); font-size: 0.9em; }
      .directbox { display: flex; flex-direction: column; gap: 8px; } .block.direct summary { cursor: pointer; }
      .dnow { display: flex; align-items: center; gap: 8px; font-size: 0.85em; color: var(--hr-accent); } .dnow ha-icon { --mdc-icon-size: 18px; }
      .pnt { display: none; }
      .key.svc { background: var(--c); color: var(--fg); }
      .key.svc ha-icon { color: var(--fg); --mdc-icon-size: 26px; } .key.svc small { font-size: 0.72em; opacity: .9; } .appcell.svc { min-height: 46px; } .key.svc b { font-size: 0.92em; font-weight: 700; letter-spacing: -0.01em; text-align: center; line-height: 1.1; }
      .appcell.svc.on { box-shadow: inset 0 0 0 2px #fff, 0 0 12px 1px var(--c); }
      .appcell.svc.starting { animation: svcpulse 1.1s ease-in-out infinite; }
      @keyframes svcpulse { 0%, 100% { box-shadow: inset 0 0 0 2px #fff8, 0 0 6px 0 var(--c); filter: brightness(1); } 50% { box-shadow: inset 0 0 0 2px #fff, 0 0 20px 4px var(--c); filter: brightness(1.25); } }
      .key.color span { font-size: 0.62em; font-weight: 700; color: #fff; text-shadow: 0 0 2px rgba(0,0,0,.6); }
      .ic-row.on { transform: translateY(1px); box-shadow: inset 0 2px 5px rgba(0,0,0,.4), inset 0 0 0 2px var(--hr-accent); background: linear-gradient(color-mix(in srgb, var(--hr-accent) 18%, transparent), color-mix(in srgb, var(--hr-accent) 18%, transparent)), var(--hr-key-bg); }
      .ic-row.on ha-icon { color: var(--hr-accent) !important; }
      .dtext { display: flex; gap: 6px; } .dtext input { flex: 1; min-width: 0; font: inherit; padding: 10px 12px; border-radius: var(--hr-radius); border: 1px solid var(--divider-color, #444); background: var(--hr-tile-bg); color: var(--hr-text); }
      .dtext .key { width: 42px; flex: none; } .dtext .key ha-icon { --mdc-icon-size: 22px; } .appcell, .ic-row { flex-direction: column; min-height: 58px; gap: 4px; } .appcell ha-icon, .ic-row ha-icon { --mdc-icon-size: 22px; } .appcell span, .ic-row span { font-size: 0.78em; }
      .raw pre { max-height: 220px; overflow: auto; font-size: 0.72em; margin: 8px 0 0; color: var(--hr-muted); white-space: pre-wrap; } .raw summary { cursor: pointer; }
      .linkbar { display: flex; align-items: center; gap: 10px; padding: 8px 8px 8px 14px; border-radius: 999px; font-size: 0.85em;
        background: color-mix(in srgb, var(--hr-accent) 14%, var(--hr-tile-bg)); }
      .linkbar ha-icon { --mdc-icon-size: 18px; color: var(--hr-accent); flex: none; }
      .linkbar { flex-wrap: wrap; border-radius: 22px; } .linkbar span { flex: 1 1 150px; min-width: 0; } .linkbar button { margin-left: auto; }
      .linkbar button { border: none; cursor: pointer; font: inherit; padding: 6px 14px; border-radius: 999px; background: var(--hr-accent); color: var(--hr-on-accent); white-space: nowrap; }
      .helpbtn { display: flex; align-items: center; gap: 8px; width: 100%; box-sizing: border-box; border: none; cursor: pointer; font: inherit; font-size: 0.9em; padding: 10px 14px;
        border-radius: 999px; background: var(--hr-tile-bg); color: var(--hr-muted); }
      .helpbtn span { flex: 1; text-align: left; }
      .helpbtn ha-icon { --mdc-icon-size: 20px; }
      .helpbtn.sel { color: var(--hr-accent); }
      .helpbox { display: flex; flex-direction: column; gap: 12px; padding: 14px; border-radius: 18px; background: color-mix(in srgb, var(--hr-accent) 8%, var(--hr-tile-bg));
        border: 1px solid color-mix(in srgb, var(--hr-accent) 22%, transparent); animation: drop .18s ease-out; }
      @keyframes drop { from { opacity: 0; transform: translateY(-6px); } }
      .htitle { font-size: 0.75em; text-transform: uppercase; letter-spacing: 0.08em; color: var(--hr-muted); }
      .hlist { display: flex; flex-direction: column; gap: 8px; }
      .hrow { display: flex; align-items: center; gap: 12px; padding: 8px 10px; border-radius: 14px; background: var(--hr-card-bg, var(--card-background-color)); }
      .hdev { display: flex; align-items: center; gap: 10px; flex: 1; min-width: 0; }
      .hdev ha-icon { --mdc-icon-size: 28px; color: var(--hr-accent); flex: none; }
      .hdev span { font-size: 0.9em; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; display: flex; flex-direction: column; }
      .hdev span small { font-size: 0.78em; color: var(--hr-muted); } .nocmd { color: var(--hr-muted); font-size: 0.75em; }
      .hkeys { display: flex; gap: 6px; flex: none; }
      .helpkey { flex: none; min-width: 46px; min-height: 40px; gap: 6px; font-size: 0.85em; padding: 0 12px; }
      .helpkey ha-icon { --mdc-icon-size: 20px; }
      .helpkey b { font-weight: 500; white-space: nowrap; }
      .helpall { display: flex; align-items: center; justify-content: center; gap: 8px; border: none; cursor: pointer; font: inherit; padding: 12px; border-radius: var(--hr-radius);
        background: var(--hr-accent); color: var(--hr-on-accent); }
      .helpall ha-icon { --mdc-icon-size: 20px; }
      .busy { animation: pulse 1.4s ease-in-out infinite; }
      .grid { display: grid; grid-template-columns: repeat(var(--hr-cols, 3), minmax(0, 1fr)); gap: 10px; }
      .tile { display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 8px; min-height: 80px; padding: 10px 6px;
        border: none; border-radius: var(--hr-tile-radius); cursor: pointer; font: inherit; color: var(--hr-text); background: var(--hr-tile-bg);
        transition: background 0.2s, color 0.2s, transform 0.1s; }
      .tile:active { transform: scale(0.97); }
      .tile ha-icon { flex: none; --mdc-icon-size: 28px; color: var(--hr-muted); }
      .tile span { font-size: 0.85em; line-height: 1.2; text-align: center; overflow-wrap: anywhere; hyphens: auto; }
      .tile.on { background: color-mix(in srgb, var(--hr-accent) 14%, var(--hr-tile-bg)); color: var(--hr-accent); box-shadow: inset 0 0 0 2px var(--hr-accent), 0 0 14px color-mix(in srgb, var(--hr-accent) 40%, transparent); }
      .tile.on ha-icon { color: var(--hr-accent); }
      .as-icon .tile.on { background: var(--hr-tile-bg); color: var(--hr-text); box-shadow: none; font-weight: 700; }
      .as-icon .tile.on ha-icon { color: var(--hr-accent); filter: drop-shadow(0 0 5px var(--hr-accent)) drop-shadow(0 0 12px color-mix(in srgb, var(--hr-accent) 55%, transparent)); }
      .as-icon .tile.dev.sel { outline: none; background: var(--hr-tile-bg); font-weight: 700; } .as-icon .tile.dev.sel ha-icon { color: var(--hr-accent); filter: drop-shadow(0 0 5px var(--hr-accent)) drop-shadow(0 0 12px color-mix(in srgb, var(--hr-accent) 55%, transparent)); }
      .as-icon .tile.on.ts-text { background: var(--hr-tile-bg); color: var(--hr-accent); box-shadow: none; font-weight: 700; text-shadow: 0 0 6px var(--hr-accent), 0 0 14px color-mix(in srgb, var(--hr-accent) 60%, transparent); }
      .as-fill .tile.on { background: var(--hr-accent); color: var(--hr-on-accent); box-shadow: none; } .as-fill .tile.on ha-icon { color: var(--hr-on-accent); }
      /* starting: the tile is pressed slowly and comes up again until the activity runs; skins only set --pr-t (how it moves) and --pr-f (how its light changes) */
      .tile.going { --pr-t: scale(.94); --pr-f: brightness(.8); position: relative; animation: hdpress 2.2s ease-in-out infinite; outline: 2px solid var(--hr-accent); outline-offset: -2px; } .tile.off.going { outline-color: var(--hr-danger, #e53935); }
      @keyframes hdpress { 0%, 10%, 100% { transform: none; filter: brightness(1); } 50%, 62% { transform: var(--pr-t); filter: var(--pr-f); } }
      @media (prefers-reduced-motion: reduce) { .tile.going { animation: none !important; } }
      .tile.off { flex-direction: row; gap: 10px; }
      .tile.off ha-icon { color: var(--hr-danger); --mdc-icon-size: 34px; } .tile.off.fired ha-icon { color: #fff; }
      
      .editbar { display: flex; justify-content: space-between; align-items: center; gap: 12px; color: var(--hr-muted); font-size: 0.9em; }
      .editbar select { font: inherit; padding: 4px 8px; border-radius: 8px; background: var(--hr-select-bg, var(--hr-tile-bg)); color: var(--hr-text); border: 1px solid var(--divider-color, #444); }
      .panel { display: grid; --c1: 64px; --c3: 64px; grid-template-columns: var(--c1) minmax(0, 1fr) var(--c3); align-items: center; gap: 10px; padding: 14px 8px; border-radius: 24px; background: var(--hr-panel-bg); }
      .rocker { display: flex; flex-direction: column; align-items: stretch; gap: 6px; padding: 6px; border-radius: var(--hr-rocker-radius, 32px); background: var(--hr-tile-bg); height: 100%; justify-content: space-between; }
      .rocker.none { background: none; }
      .rl { font-size: 0.8em; font-weight: 600; text-align: center; color: var(--hr-muted); text-transform: uppercase; letter-spacing: 0.05em; }
      .key { border: none; cursor: pointer; touch-action: manipulation; color: var(--hr-text); background: var(--hr-key-bg);
        display: flex; align-items: center; justify-content: center; font: inherit; border-radius: var(--hr-radius); box-shadow: var(--hr-key-shadow, none); }
      .key ha-icon { --mdc-icon-size: 26px; }
      .key:active, .key.lit { background: var(--hr-accent); color: var(--hr-on-accent); }
      .ks-flat .key, .ks-flat .tile, .ks-flat .rocker, .ks-flat .dpad { box-shadow: none; background-image: none; }
      .ks-raised .key:not(.ghost):not(.lit) { box-shadow: inset 0 1px 0 rgba(255,255,255,.14), inset 0 -2px 0 rgba(0,0,0,.25), 0 2px 4px rgba(0,0,0,.35); background-image: linear-gradient(rgba(255,255,255,.07), rgba(0,0,0,.08)); }
      .ks-raised .key:active { transform: translateY(1px); box-shadow: inset 0 2px 3px rgba(0,0,0,.35); }
      .key { --lc: var(--hr-accent); transition: box-shadow .2s, background .2s, color .2s, filter .2s; } .key.svc { --lc: var(--c); }
      .g-ring .key:active, .g-glow .key:active, .g-see .key:active, .g-both .key:active { background: var(--hr-key-bg); color: var(--hr-text); }
      .g-ring .key.svc:active, .g-glow .key.svc:active, .g-see .key.svc:active, .g-both .key.svc:active { background: var(--c); color: var(--fg); }
      .g-ring .key.lit, .g-ring .tile.lit { background: var(--hr-key-bg); color: var(--lc, var(--hr-accent)); box-shadow: inset 0 0 0 2px var(--lc, var(--hr-accent)); }
      .g-see .key.lit, .g-see .tile.lit { background: color-mix(in srgb, var(--lc, var(--hr-accent)) 10%, transparent); color: var(--lc, var(--hr-accent)); text-shadow: 0 0 8px var(--lc, var(--hr-accent)); box-shadow: inset 0 0 0 2px var(--lc, var(--hr-accent)), inset 0 0 18px color-mix(in srgb, var(--lc, var(--hr-accent)) 45%, transparent); }
      .g-glow .key.lit, .g-glow .tile.lit { background: var(--hr-key-bg); color: var(--lc, var(--hr-accent)); box-shadow: 0 0 14px 2px var(--lc, var(--hr-accent)), inset 0 0 0 1px var(--lc, var(--hr-accent)); }
      .g-both .key.lit, .g-both .tile.lit { background: color-mix(in srgb, var(--lc, var(--hr-accent)) 10%, transparent); color: var(--lc, var(--hr-accent)); text-shadow: 0 0 8px var(--lc, var(--hr-accent)); box-shadow: 0 0 16px 3px color-mix(in srgb, var(--lc, var(--hr-accent)) 70%, transparent), inset 0 0 0 2px var(--lc, var(--hr-accent)), inset 0 0 18px color-mix(in srgb, var(--lc, var(--hr-accent)) 45%, transparent); }
      .g-ring .key.svc.lit, .g-glow .key.svc.lit, .g-see .key.svc.lit, .g-both .key.svc.lit { background: color-mix(in srgb, var(--c) 18%, var(--hr-tile-bg, #222)); color: #fff; }
      .g-ring .key.svc.lit ha-icon, .g-see .key.svc.lit ha-icon, .g-glow .key.svc.lit ha-icon, .g-both .key.svc.lit ha-icon { color: #fff; }
      .g-ring .key.color.lit, .g-glow .key.color.lit, .g-see .key.color.lit, .g-both .key.color.lit { color: inherit; text-shadow: none; }
      .key.ghost { background: none; cursor: default; }
      .rk { min-height: 52px; border-radius: var(--hr-rk-radius, 26px); } .rk.spacer { min-height: 52px; }
      .padwrap { display: flex; flex-direction: column; align-items: center; gap: 12px; }
      .pills { grid-column: 1 / -1; display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 8px; width: 100%; }
      .pill.ghost { display: none; }
      .pill { min-height: 38px; font-size: 0.8em; gap: 6px; }
      .pill ha-icon { --mdc-icon-size: 18px; }
      .dpad { position: relative; width: min(100%, 220px); aspect-ratio: 1; border-radius: var(--hr-dpad-radius, 50%); background: var(--hr-tile-bg);
        display: grid; grid-template: "a u c" 1fr "l o r" 1fr "e d g" 1fr / 1fr 1fr 1fr; place-items: center; }
      .d { width: 100%; height: 100%; background: none; border-radius: var(--hr-d-big, 50%); } .d ha-icon { --mdc-icon-size: 32px; }
      .d.up { grid-area: u; border-radius: var(--hr-d-big, 50%) var(--hr-d-big, 50%) var(--hr-d-small, 8px) var(--hr-d-small, 8px); } .d.down { grid-area: d; border-radius: var(--hr-d-small, 8px) var(--hr-d-small, 8px) var(--hr-d-big, 50%) var(--hr-d-big, 50%); }
      .d.left { grid-area: l; border-radius: var(--hr-d-big, 50%) var(--hr-d-small, 8px) var(--hr-d-small, 8px) var(--hr-d-big, 50%); } .d.right { grid-area: r; border-radius: var(--hr-d-small, 8px) var(--hr-d-big, 50%) var(--hr-d-big, 50%) var(--hr-d-small, 8px); }
      .d.ok { grid-area: o; width: 84%; height: 84%; border-radius: var(--hr-ok-radius, 50%); background: var(--hr-key-bg); font-weight: 600; letter-spacing: 0.04em; }
      .transport { display: flex; gap: 8px; } .transport .key { flex: 1; min-height: 46px; }
      /* Media bar (0.25): below the keys of the activity; the time sits below the progress, inside it on wide cards. */
      .mbar { container: mbar / inline-size; display: flex; flex-direction: column; gap: 8px; margin: 12px 0 4px; }
      .mbar .mtitle { display: flex; flex-direction: column; gap: 2px; align-items: center; text-align: center; color: var(--hr-text, inherit); min-width: 0; }
      .mbar .mtitle b { font-size: 1.05em; max-width: 100%; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
      .mbar .mtitle span { font-size: 0.85em; color: var(--hr-muted, inherit); max-width: 100%; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
      .mbar.idle .mtitle { opacity: 0.7; } .mbar.replace { margin: 0; }
      .mbar .mwrap { position: relative; display: flex; flex-direction: column; gap: 0; }
      .mbar .mseek { width: 100%; min-height: 40px; } .mbar .mseek.ro { pointer-events: none; }
      /* Plain skins: a filled bar (the time fits inside on wide cards); skins with their own slider look keep theirs. */
      :where(.mbar) .mseek { -webkit-appearance: none; appearance: none; height: 30px; min-height: 30px; margin: 5px 0; border-radius: var(--hr-rk-radius, 15px); overflow: hidden;
        background: linear-gradient(90deg, var(--hr-accent, var(--primary-color)) calc(var(--v, 0) * 1%), transparent 0), var(--hr-key-bg, rgba(127, 127, 127, 0.25)); }
      :where(.mbar) .mseek::-webkit-slider-thumb { -webkit-appearance: none; width: 4px; height: 30px; background: var(--hr-text, #fff); border-radius: 2px; }
      :where(.mbar) .mseek::-moz-range-thumb { width: 4px; height: 30px; border: 0; background: var(--hr-text, #fff); border-radius: 2px; }
      :where(.mbar) .mseek::-moz-range-track { background: transparent; }
      :where(.mbar) .mseek.ro::-webkit-slider-thumb { width: 0; } :where(.mbar) .mseek.ro::-moz-range-thumb { width: 0; }
      .mbar .mlab { text-align: center; font-weight: 600; font-size: 0.85em; color: var(--hr-muted, inherit); font-variant-numeric: tabular-nums; pointer-events: none; }
      @container mbar (min-width: 560px) {
        .mbar .mlab { position: absolute; inset: 0; display: flex; align-items: center; justify-content: center; font-size: 0.9em;
          color: var(--hr-mlab, #fff); text-shadow: 0 0 3px rgba(0, 0, 0, 0.9), 0 0 7px rgba(0, 0, 0, 0.7); }
      }
      .mbar .mtrans .key[disabled] { pointer-events: none; }
      .pills.firekeys { margin-top: 8px; }
      .hgroups .hgroup { padding-right: 24px; gap: 6px; } .hgroups .hgroup.hidden { opacity: 0.55; } .hgroups .hgroup > span { min-width: 0; }
      .colors { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 10px; }
      .color { width: 100%; height: 12px; border-radius: 6px; min-height: 0; }
      .color.red { background: #e53935; } .color.green { background: #43a047; } .color.yellow { background: #fdd835; } .color.blue { background: #1e88e5; }
      .compactvol .hrow { display: flex; gap: 8px; } .compactvol .key { flex: 1; min-height: 46px; }
      .devices { border-top: 1px solid var(--divider-color, rgba(128,128,128,.3)); padding-top: 10px; }
      .devices summary { cursor: pointer; color: var(--hr-muted); font-size: 0.9em; padding: 4px 0; }
      .dgroup { display: flex; flex-direction: column; gap: 6px; margin-top: 10px; }
      .dname { font-size: 0.75em; text-transform: uppercase; letter-spacing: 0.06em; color: var(--hr-muted); }
      .chips { display: flex; flex-wrap: wrap; gap: 8px; }
      .chip { padding: 8px 14px; font-size: 0.85em; gap: 6px; border-radius: 999px; } .chip ha-icon { --mdc-icon-size: 18px; }
      ha-card { container-type: inline-size; }
      .hdr { display: contents; }
      .hubtabs { display: flex; align-items: center; gap: 6px; overflow-x: auto; scrollbar-width: none; margin-bottom: -4px; }
      .rooms-lab { display: none; font-size: 0.68em; font-weight: 600; letter-spacing: .12em; color: var(--hr-muted); text-transform: uppercase; margin-right: 4px; }
      .hubtabs button { flex: 1 0 auto; display: flex; align-items: center; justify-content: center; gap: 8px; border: none; font: inherit; padding: 6px 12px 6px 6px; border-radius: 999px; cursor: pointer; white-space: nowrap; background: transparent; color: var(--hr-muted); position: relative; }
      .hubtabs .ico { width: 30px; height: 30px; border-radius: 50%; display: flex; align-items: center; justify-content: center; background: var(--hr-tile-bg); }
      .hubtabs ha-icon { --mdc-icon-size: 18px; }
      .hubtabs small { display: none; font-size: 0.78em; opacity: .75; }
      .hubtabs button.sel { color: var(--hr-text); font-weight: 700; } .hubtabs button.sel .ico { background: var(--hr-accent); color: var(--hr-on-accent); }
      .hubtabs .ico { position: relative; } .hubtabs button.live:not(.sel) .ico::after { display: none; } .hubtabs button.live:not(.sel) .ico ha-icon { color: var(--hr-accent); filter: drop-shadow(0 0 5px var(--hr-accent)); } .hubtabs button.live.sel .ico { box-shadow: 0 0 10px color-mix(in srgb, var(--hr-accent) 70%, transparent); }
      .erow span ha-icon { display: inline-flex; vertical-align: middle; --mdc-icon-size: 20px; margin-right: 4px; }
      .hubtabs button.off { opacity: 0.45; }
      .stripcap { display: none; }
      :host { --hr-fire: #ff9900; }
      .fdot { position: absolute; right: -5px; bottom: -5px; width: 16px; height: 16px; border-radius: 50%; display: flex; align-items: center; justify-content: center; background: var(--hr-card-bg, var(--card-background-color, #1e2126)); color: var(--hr-fire); box-shadow: 0 0 0 1px var(--hr-card-bg, var(--card-background-color, #1e2126)); }
      .fdot ha-icon { --mdc-icon-size: 12px; width: 12px; height: 12px; filter: drop-shadow(0 0 3px var(--hr-fire)); }
      .fdot.f-unknown { color: var(--hr-muted); opacity: .75; } .fdot.f-unknown ha-icon { filter: none; }
      .infoitem .sample { flex: none; width: 24px; height: 24px; position: relative; display: flex; align-items: center; justify-content: center; } .infoitem .sample .fdot { position: static; } .infoitem .sample ha-icon { color: var(--hr-muted); }
      .infoitem .sample .ico.lit { width: 24px; height: 24px; border-radius: 50%; display: flex; align-items: center; justify-content: center; background: var(--hr-tile-bg); } .infoitem .sample .ico.lit ha-icon { --mdc-icon-size: 16px; color: var(--hr-accent); filter: drop-shadow(0 0 4px var(--hr-accent)); }
      .sdot.lit { background: var(--hr-accent); opacity: 1; box-shadow: 0 0 8px var(--hr-accent); }
      .firechip { box-sizing: border-box; display: inline-flex; align-items: center; gap: 4px; font-size: 0.8em; color: var(--hr-muted); padding: 2px 4px 2px 10px; border-radius: 999px; border: 1px solid var(--hr-tile-bg); max-width: 100%; }
      .appbadge { flex: none; display: inline-flex; align-items: center; justify-content: center; width: 20px; height: 20px; border-radius: 50%; background: var(--c); color: var(--fg); font-style: normal; overflow: hidden; }
      .appbadge b { font-size: 9px; letter-spacing: -0.02em; line-height: 1; } .appbadge ha-icon { --mdc-icon-size: 13px; color: var(--fg); }
      .firechip > ha-icon { --mdc-icon-size: 16px; } .firechip > span { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
      .firechip.f-playing, .firechip.f-on { color: var(--hr-fire); border-color: currentColor; }
      .firechip .ib { padding: 2px; min-width: 0; width: 28px; height: 28px; background: none; --mdc-icon-size: 18px; color: inherit; }
      .tip { margin-left: 6px; cursor: help; color: var(--hr-muted); font-size: 0.9em; position: relative; text-transform: none; letter-spacing: 0; font-weight: 400; outline: none; }
      .tip:hover::after, .tip:focus::after { content: attr(data-tip); position: absolute; left: 0; top: 1.7em; z-index: 20; width: max-content; max-width: min(260px, 70vw); white-space: normal; padding: 8px 10px; border-radius: 8px; font-size: 12px; line-height: 1.35; color: var(--primary-text-color); background: var(--card-background-color, #fff); box-shadow: 0 4px 16px rgba(0,0,0,.35); border: 1px solid var(--divider-color, rgba(128,128,128,.4)); }
      label.erow.approw { display: flex; align-items: center; justify-content: flex-start; gap: 8px; flex: 1 1 45%; min-height: 0; }
      .appname { display: inline-flex; align-items: center; gap: 6px; flex: 1; min-width: 0; }
      .abadge { flex: none; --mdc-icon-size: 18px; width: 18px; height: 18px; vertical-align: middle; cursor: help; }
      .abadge.s-unv { color: #e0a100; } .abadge.s-ok { color: #3fa968; } .abadge.s-bad { color: #d6483f; }
      .pkgleg { display: flex; align-items: center; flex-wrap: wrap; gap: 4px 6px; } .pkgleg .abadge { margin-left: 8px; }
      .mini { background: none; border: none; color: var(--hr-muted); cursor: pointer; padding: 0 2px; --mdc-icon-size: 16px; }
      .pkgbox { display: flex; flex-direction: column; gap: 6px; margin-top: 8px; }
      .sgrid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 6px; }
      .sbtn { display: flex; align-items: center; gap: 8px; text-align: left; font: inherit; font-size: 0.82em; color: var(--hr-text); background: var(--hr-tile-bg); border: none; border-radius: 12px; padding: 8px 10px; cursor: pointer; } .sbtn.sel { box-shadow: inset 0 0 0 1.5px var(--hr-accent); }
      .sbtn .sample { flex: none; width: 24px; height: 24px; display: flex; align-items: center; justify-content: center; position: relative; } .sbtn .sample .fdot { position: static; } .sbtn .sample > ha-icon { color: var(--hr-muted); --mdc-icon-size: 20px; }
      .sbtn .sample .ico.lit { width: 24px; height: 24px; border-radius: 50%; display: flex; align-items: center; justify-content: center; } .sbtn .sample .ico.lit ha-icon { --mdc-icon-size: 16px; color: var(--hr-accent); filter: drop-shadow(0 0 4px var(--hr-accent)); }
      .lockyaml { --mdc-icon-size: 14px; margin-left: 6px; color: var(--hr-muted); vertical-align: -2px; }
      .yamlhint { display: flex; gap: 8px; align-items: flex-start; padding: 6px 2px 2px; } .yamlhint ha-icon { --mdc-icon-size: 16px; color: var(--hr-accent); flex: none; margin-top: 1px; }
      .pkgmapbox { display: flex; flex-direction: column; gap: 6px; } .pkgmapbox > summary { cursor: pointer; font-size: 0.9em; padding: 6px 0; color: var(--hr-text); }
      .iconrow { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 8px; font-size: 0.9em; color: var(--hr-muted); }
      .iconrow .iname { display: inline-flex; align-items: center; gap: 6px; min-width: 0; } .iconrow .iname ha-icon { --mdc-icon-size: 20px; flex: none; }
      /* 0.26: one layout for every icon row, like the other settings rows: wide = name left, button in a fixed column; narrow = name above, button full width. */
      .iconrow { flex-wrap: nowrap; } .iconrow .iname { flex: 1 1 auto; } .iconrow > .iconbtn { flex: 0 0 min(55%, 240px); max-width: none; justify-content: flex-start; }
      .iconrow > .iconbtn > span { flex: 1 1 auto; text-align: left; }
      .iconrow:has(> .icongrid) { flex-wrap: wrap; }
      @container (max-width: 519px) { .iconrow { flex-wrap: wrap; gap: 4px 12px; padding-bottom: 8px; } .iconrow .iname { flex: 1 1 100%; } .iconrow > .iconbtn { flex: 1 1 100%; } }
      .iconbtn { display: inline-flex; align-items: center; gap: 8px; font: inherit; color: var(--hr-text); background: var(--hr-tile-bg); border: none; border-radius: 12px; padding: 6px 10px; cursor: pointer; min-width: 0; max-width: 62%; } .iconbtn > span { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; } .iconbtn ha-icon { --mdc-icon-size: 20px; flex: none; }
      .icongrid { flex: 1 0 100%; display: grid; grid-template-columns: repeat(auto-fill, minmax(44px, 1fr)); gap: 6px; padding: 6px 0 4px; }
      .iconcell { position: relative; display: flex; align-items: center; justify-content: center; height: 44px; border: none; border-radius: 12px; background: var(--hr-tile-bg); color: var(--hr-text); cursor: pointer; --mdc-icon-size: 24px; } .iconcell.sel { box-shadow: inset 0 0 0 2px var(--hr-accent); color: var(--hr-accent); } .iconcell small { position: absolute; right: 4px; bottom: 2px; font-size: 0.6em; opacity: .6; }
      .favhint { display: flex; align-items: center; gap: 8px; padding: 8px 12px; } .favhint ha-icon { --mdc-icon-size: 18px; color: var(--hr-accent); flex: none; }
      .sexpl { min-height: 2.6em; } .sexpl b { color: var(--hr-text); }
      details.infobox > summary, details.esec > summary { cursor: pointer; }
      /* shared "Advanced" fold at the end of a settings page: closed by default, no second card inside the page card */
      details.esec.fold.adv { padding: 0; gap: 0; background: none !important; border: none !important; box-shadow: none !important; margin-top: 4px; border-top: 1px solid color-mix(in srgb, var(--hr-text) 14%, transparent) !important; border-radius: 0 !important; }
      details.fold.adv > summary { display: flex; align-items: center; gap: 6px; padding: 12px 0; font-weight: 600; color: var(--hr-text); list-style: none; } details.fold.adv > summary::-webkit-details-marker { display: none; }
      details.fold.adv > summary::after { content: "▸"; margin-left: auto; color: var(--hr-muted); } details.fold.adv[open] > summary::after { content: "▾"; }
      details.fold.adv[open] > summary { padding-bottom: 8px; } details.fold.adv > .erow, details.fold.adv > .egrp, details.fold.adv > .ehint, details.fold.adv > .dname, details.fold.adv > .cells { margin-bottom: 8px; }
      @container (max-width: 519px) { .erow:has(> select + .krev) > select { flex: 1 1 0; min-width: 0; } }
      .erow.sfrow > select { flex: 1 1 0; min-width: 0; } @container (min-width: 520px) { .erow.sfrow > select { flex: 0 0 240px; } } .erow.sfauto { min-height: 0; } .erow.sfauto > .krev { flex: none; }
      .infoitem { display: flex; gap: 10px; padding: 6px 0; font-size: 0.85em; } .infoitem ha-icon { flex: none; color: var(--hr-accent); --mdc-icon-size: 20px; } .infoitem b { display: block; } .infoitem div > div { color: var(--hr-muted); }
      .adbrow { display: flex; align-items: center; gap: 8px; padding: 3px 0; } .adbrow small { color: var(--hr-muted); } .adbdot { width: 9px; height: 9px; border-radius: 50%; background: #43a047; flex: none; } .adbdot.bad { background: #e53935; }
      .adbtest { gap: 8px; padding: 8px 14px; margin: 6px 0; display: inline-flex; } .adbres { margin-left: 8px; font-size: 0.85em; color: var(--hr-muted); }
      .etabs { display: flex; flex-wrap: wrap; gap: 6px; margin-bottom: 4px; } .etabs button { flex: 1 0 auto; border: none; font: inherit; padding: 8px 12px; border-radius: 999px; background: var(--hr-tile-bg); color: var(--hr-muted); cursor: pointer; white-space: nowrap; } .etabs button.sel { background: var(--hr-accent); color: var(--hr-on-accent); font-weight: 600; }
      .mmbox { display: grid; gap: 6px; margin: 8px 0; } .mmrow { display: flex; align-items: center; gap: 8px; padding: 8px 10px; border-radius: 10px; background: color-mix(in srgb, var(--warning-color, #f5a623) 16%, transparent); font-size: 13px; } .mmrow span { flex: 1; } .mmrow ha-icon { color: var(--warning-color, #f5a623); --mdc-icon-size: 20px; }
      .nettab { width: 100%; border-collapse: collapse; font-size: .85em; } .nettab th { text-align: left; font-weight: 600; color: var(--hr-muted); padding: 4px 8px 6px; border-bottom: 1px solid color-mix(in srgb, var(--hr-muted) 35%, transparent); } .nettab td { padding: 8px; vertical-align: top; border-bottom: 1px solid color-mix(in srgb, var(--hr-muted) 18%, transparent); }
      .nettab .ndev { display: flex; align-items: center; gap: 6px; } .nettab .ndev ha-icon { --mdc-icon-size: 18px; flex: none; color: var(--hr-muted); } .nettab .ndev small { color: var(--hr-muted); } .nstate.on { color: var(--hr-accent); font-weight: 600; }
      .kbchip { display: inline-flex; align-items: center; gap: 3px; margin: 0 6px 4px 0; padding: 2px 8px; border-radius: 999px; background: var(--hr-tile-bg); } .kbchip ha-icon { --mdc-icon-size: 14px; color: var(--hr-accent); } .kbnone { color: var(--hr-muted); }
      @container (max-width: 560px) { .nettab thead { display: none; } .nettab, .nettab tbody, .nettab tr, .nettab td { display: block; } .nettab tr { padding: 6px 0; border-bottom: 1px solid color-mix(in srgb, var(--hr-muted) 30%, transparent); } .nettab td { border: 0; padding: 2px 4px; } .nettab td[data-l]::before { content: attr(data-l) ": "; color: var(--hr-muted); } .nettab td.ndev::before { content: none; } }
      .hubrows { display: flex; flex-direction: column; gap: 8px; } .hubrow { display: flex; align-items: center; gap: 10px; width: 100%; text-align: left; font: inherit; border: 1px solid color-mix(in srgb, var(--hr-text) 12%, transparent); border-radius: 12px; padding: 10px 14px; min-height: 52px; background: color-mix(in srgb, var(--hr-text) 7%, var(--hr-tile-bg)); color: var(--hr-text); cursor: pointer; } .hubrow > span { flex: 1 1 auto; min-width: 0; display: flex; flex-direction: column; gap: 2px; } .hubrow b { font-weight: 600; } .hubrow small { color: var(--hr-muted); font-size: 0.8em; overflow-wrap: anywhere; } .hubrow i { font-style: normal; font-size: 1.4em; color: var(--hr-muted); }
      /* page "Verbindung": value rows (label left, value right; stacked on narrow containers) and the status chip */
      .nrows { display: flex; flex-direction: column; padding: 4px 14px; border-radius: 16px; background: var(--hr-tile-bg); font-size: 0.9em; color: var(--hr-text); }
      .nrow { display: flex; align-items: flex-start; justify-content: space-between; gap: 12px; padding: 9px 0; } .nrow + .nrow { border-top: 1px solid color-mix(in srgb, var(--hr-muted) 22%, transparent); }
      .nrows.infopanel { gap: 0; font-size: 0.9em; padding: 4px 14px; } .nrow > .nl { flex: 0 1 38%; min-width: 0; color: var(--hr-muted); opacity: .85; overflow-wrap: anywhere; padding-top: 2px; }
      .nrow > .nv { flex: 1 1 0; min-width: 0; display: flex; flex-direction: column; align-items: flex-end; gap: 6px; text-align: right; overflow-wrap: anywhere; }
      .nrow .nact { display: flex; flex-wrap: wrap; gap: 8px; justify-content: flex-end; } .ngconn > .nact { margin-top: 10px; }
      .nrow .ehint { margin: 0; } .ngconn .ehint.err { color: var(--hr-danger, #e55) !important; } .ngconn > .ehint { margin-top: 8px; }
      .nrow input.ngin { font: inherit; padding: 8px 10px; border-radius: 10px; background: var(--hr-select-bg, var(--hr-tile-bg)); color: var(--hr-text); border: 1px solid var(--divider-color, #444); min-width: 0; width: 100%; box-sizing: border-box; text-align: left; }
      .hlink.ngbtn { display: inline-flex; align-items: center; gap: 6px; min-height: 40px; box-sizing: border-box; padding: 0 14px; border-radius: 999px; font-size: 0.9em; color: var(--hr-text); background: color-mix(in srgb, var(--hr-text) 9%, var(--hr-tile-bg)); border: 1px solid color-mix(in srgb, var(--hr-text) 12%, transparent); } .hlink.ngbtn:disabled { opacity: .5; cursor: default; }
      .stchip { --st-bg: #dfe3e8; --st-fg: #232a31; --st-bd: #aeb6bf; display: inline-flex; align-items: center; gap: 6px; max-width: 100%; box-sizing: border-box; padding: 4px 12px 4px 8px; border-radius: 999px; font-size: 0.9em; font-weight: 600; line-height: 1.3; text-align: left; background: var(--st-bg) !important; color: var(--st-fg) !important; border: 1px solid var(--st-bd) !important; box-shadow: none !important; clip-path: none !important; background-image: none !important; filter: none !important; }
      .stchip ha-icon { --mdc-icon-size: 18px; flex: none; color: var(--st-fg) !important; } .stchip > span { color: var(--st-fg) !important; text-shadow: none !important; min-width: 0; overflow-wrap: anywhere; }
      .stchip.st-ok { --st-bg: #bdf0cf; --st-fg: #0b3a1c; --st-bd: #4fae72; } .stchip.st-warn { --st-bg: #ffe2a6; --st-fg: #4a3000; --st-bd: #d9a22c; } .stchip.st-err { --st-bg: #ffc9c4; --st-fg: #5e0e08; --st-bd: #d9564b; }

      @container (max-width: 519px) { .nrow { flex-direction: column; align-items: stretch; gap: 3px; } .nrow > .nl { flex: none; font-size: 0.85em; padding-top: 0; } .nrow > .nv { align-items: flex-start; text-align: left; } .nrow .nact { justify-content: flex-start; } }
      .hubrow > ha-icon { flex: none; width: 22px; height: 22px; --mdc-icon-size: 22px; color: inherit; opacity: .9; } .setrow small { white-space: nowrap; overflow: hidden; text-overflow: ellipsis; overflow-wrap: normal; }
      /* settings (0.44): the list and the page; narrow = one of them, from 760 px side by side */
      .setg { display: flex; gap: 16px; align-items: flex-start; } .setg > div { flex: 1 1 0; min-width: 0; display: flex; flex-direction: column; gap: 14px; } .setg > .setl { display: none; } .setg.nopage > .setl { display: flex; } .setg.nopage > .setr { display: none; }
      .setg .phead { min-height: 44px; margin: 0; } .setg .hubrow small { white-space: nowrap; overflow: hidden; text-overflow: ellipsis; } .setg > .setr > .esec { margin: 0; } .setr > .ddpage { display: flex; flex-direction: column; gap: 14px; }
      .ssearch { position: relative; display: flex; align-items: center; } .ssearch > ha-icon { position: absolute; left: 12px; --mdc-icon-size: 20px; color: var(--hr-muted); pointer-events: none; z-index: 1; } .ssearch > button { position: absolute; right: 2px; background: none !important; border: 0 !important; box-shadow: none !important; } .ssearch > button[hidden] { display: none; }
      .ssearch input { width: 100%; box-sizing: border-box; font: inherit; font-size: max(16px, 1em); min-height: 44px; padding: 8px 42px; border-radius: 12px; border: 1px solid color-mix(in srgb, var(--hr-text) 22%, transparent); background: var(--hr-card-bg, var(--card-background-color)); color: var(--hr-text); appearance: none; -webkit-appearance: none; text-overflow: ellipsis; }
      .ssearch input::-webkit-search-cancel-button { display: none; } .ssearch input:focus { outline: 2px solid var(--hr-accent); outline-offset: 1px; }
      .sres { display: flex; flex-direction: column; gap: 8px; } .sres mark { background: none; color: inherit; font-weight: 800; text-decoration: underline; text-decoration-thickness: 2px; text-underline-offset: 3px; }
      .sroom { display: flex; align-items: center; justify-content: space-between; gap: 10px; min-height: 44px; position: relative; } .sroom .etitle { flex: none; max-width: 100%; } .sroom .hubtabs.stonebox { display: flex; flex: 0 1 auto; min-width: 0; margin: 0; } .sroom .hubmenu { left: auto; right: 0; top: 48px; }
      .stwo .hubrow > span > b { hyphens: auto; } @container (min-width: 330px) and (max-width: 759px) { .stwo { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); } .stwo .hubrow { padding: 8px 6px 8px 12px; gap: 8px; } .stwo .hubrow > i, .stwo .hubrow small { display: none; } }
      .shit { border-radius: 6px; outline: 2px solid transparent; outline-offset: 5px; animation: shit 2.4s ease-out 1; } @keyframes shit { 0%, 60% { outline-color: var(--hr-accent); } 100% { outline-color: transparent; } }
      @container (min-width: 760px) { .setg > .setl, .setg.nopage > .setl { display: flex; flex: 0 0 300px; } .setg.nopage > .setr { display: flex; } .setl > .phead .phclose { visibility: hidden; } .setg:not(.sub) > .setr .phback { visibility: hidden; } .setl .hubrow.cur { border-color: var(--hr-accent); box-shadow: inset 0 0 0 1px var(--hr-accent); } }
      .setbtns { display: flex; flex-direction: column; gap: 8px; margin-top: 4px; } .setbtns .editrow > button { min-width: 0; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
      .erow > span small { color: var(--hr-muted); font-weight: 400; }
      .hubmore { display: block; width: 100%; box-sizing: border-box; min-height: 40px; margin: 6px 0; padding: 8px 12px; font: inherit; border-radius: 12px; border: 1px dashed var(--divider-color, #666); background: none; color: var(--hr-muted); cursor: pointer; }
      ha-card:not(.ed).hl-auto .block.dkeys > .dname, ha-card:not(.ed).hl-auto .block.favs > .dname, ha-card:not(.ed).hl-auto .block.actions > .dname { display: none; }
      ha-card:not(.ed).hl-never .block > .dname { display: none; }
      .krow { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 8px; }
      .cells > .newrow { grid-column-start: 1; }
      .actbtn.acton { box-shadow: inset 0 0 0 2px var(--hr-accent), 0 0 12px color-mix(in srgb, var(--hr-accent) 45%, transparent); color: var(--hr-accent); } .actbtn.acton ha-icon { color: var(--hr-accent); } .actbtn.miss { opacity: .45; }
      .actbtn { flex-direction: column; gap: 4px; min-height: 58px; } .actbtn span { font-size: 0.78em; text-align: center; }
      .actrow { display: flex; align-items: center; gap: 10px; padding: 6px 0; } .actrow span { flex: 1; min-width: 0; } .actrow b { display: block; font-weight: 600; } .actrow small { display: block; color: var(--hr-muted); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; } .actrow .key { width: 38px; height: 38px; flex: none; } .actrow.ask .key { width: auto; padding: 0 12px; }
      .actrow > .actopen { flex: 1; min-width: 0; display: flex; align-items: center; gap: 10px; border: none; background: none; color: inherit; font: inherit; text-align: left; padding: 4px 0; cursor: pointer; } .actrow .chev { color: var(--hr-muted); }
      .actrow.ask { flex-wrap: wrap; justify-content: flex-end; } .actrow.ask > span { flex: 1 1 100%; } .actrow.ask small { white-space: normal; } .actrow.ask { padding: 8px 10px; border-radius: 12px; background: color-mix(in srgb, var(--hr-danger, #e55) 14%, transparent); } .key.warn { background: var(--hr-danger, #e55); color: #fff; }
      
      .ddline { display: flex; align-items: center; gap: 8px; } .ddline select { flex: 1 1 0; min-width: 0; min-height: 40px; border-radius: 10px; font: inherit; padding: 8px 10px; background: var(--hr-select-bg, var(--hr-tile-bg)); color: var(--hr-text); border: 1px solid var(--divider-color, #444); } .iconrow > .ddline { flex: 0 0 min(55%, 240px); min-width: 0; box-sizing: border-box; }
      .ddsug { display: flex; align-items: center; gap: 6px; margin: 2px 0 0; color: var(--hr-muted); font-size: 0.85em; } .ddsugtx { flex: 1; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
      .mini.ic { display: inline-flex; align-items: center; justify-content: center; flex: none; width: 40px; height: 40px; border-radius: 999px; background: var(--hr-tile-bg); color: var(--hr-text); --mdc-icon-size: 20px; }
      
      .ddcaps { margin-bottom: 8px; } .ddcaps summary { cursor: pointer; font-weight: 600; } .ddcapgrid { display: grid; grid-template-columns: repeat(auto-fill, minmax(170px, 1fr)); gap: 4px 10px; padding: 6px 0; } .ddcap { display: flex; align-items: center; gap: 6px; font-size: 13px; } .ddcap.no { opacity: .5; } .ddcap.yes ha-icon { color: var(--hr-accent); } .ddcap.seen { opacity: .7; font-style: italic; } .ddrescan { display: flex; align-items: center; gap: 10px; flex-wrap: wrap; margin-bottom: 8px; } .ddcap ha-icon { --mdc-icon-size: 18px; }
      .mini.seen { opacity: .6; font-style: italic; } .ddctl { align-items: center; flex-wrap: wrap; } .ddctls { display: inline-flex; flex-wrap: wrap; align-items: center; justify-content: flex-end; gap: 6px; flex: 1; min-width: 0; } .ddctls input[type=range] { flex: 1; min-width: 90px; } .ddnow { color: var(--hr-muted); }
      .mini.txt.sel { background: var(--hr-accent); color: var(--hr-on-accent, #fff); }
      .mini.txt { display: inline-flex; align-items: center; gap: 4px; width: auto; padding: 4px 10px; border: none; border-radius: 999px; font: inherit; font-size: 0.85em; background: var(--hr-tile-bg); color: var(--hr-text); cursor: pointer; --mdc-icon-size: 16px; }
      .steplist { display: flex; flex-direction: column; gap: 6px; }
      .step { border-radius: 12px; background: var(--hr-tile-bg); overflow: hidden; }
      .stephead { display: flex; align-items: center; gap: 6px; padding: 4px 6px; min-height: 44px; }
      .stephead.run { box-shadow: inset 3px 0 0 var(--hr-accent); background: color-mix(in srgb, var(--hr-accent) 14%, transparent); }
      .stephead.err { box-shadow: inset 3px 0 0 var(--hr-danger, #e55); background: color-mix(in srgb, var(--hr-danger, #e55) 14%, transparent); }
      .stephead.todo .steplab span { color: var(--hr-muted); font-style: italic; }
      .stepno { flex: none; width: 22px; height: 22px; border-radius: 50%; display: inline-flex; align-items: center; justify-content: center; font-size: 0.75em; font-weight: 700; background: var(--hr-card-bg, var(--card-background-color)); color: var(--hr-muted); }
      .steplab { flex: 1; min-width: 0; display: flex; align-items: center; gap: 8px; border: none; background: none; color: var(--hr-text); font: inherit; font-size: 0.9em; text-align: left; padding: 6px 2px; cursor: pointer; --mdc-icon-size: 18px; }
      .steplab span { flex: 1; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; } .steplab .chev { color: var(--hr-muted); }
      .actmore { position: absolute; top: 3px; right: 3px; width: 22px; height: 22px; display: grid; place-items: center; border-radius: 50%; --mdc-icon-size: 16px; color: var(--hr-muted); cursor: pointer; background: color-mix(in srgb, var(--hr-text) 8%, transparent); z-index: 1; }
      .acttile:has(> .actmore) .acttag { right: auto; left: 8px; top: 8px; } .actbtn .actmore ha-icon { display: block !important; --mdc-icon-size: 16px; }   /* the dot leaves the corner to the arrow; skins that hide tile symbols keep it */
      .seqpanel { display: flex; flex-direction: column; gap: 8px; }
      .seqhead { display: flex; align-items: center; gap: 8px; } .seqname { flex: 1; min-width: 0; display: flex; flex-direction: column; } .seqname b, .seqname small { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; } .seqname small { color: var(--hr-muted); } .seqhead.error .seqname small { color: var(--hr-danger, #e55); }
      .seqstop { color: var(--hr-danger, #e55); }
      .seqlist { display: flex; flex-direction: column; } .seqrow { display: flex; align-items: center; gap: 8px; padding: 4px 2px; min-height: 40px; border-top: 1px solid color-mix(in srgb, var(--divider-color, #888) 30%, transparent); } .seqrow:first-child { border-top: none; }
      .seqmark { flex: none; --mdc-icon-size: 20px; color: var(--hr-muted); } .seqrow.done .seqmark { color: var(--hr-accent); } .seqrow.current .seqmark { color: var(--hr-accent); animation: seqpulse 1.4s ease-in-out infinite; } .seqrow.error .seqmark { color: var(--hr-danger, #e55); } .seqrow.current { background: color-mix(in srgb, var(--hr-accent) 12%, transparent); border-radius: 10px; } @keyframes seqpulse { 50% { opacity: .35; } }
      .seqlab { flex: 1; min-width: 0; display: flex; flex-wrap: wrap; align-items: center; gap: 6px; font-size: 0.9em; --mdc-icon-size: 18px; } .seqlab > span { flex: 1; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; } .seqerr { flex-basis: 100%; color: var(--hr-danger, #e55); }
      .seqtools { flex: none; display: flex; gap: 2px; } .seqtools .ib { width: 34px; height: 34px; padding: 0; min-width: 0; --mdc-icon-size: 18px; background: none; color: var(--hr-muted); } .seqtools .ib:disabled { opacity: .3; }
      .vrow { display: flex; flex-direction: column; gap: 6px; padding: 8px 0; border-top: 1px solid color-mix(in srgb, var(--divider-color, #888) 35%, transparent); }
      .vhead { display: flex; align-items: center; gap: 10px; cursor: pointer; } .vhead > span:nth-child(2) { flex: 1; } .vhead b { font-size: 1.15em; } .vrow:not(.on) .vhead > span:nth-child(2) { color: var(--hr-muted); }
      .vbody { display: flex; flex-direction: column; gap: 8px; } .vslide { padding: 0; } .vrow .vslide .pval { display: none; } .vsub { font-size: 0.8em; color: var(--hr-muted); }
      .vseg { display: flex; gap: 3px; padding: 3px; border-radius: 10px; background: var(--hr-card-bg, var(--card-background-color)); } .vseg button { flex: 1; border: none; border-radius: 8px; padding: 7px; background: none; color: var(--hr-text); font: inherit; font-size: 0.88em; cursor: pointer; } .vseg button.sel { background: var(--hr-accent); color: var(--hr-on-accent); }
      .vdots { display: flex; flex-wrap: wrap; gap: 6px; } .vdot { width: 26px; height: 26px; border-radius: 50%; border: none; padding: 0; cursor: pointer; box-shadow: inset 0 0 0 1px rgba(255,255,255,.25); } .vdot.sel { box-shadow: 0 0 0 2px var(--hr-bg, #1e2126), 0 0 0 4px var(--hr-accent); }
      .vhue input[type=range] { appearance: none; -webkit-appearance: none; height: 12px; border-radius: 6px; background: linear-gradient(90deg, red, #ff0, lime, cyan, blue, #f0f, red); } .vhue .pval { display: none; }
      .irsetup summary { font-weight: 500; }
      .seqrow.skipped { opacity: .55; } .seqrow.skipped .seqlab > span { text-decoration: line-through; }
      .stepmoves { flex: none; display: flex; gap: 4px; } .stepmoves .ib { width: 34px; height: 34px; border-radius: 10px; padding: 0; min-width: 0; --mdc-icon-size: 18px; background: none; color: var(--hr-muted); } .stepmoves .ib:disabled { opacity: .3; }
      .stephead.open { background: color-mix(in srgb, var(--hr-accent) 10%, transparent); }
      .stepacts { display: flex; gap: 8px; padding-top: 10px; margin-top: 4px; border-top: 1px solid color-mix(in srgb, var(--divider-color, #888) 45%, transparent); } .stepacts .key { flex: 1; min-width: 0; } .stepacts .del { color: var(--hr-danger, #e55); }
      .pslide { display: flex; flex-direction: column; align-items: center; gap: 8px; padding: 6px 0; } .pval { border: none; background: none; color: var(--hr-text); font: inherit; font-size: 2em; font-weight: 700; cursor: pointer; text-align: center; padding: 2px 10px; border-radius: 10px; } .pvalin { width: 6em; background: var(--hr-card-bg, var(--card-background-color)); }
      .pbar { display: flex; align-items: center; gap: 8px; width: 100%; } .pbar input[type=range] { flex: 1; min-width: 0; accent-color: var(--hr-accent); } .pnudge { flex: none; border: none; border-radius: 10px; padding: 8px 10px; background: var(--hr-card-bg, var(--card-background-color)); color: var(--hr-text); font: inherit; font-size: 0.85em; cursor: pointer; }
      .ptrack { flex: 1; min-width: 0; position: relative; padding-bottom: 1.3em; } .ptrack input { width: 100%; height: 36px; margin: -10px 0; background-color: transparent; } .pends { pointer-events: none; } .pends { position: absolute; left: 0; right: 0; bottom: 0; height: 1.2em; font-size: 0.7em; color: var(--hr-muted); } .pends span { position: absolute; transform: translateX(-50%); white-space: nowrap; } .pends span:last-child { transform: translateX(-100%); } .pends span:first-child { transform: none; }
      .stepbody { display: flex; flex-direction: column; gap: 8px; padding: 6px 10px 12px; border-top: 1px solid color-mix(in srgb, var(--divider-color, #888) 45%, transparent); }
      .stepbody > .ehint.err, .step > .ehint.err { padding: 0 10px 8px; }
      .ehint.err { color: var(--hr-danger, #e55); }
      .steptypes { display: grid; grid-template-columns: repeat(auto-fit, minmax(120px, 1fr)); gap: 8px; }
      .steptype { display: flex; flex-direction: column; align-items: center; gap: 4px; padding: 14px 8px; border: none; border-radius: 14px; background: var(--hr-tile-bg); color: var(--hr-text); font: inherit; cursor: pointer; text-align: center; --mdc-icon-size: 26px; }
      .steptype ha-icon { color: var(--hr-accent); } .steptype small { color: var(--hr-muted); font-size: 0.75em; line-height: 1.25; }
      .addstep { gap: 8px; padding: 10px 16px; }
      .actbtns { display: flex; gap: 8px; } .actbtns .key { flex: 1; gap: 8px; padding: 10px 12px; } .actbtns .key:disabled { opacity: .4; }
      .pchips { display: flex; flex-wrap: wrap; gap: 6px; } .pgroups { display: flex; flex-direction: column; gap: 8px; max-height: 320px; overflow-y: auto; }
      .pchip { display: inline-flex; align-items: center; gap: 6px; max-width: 100%; padding: 7px 12px; border: none; border-radius: 999px; background: var(--hr-card-bg, var(--card-background-color)); color: var(--hr-text); font: inherit; font-size: 0.85em; cursor: pointer; --mdc-icon-size: 18px; }
      .pchip span { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; } .pchip.hot { box-shadow: inset 0 0 0 1px var(--hr-accent); } .pchip.sel { background: var(--hr-accent); color: var(--hr-on-accent); }
      .pchip[hidden], .pgroup[hidden], .prec[hidden] { display: none; }
      .psearch { font: inherit; padding: 8px 12px; border-radius: 10px; background: var(--hr-select-bg, var(--hr-card-bg)); color: var(--hr-text); border: 1px solid var(--divider-color, #444); width: 100%; box-sizing: border-box; }
      .stepper { display: inline-flex; align-items: center; gap: 10px; } .stepper button { width: 32px; height: 32px; border: none; border-radius: 50%; background: var(--hr-card-bg, var(--card-background-color)); color: var(--hr-text); font: inherit; font-size: 1.1em; cursor: pointer; } .stepper b { min-width: 1.5em; text-align: center; }
      .actbtn { position: relative; overflow: hidden; } .actbtn .actbar { position: absolute; left: 0; bottom: 0; height: 3px; width: var(--p, 0%); background: var(--hr-accent); transition: width .4s; }
      .actbtn.running { outline: 2px solid var(--hr-accent); outline-offset: -2px; } .actbtn.running ha-icon { animation: pulse 1.4s ease-in-out infinite; }
      .actbtn.failed { outline: 2px solid var(--hr-danger, #e55); outline-offset: -2px; color: var(--hr-danger, #e55); }
      .actbtn.fin { animation: actfin 1.2s ease-out 1; } @keyframes actfin { 0% { box-shadow: 0 0 0 0 var(--hr-accent); } 100% { box-shadow: 0 0 0 14px transparent; } }
      .actbtn.holding::after { content: ""; position: absolute; inset: 0; background: color-mix(in srgb, var(--hr-danger, #e55) 35%, transparent); opacity: 0; animation: acthold .7s linear 1 forwards; pointer-events: none; } @keyframes acthold { from { opacity: 0; } to { opacity: 1; } }
      .acttile .acttag { position: absolute; top: 6px; right: 6px; width: 8px; height: 8px; border-radius: 50%; background: var(--hr-accent); opacity: .8; }
      .plist { display: flex; flex-direction: column; gap: 2px; max-height: 300px; overflow-y: auto; }
      .pent { display: flex; flex-direction: column; align-items: flex-start; gap: 1px; padding: 8px 10px; border: none; border-radius: 10px; background: none; color: var(--hr-text); font: inherit; font-size: 0.88em; text-align: left; cursor: pointer; }
      .pent:hover { background: var(--hr-card-bg, var(--card-background-color)); } .pent[hidden] { display: none; }
      .pent span { max-width: 100%; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; } .pent small, .pid { display: block; color: var(--hr-muted); font-size: 0.8em; overflow-wrap: anywhere; }
      .addact { gap: 8px; padding: 10px 16px; margin-top: 6px; background: var(--hr-accent); color: var(--hr-on-accent); } .addact ha-icon { color: var(--hr-on-accent); }
      .fdev { margin: 6px 0; } .fdev summary { cursor: pointer; padding: 6px 0; font-weight: 600; }
      .chipbox { max-height: 170px; overflow: auto; display: flex; flex-wrap: wrap; gap: 6px; padding: 4px 0; } .fchip input { display: none; } .fbr { flex-basis: 100%; height: 0; } .fchip span ha-icon { --mdc-icon-size: 16px; margin-right: 5px; vertical-align: -3px; } .fchip span { display: inline-block; padding: 6px 10px; border-radius: 999px; background: var(--hr-tile-bg); font-size: 0.8em; cursor: pointer; } .fchip input:checked + span { background: var(--hr-accent); color: var(--hr-on-accent); } .fchip.via span { background: transparent; color: var(--hr-muted); box-shadow: inset 0 0 0 1px var(--hr-accent); cursor: default; }
      .lockmark[data-secnav] { cursor: pointer; } .lockmark { display: inline-flex; align-items: center; gap: 3px; flex: none; margin: 0 8px 0 4px; --mdc-icon-size: 18px; font-size: 0.9em; } .lockmark.on { color: var(--hr-danger); }
      .block.dkeys .cells { grid-template-columns: repeat(auto-fill, minmax(96px, 1fr)); }
      .editbox { display: flex; flex-direction: column; gap: 14px; padding: 14px; border-radius: 18px; background: var(--hr-tile-bg); }
      .esec { display: flex; flex-direction: column; gap: 10px; padding: 12px; border-radius: 14px; background: var(--hr-card-bg, var(--card-background-color)); }
      .etitle { font-size: 0.72em; text-transform: uppercase; letter-spacing: 0.08em; color: var(--hr-accent); font-weight: 600; }
      .egroup { display: flex; flex-direction: column; gap: 6px; }
      .erow > span { min-width: 0; overflow-wrap: anywhere; }
      .sbtn > span:last-child { min-width: 0; overflow-wrap: anywhere; }
      .erow { display: flex; align-items: center; justify-content: space-between; gap: 12px; min-height: 40px; font-size: 0.9em; color: var(--hr-text); }
      .erow > span:first-child { flex: 1 1 auto; color: var(--hr-text); }
      .erow > select, .erow > input[type=text], .erow > input[type=number], .erow > input[type=password], .erow > .entpick, .erow > .picker { flex: 0 0 min(55%, 240px); }
      label.erow { cursor: pointer; } label.erow.swrow { -webkit-tap-highlight-color: transparent; }
      .egrp { display: flex; flex-direction: column; }
      .egrp > .erow { padding: 6px 0; } .egrp > .erow + .erow { border-top: 1px solid color-mix(in srgb, var(--divider-color, #888) 55%, transparent); }
      .esub { font-size: 0.8em; font-weight: 600; color: var(--hr-muted); margin: 6px 0 2px; } .egrp:first-child > .esub, .etitle + .egrp > .esub { margin-top: 0; }
      select option, select optgroup { background-color: var(--hr-select-bg, var(--card-background-color, #1f2227)); color: var(--hr-text); }
      .erow input[type=text], .erow input[type=number], .erow input[type=password], .erow select { font: inherit; padding: 8px 10px; border-radius: 10px; background: var(--hr-select-bg, var(--hr-tile-bg)); color: var(--hr-text); border: 1px solid var(--divider-color, #444); min-width: 0; width: 100%; box-sizing: border-box; }
      .picker { display: block; min-width: 0; } .picker ha-entity-picker { display: block; width: 100%; }
      .sw { flex: none; position: relative; width: 48px; height: 28px; }
      .sw input { position: absolute; inset: 0; opacity: 0; margin: 0; cursor: pointer; z-index: 1; }
      .sw i { position: absolute; inset: 0; border-radius: 999px; background: var(--divider-color, #555); transition: background .2s; }
      .sw i::after { content: ""; position: absolute; top: 3px; left: 3px; width: 22px; height: 22px; border-radius: 50%; background: #fff; transition: transform .2s; }
      .sw input:checked + i { background: var(--hr-accent); } .sw input:checked + i::after { transform: translateX(20px); }
      .chks { display: flex; flex-wrap: wrap; gap: 6px; }
      .chk { position: relative; font-size: 0.82em; padding: 5px 12px; border-radius: 999px; background: var(--hr-tile-bg); color: var(--hr-muted); cursor: pointer; }
      .chk input { position: absolute; inset: 0; opacity: 0; margin: 0; cursor: pointer; }
      .chk:has(input:checked) { background: var(--hr-accent); color: var(--hr-on-accent); }
      .ehint { font-size: 0.8em; color: var(--hr-muted); }
      .infobtn { border: none; background: none; color: var(--hr-muted); cursor: pointer; padding: 4px; display: flex; border-radius: 50%; }
      .infobtn.sel { color: var(--hr-accent); }
      .head { flex-wrap: nowrap; } .hright { display: flex; align-items: center; gap: 4px; }
      .infopanel { display: flex; flex-direction: column; gap: 2px; padding: 10px 14px; border-radius: 16px; background: var(--hr-tile-bg); font-size: 0.85em; }
      .irow { display: flex; justify-content: space-between; gap: 16px; padding: 4px 0; border-bottom: 1px solid color-mix(in srgb, var(--hr-muted) 18%, transparent); }
      .irow:last-child { border-bottom: none; } .irow span { color: var(--hr-muted); } .irow b { font-weight: 500; text-align: right; overflow-wrap: anywhere; }
        border: 1px solid var(--divider-color, rgba(128,128,128,.25)); touch-action: pan-y; user-select: none; cursor: grab; }
      ha-card.fv { min-height: calc(100vh - var(--header-height, 56px) - 16px); box-sizing: border-box; }
      .pager { overflow: hidden; border-radius: var(--hr-tile-radius); }
      .pager .track { display: flex; align-items: flex-start; }
      .pager .pane { flex: 0 0 100%; min-width: 0; box-sizing: border-box; padding: 2px; }
      .toprow { display: flex; align-items: center; gap: 8px; min-width: 0; } .toprow > .hubtabs, .toprow > .hub { flex: 1 1 auto; min-width: 0; } .toprow > .hubtabs { margin-bottom: 0; } .toprow > .hubtabs.wide button.sel { flex: 1 1 auto; min-width: 140px; } .toprow > .hubtabs.wide .ico { flex: none; } .toprow > .hubtabs.wide .rn { min-width: 0; overflow: hidden; text-overflow: ellipsis; } .toprow > .bbtns { flex: none; }
      .toprow .bbtns { display: flex; align-items: center; gap: 2px; flex: none; } .bbtns .ib { width: 36px; height: 36px; } .bbtns .ib.subtle { width: 30px; } .bbtns .lockmark { margin: 0 4px; }
      .bar { display: flex; align-items: flex-start; gap: 8px; padding: 6px; border-radius: var(--hr-seg-radius, 14px); border: 1px solid var(--divider-color, rgba(128,128,128,.3)); }
      .bar .chips { display: flex; flex-wrap: wrap; gap: 6px; flex: 1 1 0; min-width: 0; } .bar .bbtns { display: flex; gap: 6px; flex: none; }
      .bar .chip { box-sizing: border-box; flex: 1 1 190px; min-width: 0; height: 38px; display: flex; align-items: center; gap: 8px; padding: 0 4px 0 10px; border-radius: 999px; border: 1px solid var(--divider-color, rgba(128,128,128,.35)); background: transparent; color: var(--hr-muted); font-size: 0.85em; }
      .bar .chip > ha-icon { --mdc-icon-size: 18px; flex: none; } .bar .chip .ct { flex: 1; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
      .bar .chip:not(:has(.ib)) { padding-right: 12px; }
      .bar .status.active { background: color-mix(in srgb, var(--hr-accent) 14%, transparent); color: var(--hr-accent); border-color: color-mix(in srgb, var(--hr-accent) 45%, transparent); }
      .bar .status.busy > ha-icon { animation: pulse 1s ease-in-out infinite; }
      .bar .firechip .ib { margin-left: auto; }
      .bar .firechip.f-playing, .bar .firechip.f-on { color: var(--hr-fire); border-color: color-mix(in srgb, var(--hr-fire) 55%, transparent); background: color-mix(in srgb, var(--hr-fire) 10%, transparent); }
      .hubtabs button:not(.sel) .rn2 { display: none; } @container (max-width: 260px) { .toprow .hubtabs button:not(.sel) .rn { display: none; } } @container (max-width: 480px) { .bar .chip { flex: 1 0 100%; }  .toprow .hubtabs button:not(.sel) { padding-right: 6px; } .bbtns .ib { width: 32px; } .profchip { width: 32px; padding: 0; justify-content: center; } .profchip span { display: none; } }
      /* settings rows: narrow = label above, control full width; wide = label left, control in one fixed column */
      @container (max-width: 519px) { .erow:not(.swrow):has(> select, > input[type=text], > input[type=number], > input[type=password], > .entpick, > .picker) { flex-wrap: wrap; gap: 4px 12px; padding-bottom: 8px; } .erow:not(.swrow):has(> select, > input[type=text], > input[type=number], > input[type=password], > .entpick, > .picker) > span:first-child { flex: 1 1 100%; } .erow > select, .erow > input[type=text], .erow > input[type=number], .erow > input[type=password], .erow > .entpick, .erow > .picker { flex: 1 1 100%; } }
      @container (min-width: 520px) { .erow > select, .erow > input[type=text], .erow > input[type=number], .erow > input[type=password], .erow > .entpick, .erow > .picker { flex: 0 0 240px; } }
      .ib { border: none; font: inherit; cursor: pointer; display: flex; align-items: center; justify-content: center; width: 38px; height: 38px; border-radius: calc(var(--hr-seg-radius, 14px) - 3px); background: var(--hr-tile-bg); color: var(--hr-muted); }
      .ib.hl, .ib.sel { color: var(--hr-accent); } .ib ha-icon { --mdc-icon-size: 22px; }
      .profnow { display: flex; align-items: center; gap: 10px; padding: 8px 4px; } .profnow > ha-icon { --mdc-icon-size: 28px; color: var(--hr-accent); flex: none; }
      .profnow > span { flex: 1; min-width: 0; display: flex; flex-direction: column; } .profnow small, .profrow small { color: var(--hr-muted); font-size: 0.8em; overflow-wrap: anywhere; }
      .proflist { display: flex; flex-direction: column; gap: 6px; margin: 6px 0; }
      .profrow { display: flex; flex-wrap: wrap; align-items: center; gap: 8px; padding: 6px 8px; border-radius: var(--hr-tile-radius, 12px); background: var(--hr-tile-bg); border: 1px solid transparent; }
      .profrow.act { border-color: color-mix(in srgb, var(--hr-accent) 60%, transparent); background: color-mix(in srgb, var(--hr-accent) 22%, var(--hr-tile-bg)); }
      .profrow .pname { flex: 1 1 140px; min-width: 0; display: grid; grid-template-columns: auto minmax(0, 1fr); align-items: center; gap: 2px 8px; } .profrow .pname b { overflow-wrap: anywhere; hyphens: auto; } .profrow .pname ha-icon { --mdc-icon-size: 20px; color: var(--hr-muted); }
      .profrow.act .pname ha-icon { color: var(--hr-accent); } .profrow .pname small { grid-column: 2; }
      .pbtns { display: flex; gap: 6px; align-items: center; margin-left: auto; }
      .pbtn { display: inline-flex; align-items: center; justify-content: center; gap: 6px; min-height: 36px; padding: 0 10px; border-radius: var(--hr-radius); border: 1px solid var(--divider-color, rgba(128,128,128,.4)); background: transparent; color: var(--hr-text); font: inherit; font-size: 0.9em; cursor: pointer; }
      .pbtn ha-icon { --mdc-icon-size: 18px; } .pbtn[disabled] { opacity: .4; cursor: default; } .pbtn.pri { background: var(--hr-accent); color: var(--hr-on-accent); border-color: transparent; }
      .pbadge { font-size: 0.75em; text-transform: uppercase; letter-spacing: .06em; color: var(--hr-accent); padding: 0 6px; }
      .profnew { display: flex; gap: 8px; margin: 6px 0; } .profnew input { flex: 1; min-width: 0; font: inherit; padding: 8px 10px; border-radius: 10px; background: var(--hr-select-bg, var(--hr-tile-bg)); color: var(--hr-text); border: 1px solid var(--divider-color, #444); box-sizing: border-box; }
      .profdlg { flex-basis: 100%; display: flex; flex-direction: column; gap: 8px; padding: 10px; margin-top: 6px; border-radius: 12px; border: 1px solid var(--divider-color, rgba(128,128,128,.4)); background: color-mix(in srgb, var(--hr-accent) 8%, transparent); box-sizing: border-box; }
      .profdlg input { font: inherit; padding: 8px 10px; border-radius: 10px; background: var(--hr-select-bg, var(--hr-tile-bg)); color: var(--hr-text); border: 1px solid var(--divider-color, #444); box-sizing: border-box; width: 100%; }
      .profwarn, .proferr { display: flex; gap: 8px; align-items: flex-start; } .profwarn ha-icon, .proferr ha-icon { --mdc-icon-size: 16px; flex: none; margin-top: 1px; color: var(--hr-accent); } .proferr ha-icon { color: var(--hr-danger, #e53935); }
      .irow.prow select { font: inherit; padding: 4px 8px; border-radius: 8px; background: var(--hr-select-bg, var(--hr-tile-bg)); color: var(--hr-text); border: 1px solid var(--divider-color, #444); max-width: 60%; }
      section.collapsed { gap: 14px; }
      [hidden] { display: none !important; }
      ha-card { overflow: visible; }
      section > .below { scroll-margin-top: calc(var(--header-height, 56px) + env(safe-area-inset-top, 0px) + 8px); }
      section.collapsed > .below { scroll-margin-top: calc(var(--header-height, 56px) + env(safe-area-inset-top, 0px) + 62px); }
      section.collapsed > .hdr { display: block; padding: 6px 0; margin: -6px 0; }
      .devhead .devclose { margin-left: auto; }
      .tabhint { margin: 2px 0 6px; } .adbhelp { display: flex; gap: 8px; align-items: flex-start; margin: 6px 0; } .adbhelp ha-icon { --mdc-icon-size: 18px; flex: none; color: var(--hr-accent); }
      .devhead .actlink { display: inline-flex; align-items: center; gap: 6px; min-width: 0; padding: 4px 10px; border-radius: 999px; border: 1px solid var(--hr-accent); background: color-mix(in srgb, var(--hr-accent) 14%, transparent); color: var(--hr-text); font: inherit; font-size: 0.8em; cursor: pointer; }
      .devhead .actlink span { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; } .devhead .actlink ha-icon { --mdc-icon-size: 16px; color: var(--hr-accent); flex: none; }
      .hdev.go { overflow: hidden; width: 100%; background: none; border: 0; padding: 0; margin: 0; font: inherit; color: inherit; text-align: left; cursor: pointer; border-radius: 10px; }
      .hdev.go:focus-visible { outline: 2px solid var(--hr-accent); outline-offset: 2px; } .hdev .golink { --mdc-icon-size: 18px; color: var(--hr-muted); margin-left: auto; }
      .volcol { display: flex; flex-direction: column; gap: 8px; height: 100%; } .volcol .rocker { flex: 1; height: auto; min-height: 0; }
      .rk.mute.round { min-height: 46px; border-radius: 999px; background: var(--hr-tile-bg); }
      .rocker .rk.mute.round { flex: none; align-self: center; width: 40px; height: 40px; min-height: 40px; padding: 0; border-radius: 50%; background: var(--hr-key-bg); --mdc-icon-size: 20px; }
      .rocker.slr .rk.mute.round { margin-top: 6px; } .rocker.slr { flex-direction: column; }
      .sw .lamp { display: none; }
      /* gear: menu and hints in one place; colour = most serious hint, pulse while unseen, count at the corner */
      .toprow { position: relative; }
      /* time block (shared/countdown.js): minutes to choose, or what is left with two keys; the off key with a running timer */
      .ztg { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 8px; } .ztk { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; }
      .ztg .pbtn, .ztk .pbtn { min-height: 44px; min-width: 0; padding: 0 4px; white-space: nowrap; }
      .zt .pbtn, .tnote .pbtn { border: 1px solid var(--zt-bd, color-mix(in srgb, var(--hr-text) 26%, transparent)); background: var(--zt-bg, color-mix(in srgb, var(--hr-text) 6%, transparent)); }
      .zt.run { display: flex; flex-direction: column; gap: 10px; } .ztl { display: flex; align-items: baseline; gap: 10px; flex-wrap: wrap; font-variant-numeric: tabular-nums; } .ztl b { font-size: 1.5em; } .ztl span { color: var(--hr-muted); }
      .wsub { margin: 4px 0 0; color: var(--hr-muted); font-size: .88em; }
      .tile.off.trn { flex-wrap: wrap; align-content: center; gap: 2px 10px; } .tile.off.trn.one > .offin { flex: 1 0 100%; margin-inline: -10px; text-align: center; } .tile.off .offin { font-size: .85em; line-height: 1.2; white-space: nowrap; font-variant-numeric: tabular-nums; }
      .hubwarn.tnote > span { flex: 1; min-width: 0; font-variant-numeric: tabular-nums; } .hubwarn.tnote .pbtn { flex: none; white-space: nowrap; } .hubwarn.tnote .pbtn ha-icon { color: inherit; }
      .mentry.mopen { grid-column: 1 / -1; } .segline { display: inline-flex; flex-wrap: wrap; gap: 4px 7px; align-items: center; }
      .ib.gear { position: relative; } .ib.gear .gbadge { position: absolute; top: 1px; right: 1px; min-width: 15px; height: 15px; padding: 0 3px; box-sizing: border-box; border-radius: 8px; font: 700 10px/15px system-ui, sans-serif; font-style: normal; text-align: center; color: #fff; background: var(--gc, var(--hr-accent)); }
      .phead { display: grid; grid-template-columns: 40px minmax(0, 1fr) 40px; align-items: center; gap: 8px; margin: 0 0 10px; padding-bottom: 8px; border-bottom: 1px solid var(--divider-color, rgba(128,128,128,.3)); }
      .phtitle { text-align: center; font-weight: 600; color: var(--hr-text); min-width: 0; overflow-wrap: anywhere; } .phtitle small { color: var(--hr-muted); font-weight: 400; } .phtitle ha-icon { --mdc-icon-size: 18px; vertical-align: middle; }
      .phbtn { display: flex; align-items: center; justify-content: center; width: 40px; height: 40px; padding: 0; border: none; border-radius: calc(var(--hr-seg-radius, 14px) - 3px); background: var(--hr-tile-bg); color: var(--hr-text); cursor: pointer; --mdc-icon-size: 22px; } .phgap { width: 40px; }
      .edittool > .phead { margin: 0; padding: 0; border: 0; } .edittool > .phead .phtitle { display: flex; align-items: center; justify-content: center; gap: 8px; font-size: 0.8em; text-transform: uppercase; letter-spacing: .06em; color: var(--hr-accent); }
      .cbarwrap { position: relative; }
      .cbar { display: flex; align-items: center; gap: 6px; min-width: 0; padding: 4px 6px 4px 4px; border-radius: var(--hr-seg-radius, 14px); border: 1px solid var(--divider-color, rgba(128,128,128,.3)); }
      .cmain { flex: 1 1 auto; min-width: 0; display: flex; align-items: center; gap: 10px; min-height: 44px; padding: 4px 8px; border: none; border-radius: calc(var(--hr-seg-radius, 14px) - 3px); background: none; color: var(--hr-text); font: inherit; text-align: left; cursor: pointer; --mdc-icon-size: 24px; } .cmain.sel { background: var(--hr-tile-bg); } .cmain ha-icon { flex: none; color: var(--hr-accent); }
      .cmain .ctx { display: flex; flex-direction: column; min-width: 0; line-height: 1.2; } .cmain .ctx b { font-weight: 600; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; } .cmain .ctx small { color: var(--hr-muted); font-size: 0.78em; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
      .cbar .bbtns { display: flex; align-items: center; flex: none; gap: 4px; } .cbar .bbtns .ib { width: 34px; height: 34px; } .cbar .bbtns .ib ha-icon { --mdc-icon-size: 20px; }
      @container (max-width: 430px) { .cbar .bbtns { gap: 2px; } .cbar .bbtns .ib { width: 30px; height: 30px; } .cbar .bbtns .ib ha-icon { --mdc-icon-size: 18px; } .cmain { gap: 6px; padding: 4px; } .cbar { gap: 2px; padding-left: 2px; } }
      .ib.cinfo { position: relative; } .ib.cinfo .cdot { position: absolute; top: 4px; right: 4px; width: 8px; height: 8px; border-radius: 50%; background: var(--gc); box-shadow: 0 0 5px var(--gc); } .ib.cinfo.sev-r { --gc: #e53935; } .ib.cinfo.sev-o { --gc: #fb8c00; } .ib.cinfo.sev-b { --gc: var(--hr-accent); }
      section.cbs .grid > .tile.off { display: none; }
      section.cbs { display: flex; flex-direction: column; gap: 14px; } section.cbs > .hdr { display: flex; flex-direction: column; gap: 8px; } section.cbs > .hdr > .bar { margin: 0; }
      :host(:fullscreen) { box-sizing: border-box; overflow: auto; padding: 8px; background: var(--primary-background-color, var(--card-background-color, #111)); }
      .ib.gear.sev-r { --gc: #e53935; } .ib.gear.sev-o { --gc: #fb8c00; } .ib.gear.sev-b { --gc: var(--hr-accent); }
      .ib.gear[class*="sev-"] ha-icon { color: var(--gc); filter: drop-shadow(0 0 5px var(--gc)); }
      .ib.gear.fresh ha-icon { animation: gearpulse 1.6s ease-in-out infinite; } @keyframes gearpulse { 50% { opacity: .45; filter: none; } }
      .hmenu { position: absolute; left: 0; right: 0; top: calc(100% + 6px); z-index: 30; width: auto; max-height: min(72vh, 560px); overflow: auto; box-sizing: border-box; padding: 8px; border-radius: 14px; background: var(--hr-card-bg, var(--card-background-color, #1e2126)); border: 1px solid var(--divider-color, rgba(128,128,128,.4)); box-shadow: 0 8px 24px rgba(0,0,0,.45); display: grid; gap: 4px; }
      .whead { display: flex; align-items: center; gap: 8px; padding: 0 2px 6px; border-bottom: 1px solid var(--divider-color, rgba(128,128,128,.3)); z-index: 1; } .wtitle { flex: 1; font-weight: 600; font-size: .95em; } .whead .wclose { width: 32px; height: 32px; } .wbody { display: grid; grid-template-columns: minmax(0, 1fr); gap: 6px; padding-top: 6px; }
      .hmenu { overflow-x: hidden; } .win .hrow, .win .hkeys { flex-wrap: wrap; min-width: 0; } .win .hdev { min-width: 0; flex: 1 1 150px; } .win .hdev span { min-width: 0; white-space: normal; overflow-wrap: anywhere; hyphens: auto; } .wbody { min-width: 0; }
      .win .helpbox { background: none; border: none; padding: 0; box-shadow: none; } .win .helpbox .htitle { display: none; }
      .plist { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 4px; } .pitem.on { background: var(--hr-accent); color: var(--hr-on-accent, #fff); font-weight: 600; } .pitem.on ha-icon { color: inherit !important; } .pitem:disabled { opacity: .5; }
      .helpkey.viadirect { position: relative; } .helpkey .dmark { position: absolute; right: 2px; bottom: 2px; --mdc-icon-size: 13px; color: var(--hr-accent); } .dleg { display: flex; align-items: center; gap: 6px; } .dleg ha-icon { --mdc-icon-size: 16px; color: var(--hr-accent); flex: none; }
      .profchip.sel { box-shadow: inset 0 0 0 2px var(--hr-accent); }
      /* room switch: tabs wide, one icon stone (with a menu) in compact mode and on narrow containers; profile and fullscreen move into the gear menu there */
      .hubtabs.stonebox { display: none; overflow: visible; } ha-card.stone .hubtabs.wide { display: none; } ha-card.stone .hubtabs.stonebox { display: flex; }
      @container (max-width: 519px) { .hubtabs.wide { display: none; } .hubtabs.stonebox { display: flex; } .bbtns .profchip, .bbtns .cfs { display: none; } }
      @container (min-width: 520px) { .narrowonly { display: none !important; } }
      .toprow > .hubtabs.stonebox { flex: 0 1 auto; margin: 0; } .stonebox button { flex: 0 1 auto; min-width: 0; max-width: 100%; padding: 4px 10px 4px 4px; } .stonebox .ico { flex: none; } .stonebox .stname { min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
      /* folded head: the icon stone, on a wide card the room tabs */
      .cbar.fold .hubtabs.wide { display: none; } .cbar.fold .hubtabs.stonebox { display: flex; }
      @container (min-width: 760px) { ha-card:not(.stone) .cbar.fold .hubtabs.wide { display: flex; flex: 0 1 auto; min-width: 0; margin: 0; } ha-card:not(.stone) .cbar.fold .hubtabs.stonebox { display: none; } .cbar.fold .rooms-lab { display: none; } }
      /* very narrow card: the name of the room keeps readable, its symbol goes */
      @container (max-width: 310px) { .toprow .stonebox .ico { display: none; } .toprow .stonebox button { padding: 6px 8px; } .toprow { gap: 4px; } .toprow .bbtns { gap: 0; } .toprow .bbtns .ib { width: 30px; } .toprow .bbtns .ib.subtle { width: 24px; }
        .cmain > ha-icon { display: none; } .cbar .bbtns { gap: 1px; } .cbar .bbtns .ib { width: 27px; } }
      .cbar > .hubtabs.stonebox { flex: none; margin: 0; } .cbar .stonebox button { padding: 2px; }
      .stag { position: absolute; right: -5px; bottom: -4px; padding: 2px 3px; border-radius: 6px; font: 700 9px/1 system-ui, sans-serif; font-style: normal; letter-spacing: 0; background: var(--hr-accent); color: var(--hr-on-accent, #fff); }
      .hubmenu { right: auto; min-width: min(260px, 100%); max-width: 100%; padding: 6px; } .hubmenu .wbody { display: grid; gap: 4px; padding: 0; }
      .hubpick { display: flex; align-items: center; gap: 10px; width: 100%; box-sizing: border-box; text-align: left; font-size: 0.95em; } .hubpick.on { box-shadow: inset 0 0 0 2px var(--hr-accent); }
      .hubpick .ico { position: relative; flex: none; width: 30px; height: 30px; border-radius: 50%; display: flex; align-items: center; justify-content: center; background: var(--hr-tile-bg); } .hubpick .ico ha-icon { --mdc-icon-size: 18px; } .hubpick.live .ico ha-icon { color: var(--hr-accent); }
      .hpn { display: flex; flex-direction: column; min-width: 0; line-height: 1.2; } .hpn b, .hpn small { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; } .hpn small { color: var(--hr-muted); font-size: 0.8em; }
      .mentries.narrowonly { grid-template-columns: repeat(2, minmax(0, 1fr)); } .mentries.narrowonly .mentry span { min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
      .win.shake { animation: winshake .4s ease; } @keyframes winshake { 20%, 60% { transform: translateX(-6px); } 40%, 80% { transform: translateX(6px); } }
      .mhints { display: grid; gap: 4px; padding-bottom: 4px; border-bottom: 1px solid var(--divider-color, rgba(128,128,128,.3)); } .mhints:last-child { border: none; padding: 0; }
      .hint-row { display: flex; align-items: center; flex-wrap: wrap; gap: 8px; padding: 8px; border-radius: 10px; font-size: 0.85em; color: var(--hr-text); }
      .hint-row > ha-icon { --mdc-icon-size: 18px; flex: none; } .hint-row.r > ha-icon { color: #e53935; } .hint-row.o > ha-icon { color: #fb8c00; } .hint-row.b > ha-icon { color: var(--hr-accent); }
      .hint-row > span { flex: 1 1 160px; min-width: 0; } .hint-row button { margin-left: auto; border: none; cursor: pointer; font: inherit; padding: 6px 12px; border-radius: 999px; background: var(--hr-accent); color: var(--hr-on-accent); }
      .mentries { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 4px; } .mentry span { min-width: 0; overflow-wrap: anywhere; } .mentry { display: flex; align-items: center; gap: 8px; border: none; font: inherit; font-size: 0.85em; cursor: pointer; padding: 10px; border-radius: 10px; background: var(--hr-tile-bg); color: var(--hr-text); text-align: left; } .mentry ha-icon { --mdc-icon-size: 18px; color: var(--hr-muted); flex: none; }
      .mnone { padding: 12px; text-align: center; color: var(--hr-muted); font-size: 0.85em; }
      details.hubinfo { margin-bottom: 8px; } details.hubinfo > summary { cursor: pointer; list-style: none; } details.hubinfo > summary::-webkit-details-marker { display: none; } details.hubinfo:not([open]) > summary { border-bottom: none; padding-bottom: 0; margin-bottom: 0; } details.hubinfo > summary::after { content: "\\25BE"; margin-left: 6px; color: var(--hr-muted); } details.hubinfo[open] > summary::after { content: "\\25B4"; }
      @media (prefers-reduced-motion: reduce) { .ib.gear.fresh ha-icon { animation: none; } }
      .key.muted { color: var(--hr-accent); transform: translateY(1px); box-shadow: inset 0 2px 5px rgba(0,0,0,.4), inset 0 0 0 2px var(--hr-accent); }
      .sidecol { display: flex; flex-direction: column; gap: 6px; height: 100%; justify-content: space-between; }
      .key.tall { flex: 1; min-height: 40px; flex-direction: column; gap: 1px; border-radius: var(--hr-rk-radius, 14px); padding: 2px; } .key.tall ha-icon { --mdc-icon-size: 20px; }
      .key .sub { font-size: 0.62em; color: var(--hr-muted); line-height: 1.05; text-align: center; max-width: 100%; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
      .panel.mid3 { --c3: 76px; } .panel.wide3 { --c3: 92px; }
      .panel.nol { grid-template-columns: minmax(0, 1fr) var(--c3); } .panel.nor { grid-template-columns: var(--c1) minmax(0, 1fr); } .panel.nol.nor { grid-template-columns: minmax(0, 1fr); }
      .minipad { display: flex; gap: 8px; justify-content: center; align-items: center; flex-wrap: wrap; } .minipad.v { flex-direction: column; }
      .minipad .key { min-width: 64px; min-height: 54px; border-radius: var(--hr-rk-radius, 26px); font-weight: 600; } .minipad .key.ok { min-width: 84px; background: var(--hr-key-bg); }
      .hint.nokeys { color: var(--hr-muted); font-size: 0.9em; padding: 8px 4px; }
      .ib.offb { color: #e53935; }
      .devhead.emb { margin-top: 4px; }
      .hfoot { display: flex; flex-wrap: wrap; gap: 8px; justify-content: space-between; align-items: center; }
      .hlink { display: inline-flex; align-items: center; gap: 6px; border: none; background: none; color: var(--hr-muted); font: inherit; font-size: 0.82em; cursor: pointer; padding: 4px 2px; } .hlink ha-icon { --mdc-icon-size: 18px; } .hlink.on { color: var(--hr-accent); }
      .hlink select { font: inherit; font-size: 1em; padding: 3px 6px; border-radius: 8px; background: var(--hr-select-bg, var(--hr-tile-bg)); color: var(--hr-text); border: 1px solid var(--divider-color, #444); }
      .hlink.hsel { position: relative; gap: 6px; padding-right: 10px; } .hlink.hsel > span { color: var(--hr-muted); } .hlink.hsel select { appearance: none; -webkit-appearance: none; font: inherit; font-weight: 600; background: transparent !important; border: none !important; border-radius: 0 !important; box-shadow: none !important; color: inherit !important; padding: 0 2px 0 0; margin: 0; cursor: pointer; outline-offset: 4px; } .hlink.hsel select option { color: initial; background: initial; } .hlink.hsel i { font-style: normal; font-size: 0.9em; line-height: 1; opacity: .7; pointer-events: none; }
      .hrow.dim { opacity: 0.55; } .hsw { display: inline-flex; flex: none; }
      .hsw input { position: absolute; opacity: 0; width: 0; height: 0; } .hsw i { width: 38px; height: 22px; border-radius: 11px; background: var(--hr-key-bg); position: relative; transition: background .15s; }
      .hsw i::after { content: ""; position: absolute; top: 3px; left: 3px; width: 16px; height: 16px; border-radius: 50%; background: var(--hr-muted); transition: transform .15s, background .15s; }
      .hsw input:checked + i { background: var(--hr-accent); } .hsw input:checked + i::after { transform: translateX(16px); background: var(--hr-on-accent); }
      select, select option, select optgroup { background-color: var(--hr-opt-bg, var(--hr-select-bg, var(--card-background-color, Canvas))); color: var(--hr-text, CanvasText); }
      .lockapps small { display: block; opacity: 0.7; font-size: 0.75em; overflow-wrap: anywhere; }
      .holdoff { position: relative; -webkit-touch-callout: none; user-select: none; -webkit-user-select: none; touch-action: manipulation; }
      .hring { position: absolute; inset: 0; width: 100%; height: 100%; transform: rotate(-90deg); pointer-events: none; opacity: 0; }
      .hring circle { fill: none; stroke: var(--hr-danger, #e53935); stroke-width: 3; stroke-linecap: round; stroke-dasharray: 125.7; stroke-dashoffset: calc(125.7 - 1.257 * var(--p, 0)); }
      .hring.big { inset: 0; margin: auto; width: 60px; height: 60px; } .hring.big circle { stroke-dasharray: 169.6; stroke-dashoffset: calc(169.6 - 1.696 * var(--p, 0)); }
      .holding .hring { opacity: 0; }
      .holdoff.holding { background: color-mix(in srgb, var(--hr-danger, #e53935) calc(var(--p, 0) * 1%), var(--hr-tile-bg)); } .holdoff.holding ha-icon { color: color-mix(in srgb, #fff calc(var(--p, 0) * 1%), var(--hr-danger, #e53935)); }
      .ib.holdoff.fired, .tile.holdoff.fired { background: var(--hr-danger, #e53935); color: #fff; } .holdoff.fired ha-icon { color: #fff !important; }
      .holdoff ha-icon { position: relative; }
      .textopen { width: 100%; display: flex; align-items: center; justify-content: center; gap: 8px; border: none; font: inherit; cursor: pointer; min-height: 34px; border-radius: var(--hr-seg-radius, 12px); background: var(--hr-tile-bg); color: var(--hr-muted); }
      .textopen ha-icon { --mdc-icon-size: 20px; } .textblock { margin-top: 8px; } .textblock.open .dtext { margin: 0; }
      ha-card .dtext { display: flex; gap: 8px; align-items: stretch; } .dfield { position: relative; flex: 1; min-width: 0; display: flex; align-items: center; }
      .dfield ha-icon { position: absolute; left: 12px; --mdc-icon-size: 20px; color: var(--hr-muted); pointer-events: none; }
      ha-card .dtext .dfield input { width: 100%; box-sizing: border-box; height: 46px; padding: 0 12px 0 40px; }
      ha-card .dtext .key { width: 46px; height: 46px; flex: none; border-radius: var(--hr-rk-radius, 14px); }
      .raw pre { user-select: text; -webkit-user-select: text; } .copyraw { margin-top: 6px; }
      .volslider { accent-color: var(--hr-accent, var(--primary-color)); touch-action: none; margin: 0; } .volslider.h { flex: 1; width: 100%; min-height: 52px; } .volslider.v { writing-mode: vertical-lr; direction: rtl; width: 100%; flex: 1; min-height: 0; } .rocker.slr { align-items: center; justify-content: center; padding: 10px 6px; } .kbvol .volslider.v { min-height: 80px; }
      .volbar { display: flex; gap: 8px; } .volbar .key { flex: 1; min-height: 52px; border-radius: var(--hr-rk-radius, 26px); }
      .kbact { display: flex; gap: 6px; align-items: stretch; } .kbact .kbd { flex: 1; min-width: 0; padding: 0; background: none; }
      .kbvol { display: flex; flex-direction: column; gap: 4px; width: 42px; flex: none; } .kbvol .key { flex: 1; min-height: 0; border-radius: 9px; } .kbvol .key ha-icon { --mdc-icon-size: 20px; }
      .kbarr { display: flex; gap: 4px; flex: 3.4 1 0; min-width: 0; } .kbarr > .kk { min-height: 38px; } .kbarr .kk.ic span { display: none; }
      .kbud { flex: 1 1 0; display: flex; flex-direction: column; gap: 4px; min-width: 0; } .kbud .kk { min-height: 17px !important; flex: 1 1 0; } .kbud .kk ha-icon { --mdc-icon-size: 14px !important; }
      .dpad::before { content: ""; position: absolute; inset: 0; border-radius: inherit; pointer-events: none;
        background: linear-gradient(45deg, transparent calc(50% - 1px), var(--hr-panel-sep, var(--hr-card-bg, var(--card-background-color, #1c1c1c))) calc(50% - 1px) calc(50% + 1px), transparent calc(50% + 1px)),
          linear-gradient(-45deg, transparent calc(50% - 1px), var(--hr-panel-sep, var(--hr-card-bg, var(--card-background-color, #1c1c1c))) calc(50% - 1px) calc(50% + 1px), transparent calc(50% + 1px)); }
      .dpad .d { position: relative; z-index: 1; } .dpad .d.ok { box-shadow: 0 0 0 4px var(--hr-panel-sep, var(--hr-card-bg, var(--card-background-color, #1c1c1c))); }
      .tile, .key, .panel, .rocker, .dpad { backdrop-filter: var(--hr-blur, none); -webkit-backdrop-filter: var(--hr-blur, none); }
      .ib[disabled] { opacity: 0.35; cursor: default; pointer-events: none; }
      .ib.subtle { background: none; width: 30px; height: 38px; color: var(--hr-muted); opacity: 0.8; } .ib.subtle:hover { opacity: 1; } .ib.subtle[disabled] { opacity: 0.3; } .ib.subtle ha-icon { --mdc-icon-size: 20px; }
      .kbtext { display: flex; gap: 6px; } .kbtext input { flex: 1; min-width: 0; font: inherit; padding: 8px 10px; border-radius: 10px; background: var(--hr-select-bg, var(--hr-tile-bg)); color: var(--hr-text); border: 1px solid var(--divider-color, #444); box-sizing: border-box; }
      .kbtext .key { flex: none; width: 46px; min-height: 38px; } .kbtextmsg { font-size: 0.78em; color: var(--hr-muted); min-height: 1.2em; margin-top: -2px; }
      .kbrow.med { gap: 4px; } .kbrow.med .kk { max-width: 64px; } .kbrow.med .kk.ic span { display: none; }
      .kbarrows { display: grid; grid-template-columns: repeat(3, 44px); grid-template-rows: repeat(2, 38px); gap: 4px; margin-left: auto; margin-top: 2px; } .kbarrows .kk { min-width: 0; }
      .profchip { position: relative; display: inline-flex; align-items: center; gap: 6px; height: 38px; padding: 0 10px; box-sizing: border-box; max-width: 140px; border-radius: calc(var(--hr-seg-radius, 14px) - 3px); background: var(--hr-tile-bg); color: var(--hr-muted); cursor: pointer; }
      .profchip ha-icon { --mdc-icon-size: 20px; flex: none; } .profchip span { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-size: 0.85em; }
      .profchip select { position: absolute; inset: 0; width: 100%; height: 100%; opacity: 0; cursor: pointer; font-size: 16px; }
      .favkind { display: flex; gap: 6px; } .favkind button { flex: 1; display: inline-flex; align-items: center; justify-content: center; gap: 8px; border: none; font: inherit; padding: 10px 12px; border-radius: 999px; background: var(--hr-tile-bg); color: var(--hr-muted); cursor: pointer; }
      .favkind button { min-width: 0; min-height: 42px; padding: 4px 8px; gap: 6px; } .favkind button span { min-width: 0; overflow: hidden; overflow-wrap: anywhere; hyphens: auto; line-height: 1.15; } .favkind button ha-icon { flex: none; }
      .favkind button.sel { background: var(--hr-accent); color: var(--hr-on-accent); } .favkind ha-icon { --mdc-icon-size: 20px; } .favkind { flex-wrap: wrap; } .favkind button { flex: 1 1 calc(50% - 6px); }
      @container (min-width: 520px) { .favkind button { flex: 1 1 0; } }
      .entpick { position: relative; min-width: 0; }
      .entlist { position: absolute; z-index: 30; left: 0; right: 0; top: calc(100% + 4px); max-height: 260px; overflow: auto; border-radius: 12px; background: var(--card-background-color, #fff); border: 1px solid var(--divider-color, rgba(128,128,128,.4)); box-shadow: 0 6px 24px rgba(0,0,0,.4); }
      .entopt { display: flex; flex-direction: column; align-items: flex-start; width: 100%; box-sizing: border-box; text-align: left; font: inherit; color: var(--primary-text-color); background: none; border: none; padding: 8px 12px; cursor: pointer; }
      .entopt small { color: var(--secondary-text-color); font-size: 0.8em; overflow-wrap: anywhere; } .entopt:hover, .entopt:focus { background: color-mix(in srgb, var(--hr-accent) 14%, transparent); outline: none; } .entopt.none { color: var(--secondary-text-color); }
      .editview { gap: 12px; } .profdlg .editrow button { min-width: 0; white-space: normal; overflow-wrap: anywhere; line-height: 1.2; padding-left: 8px; padding-right: 8px; }
      .edittool { display: flex; flex-direction: column; gap: 8px; padding: 10px; border-radius: var(--hr-seg-radius, 14px); border: 1px solid var(--divider-color, rgba(128,128,128,.3)); background: color-mix(in srgb, var(--hr-accent) 8%, transparent); }
      .edmode { display: flex; align-items: center; gap: 8px; font-size: 0.8em; text-transform: uppercase; letter-spacing: .06em; color: var(--hr-accent); } .edmode ha-icon { --mdc-icon-size: 18px; }
      .askq { font-size: 0.95em; }
      .editrow { display: flex; gap: 8px; } .editrow > button { flex: 1 1 0; min-width: 0; height: 44px; box-sizing: border-box; }
      .editcancel { display: flex; align-items: center; justify-content: center; gap: 6px; border: 1px solid var(--divider-color, rgba(128,128,128,.4)); cursor: pointer; font: inherit; padding: 0 12px; border-radius: var(--hr-radius); background: transparent; color: var(--hr-text); }
      .editdone.warn { background: var(--hr-danger, #e53935); color: #fff; }
      .editdone { display: flex; align-items: center; justify-content: center; gap: 8px; border: none; cursor: pointer; font: inherit; padding: 0 12px; border-radius: var(--hr-radius); background: var(--hr-accent); color: var(--hr-on-accent); }
      .infoedits { display: grid; grid-template-columns: repeat(auto-fit, minmax(110px, 1fr)); gap: 8px; margin-top: 8px; } .infoedits .infoedit { margin-top: 0; min-width: 0; }
      .infoedit { display: flex; align-items: center; justify-content: center; gap: 8px; border: none; cursor: pointer; font: inherit; margin-top: 8px; padding: 10px; border-radius: var(--hr-radius); background: var(--hr-key-bg); color: var(--hr-text); }
      .infoedit ha-icon { --mdc-icon-size: 20px; color: var(--hr-accent); }
      .devlayout { display: grid; gap: 14px; grid-template-columns: 1fr; }
      .devlist { display: grid; grid-template-columns: repeat(var(--hr-cols, 3), minmax(0, 1fr)); gap: 10px; align-content: start; }
      .tile.dev { min-height: 84px; position: relative; } .tile.dev small { font-size: 0.68em; color: var(--hr-accent); text-align: center; line-height: 1.2; }
      .tile.dev.inuse::after { content: ""; position: absolute; top: 9px; right: 9px; width: 9px; height: 9px; border-radius: 50%; background: var(--hr-accent); }
      .tile.dev.sel { outline: 2px solid var(--hr-accent); outline-offset: -2px; }
      .devremote { display: flex; flex-direction: column; gap: 16px; }
      .devhead { display: flex; align-items: center; gap: 12px; }
      .devname { font-weight: 500; }
      .back { display: inline-flex; align-items: center; gap: 4px; border: none; background: var(--hr-tile-bg); color: var(--hr-text); font: inherit; font-size: 0.85em; padding: 6px 14px 6px 8px; border-radius: 999px; cursor: pointer; }
      .back ha-icon { --mdc-icon-size: 18px; }
      .hint { color: var(--hr-muted); padding: 24px 0; text-align: center; }
      .block { display: flex; flex-direction: column; gap: 8px; padding: 12px; border-radius: 18px; background: color-mix(in srgb, var(--hr-tile-bg) 55%, transparent); }
      .block.power { padding: 0; background: none; }
      .cells { display: grid; grid-template-columns: repeat(auto-fill, minmax(118px, 1fr)); gap: 8px; } .cells > .cell { min-width: 0; text-align: center; }
      .cell { min-height: 42px; padding: 0 8px; font-size: 0.82em; gap: 6px; border-radius: var(--hr-radius); white-space: normal; overflow-wrap: anywhere; line-height: 1.15; text-align: center; display: flex; justify-content: center; align-items: center; }
      .cell ha-icon { --mdc-icon-size: 18px; flex: none; }
      .cell { position: relative; } .cell.hid { opacity: .45; } .cell .star.eye { color: var(--hr-muted); } .cell.hid .star.eye { color: var(--hr-danger, #e55); }
      .cell .star { position: absolute; top: 3px; right: 3px; --mdc-icon-size: 15px; color: var(--hr-accent); }
      .ksel { outline: 2px solid var(--hr-accent) !important; outline-offset: 1px; }
      .dname.ksec { cursor: pointer; } .dname.empty { opacity: .6; font-style: italic; }
      .kitem { grid-column: 1 / -1; display: flex; align-items: center; gap: 8px; color: var(--hr-muted); }
      .kitem .kln { flex: 1; height: 1px; background: var(--hr-muted); opacity: .45; display: block; }
      .kitem .kt { font-size: 11px; letter-spacing: .08em; text-transform: uppercase; } .kitem .kl { font-size: 11px; }
      .kitem.k-break { height: 0; margin-block: -4px; } .kitem.k-gap { height: 10px; } .kitem.k-title { margin-top: 4px; }
      .kitem.ked { cursor: pointer; min-height: 26px; border-radius: 6px; }
      .kitem.ked.k-break, .kitem.ked.k-gap { height: auto; margin-block: 0; }
      .kbar { position: sticky; bottom: 8px; z-index: 6; margin-top: 12px; padding: 8px; border-radius: 14px; display: flex; flex-direction: column; gap: 8px;
        background: var(--hr-panel-bg, var(--card-background-color, #262c33)); border: 1px solid var(--hr-muted); box-shadow: 0 6px 18px rgba(0,0,0,.35); backdrop-filter: blur(12px); -webkit-backdrop-filter: blur(12px); }
      .kbar .ksel-name { font-size: 12px; color: var(--hr-muted); padding: 0 4px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
      .kbar .krow { display: flex; gap: 6px; flex-wrap: wrap; } .kbar .kb { flex: 1 1 auto; min-width: 0; }
      .kbar .mini.txt { flex: 1 1 auto; justify-content: center; } .kbar .mini.txt.ico { flex: 1 1 0; } .kbar .mini.txt.ico span { display: none; } .kbar .mini.txt.ico { padding: 4px 2px; } .kbar .mini.txt ha-icon { flex: none; }
      .kbar .mini.txt span { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; } .kbar .mini.txt.warn { color: var(--hr-danger, #e55); }
      .kbar .editdone, .kbar .editcancel { flex: 1 1 0; min-height: 44px; } .kbar .ksel-name small { opacity: .75; }
      .kbar { background-color: var(--hr-card-bg, #262c33) !important; } .kbar [hidden] { display: none !important; } .kbar .krev { flex: none; width: 36px; height: 36px; }
      .kbar .kisearch { font: inherit; padding: 8px 10px; border-radius: 10px; background: var(--hr-select-bg, var(--hr-tile-bg)); color: var(--hr-text); border: 1px solid var(--divider-color, #444); width: 100%; box-sizing: border-box; }
      .kbar .kiprev ha-icon { --mdc-icon-size: 36px; } .kbar .kirow { justify-content: flex-start; } .kbar .kirow .kiprev { flex: 1 1 auto; text-align: right; }
      .kbar .kires { max-height: 160px; overflow: auto; display: flex; flex-direction: column; gap: 6px; }
      .kbar .kigrid { display: grid; grid-template-columns: repeat(auto-fill, minmax(44px, 1fr)); gap: 6px; } .kbar .kic { min-height: 44px; padding: 0; } .kbar .kdirect { justify-content: flex-start; }
      .kresetdev { display: block; margin-top: 8px; }
      .cell.isfav { box-shadow: inset 0 0 0 1.5px var(--hr-accent); }
      .block.favs { background: color-mix(in srgb, var(--hr-accent) 10%, transparent); }
      .power .cells { grid-template-columns: repeat(3, minmax(0, 1fr)); }
      .numpad summary { cursor: pointer; color: var(--hr-muted); font-size: 0.9em; padding: 4px 0; }
      .numpad summary { margin-bottom: 8px; } .nums { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 8px; max-width: 280px; margin: 0 auto; width: 100%; } .nums .cell { min-height: 48px; font-size: 1.05em; }
      @container (max-width: 619px) { .devlist { grid-template-columns: repeat(3, minmax(0, 1fr)); } .tile.dev { min-height: 72px; padding: 8px 4px; } .tile.dev span { font-size: 0.78em; } .tile.dev ha-icon { --mdc-icon-size: 24px; } }
      @container (min-width: 620px) { .devlist { grid-template-columns: repeat(4, minmax(0, 1fr)); } .devremote .panel { max-width: 460px; margin: 0 auto; } }
      .empty { margin: 0; color: var(--hr-muted); }
      /* 0.11 readability: text at least 12 px, tap targets at least 40 px in the editor (display review) */
      .etitle { font-size: max(12px, 0.72em); } .raw pre { font-size: max(12px, 0.72em); }
      .mini.txt { font-size: max(12px, 0.85em); min-height: 40px; padding: 4px 14px; }
      /* network devices, narrow: name on its own line, player and gear below it */
      @container (max-width: 519px) { .iconrow > .ddline { flex: 1 1 100%; } }
      .ddrow .esub { display: flex; align-items: center; gap: 6px; } .ddquirk { margin-top: 4px; } .ddcaps { margin-top: 6px; }
      .etabs button, .iconbtn, .copyraw, .devhead .actlink { min-height: 40px; }
      .tile.dev small, .key.svc small, .hubtabs small { font-size: max(11px, 0.68em); }
      @keyframes pulse { 50% { opacity: 0.55; } }
      @media (max-width: 420px) { .tile { min-height: 74px; } .panel { --c1: 56px; --c3: 56px; gap: 6px; } .panel.mid3 { --c3: 66px; } .panel.wide3 { --c3: 78px; } }
      /* the short note floats over the card, nothing moves; a tap closes it */
      .hubwarn.float { position: absolute; left: 0; right: 0; top: calc(100% + 6px); z-index: 29; margin: 0; cursor: pointer; background: var(--hint-bg, var(--hr-card-bg, var(--card-background-color, #1e2126))); color: var(--hint-fg, var(--hr-text)); border: var(--hint-bd, 1px solid var(--hr-accent)); border-radius: var(--hint-r, 12px); box-shadow: 0 6px 20px rgba(0,0,0,.35); }
      .closeask { position: absolute; left: 0; right: 0; top: 6px; display: flex; flex-direction: column; gap: 8px; padding: 12px; box-sizing: border-box; background: var(--hr-card-bg, var(--card-background-color, #1e2126)); background-color: var(--ask-bg, var(--hr-card-bg, var(--card-background-color, #1e2126))); color: var(--hr-text); border: 1px solid var(--hr-accent); border-radius: 12px; box-shadow: 0 10px 34px rgba(0,0,0,.5); }
      .closeask .editrow > button { padding: 0 6px; }
      @container (max-width: 310px) { .closeask ha-icon { display: none; } .win[data-kind="app"] .plist { grid-template-columns: minmax(0, 1fr); } }
      .dnow .mini { margin-left: auto; } .plist .appbadge { flex: none; } .win .plist .mentry .appbadge ha-icon { color: var(--fg); }
      .notepin { position: sticky; top: calc(var(--header-height, 56px) + 8px); height: 0; z-index: 31; } .notepin .hubwarn.float { top: 6px; }
      .hubwarn { display: flex; align-items: center; gap: 8px; margin: 0 0 8px; padding: 8px 12px; border-radius: var(--hr-tile-radius, 12px); font-size: 13px; background: color-mix(in srgb, var(--hr-accent, #ff9800) 16%, transparent); border: 1px solid color-mix(in srgb, var(--hr-accent, #ff9800) 55%, transparent); color: var(--hr-text, inherit); } .hubwarn ha-icon { --mdc-icon-size: 18px; color: var(--hr-accent, #ff9800); flex: none; }
      .fitbox { display: flex; flex-direction: column; gap: 14px; }
      .fithint { grid-column: 1 / -1; text-align: center; font-size: 12px; line-height: 1.4; color: var(--hr-muted); padding: 0 8px; }
      .fithint .fitlink { border: none; background: none; padding: 0; margin: 0; min-height: 0; font: inherit; color: var(--hr-accent); text-decoration: underline; cursor: pointer; }
      @container (max-width: 899px) {
        ha-card.hswipe[data-skin] .grid, ha-card.hswipe[data-skin] .cells.appcells { display: flex !important; flex-wrap: nowrap !important; gap: 8px !important; overflow-x: auto; overflow-y: hidden; padding: 6px 2px; margin: -6px -2px; scrollbar-width: none; overscroll-behavior-x: contain; scroll-snap-type: x proximity; user-select: none; -webkit-user-select: none;
          -webkit-mask-image: linear-gradient(to right, transparent 0, #000 var(--fl, 0px), #000 calc(100% - var(--fr, 0px)), transparent 100%); mask-image: linear-gradient(to right, transparent 0, #000 var(--fl, 0px), #000 calc(100% - var(--fr, 0px)), transparent 100%); }
        ha-card.hswipe[data-skin] .grid::-webkit-scrollbar, ha-card.hswipe[data-skin] .cells.appcells::-webkit-scrollbar { display: none; }
        ha-card.hswipe[data-skin] .grid.dragging, ha-card.hswipe[data-skin] .cells.appcells.dragging { scroll-snap-type: none; cursor: grabbing; }
        ha-card.hswipe[data-skin] .grid > *, ha-card.hswipe[data-skin] .cells.appcells > * { flex: 0 0 auto !important; grid-column: auto !important; min-width: 84px; scroll-snap-align: start; }
        ha-card.hswipe[data-skin] .grid .tile { flex-direction: column; min-height: 64px; padding: 8px 14px; } ha-card.hswipe[data-skin] .grid .tile span, ha-card.hswipe[data-skin] .cells.appcells b { white-space: nowrap; }
      }
      /* Tap areas: small controls keep their look and get an invisible margin up to 36 px. --ty / --tx = how far it may reach, at most half
         the gap to the neighbour, so that areas never overlap. Skins that cut a control (clip-path) have to give it real height instead. */
      :where(.ib, .steplab, .pchip, .fchip:not(.lgd), .fitlink, .pnudge, .stepper button, .pbtn, .vhead, .dname.ksec, summary, .actbtns .key, .stepacts .key, .seqstop, .key.color) { position: relative; }
      :is(.ib, .steplab, .pchip, .fchip:not(.lgd), .fitlink, .pnudge, .stepper button, .pbtn, .vhead, .dname.ksec, summary, .actbtns .key:enabled, .stepacts .key:enabled, .seqstop)::before { content: ""; position: absolute;
        inset: clamp(-1 * var(--tt, var(--ty, 0px)), 50% - var(--th, 18px), 0px) clamp(-1 * var(--tx, 0px), 50% - 18px, 0px) clamp(-1 * var(--ty, 0px), 50% - 18px, 0px); }
      .ib { --ty: 4px; --tx: 1px; } .firechip .ib, .ib.wclose { --ty: 6px; --tx: 6px; } .steplab, .vhead, .stepacts .key, .actbtns .key, .seqstop { --ty: 4px; }
      .pchip, .fchip { --ty: 4px; --tx: 3px; } .pchips, .chipbox, .chks, .secdays { row-gap: 8px; } .fitlink { --ty: 10px; }
      .pnudge { --ty: 3px; --tx: 4px; } .stepper button { --ty: 4px; --tx: 5px; flex: none; } .pbtn { --ty: 5px; } .pwknob .knob::before { content: ""; position: absolute; inset: min(0px, 50% - 18px); }
      .dname.ksec { --th: 22px; --tt: 14px; --ty: 8px; } summary { --ty: 3px; } summary.dname { --tt: 10px; --ty: 8px; } summary.etitle { --th: 20px; --tt: 12px; --ty: 10px; } summary.infohead { --ty: 10px; }
      .actmore::before { content: ""; position: absolute; inset: -3px -3px -13px -13px; }
      :where(.key.cell, .sbtn, .mentry, .seclog, .secstate, .irow) { hyphens: auto; }
      .hdev.go { padding: 4px 0; margin: -4px 0; }
      .key.color:enabled:not(.locked)::before { content: ""; position: absolute; inset: min(0px, 50% - 18px) -5px; }
      .editbox :is(select, input[type=text], input[type=number], input[type=search], input:not([type]), .psearch) { min-height: 36px; }
      ha-card.fadein { animation: hdfadein .25s ease; }
      @keyframes hdfadein { from { opacity: 0; } to { opacity: 1; } }
      @media (prefers-reduced-motion: reduce) { ha-card.fadein { animation: none; } }
`;

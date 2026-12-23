// Selector lists shared by several skins (no skin name in here).

// Things that are pressed (glass: lit strongly, fades out after release) / belong to the running activity (weakly lit) / selected (brightly lit)
export const PRESSED = [".key:active", ".key.lit", ".kk:active", ".pill:active", ".chip:active", ".d:active", ".actbtn:active", ".tile:active", ".tile.lit", ".linkbar button:active", ".pbtn:active"];
export const ACTIVE = [".tile.on", ".actbtn.acton", ".tile.going", ".tile.dev.inuse"];
export const SEL = [".key.sel", ".mini.sel", ".tile.dev.sel", ".etabs button.sel", ".favkind button.sel", ".hubtabs button.sel .ico", ".seg .lab.a", ".chk:has(input:checked)", ".fchip:has(input:checked)", ".mini.txt.sel", ".pitem.on", ".profrow.act"];
export const PRIMARY = [".pbtn.pri", ".editdone:not(.warn)", ".profdlg .editrow button:last-child", ".helpall", ".addact"];
export const on = (base, list) => list.map((s) => `${base} ${s}`).join(", ");

// Plain surfaces (settings, profile window, info tables, help): the same square plate
export const SURF = [".panel", ".infopanel", ".infoitem", ".helpbox", ".infobox", ".profdlg", ".proflist", ".hmenu", ".hlist", ".editbox", ".esec", ".egroup", ".hubinfo", ".chipbox", ".linkbox", ".entlist", ".win", ".kbar"];
export const FIELD = ["select", "input[type=text]", "input[type=number]", "input[type=password]", "input:not([type])", "input[type=time]", ".psearch", ".kisearch", ".entpick", ".picker", ".inp"];
export const BTN = [".etabs button", ".favkind button", ".iconbtn", ".copyraw", ".editdone", ".editcancel", ".profchip", ".infobtn", ".golink", ".nettab", ".hlink", ".fchip", ".kbchip", ".pchk", ".helpall", ".addact", ".chk", ".mini.txt", ".mentry", ".profrow", ".hubrow"];

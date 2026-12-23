// Style sheets of the skins, one file each. A skin without an entry only has colours (../skins.js).
import { css as clay } from "./clay.js";
import { css as glass } from "./glass.js";
import { css as nixie } from "./nixie.js";
import { css as nostromo } from "./nostromo.js";
import { css as pebble } from "./pebble.js";
import { css as radio } from "./radio.js";
import { css as terminal } from "./terminal.js";
import { css as thermal } from "./thermal.js";

export const SKIN_CSS = { clay, glass, nixie, nostromo, pebble, radio, terminal, thermal };

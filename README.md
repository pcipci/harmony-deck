# Harmony Deck

[Deutsch](README.de.md) · [Русский](README.ru.md)

**A complete remote for Logitech Harmony hubs in Home Assistant, with Fire TV direct control and a parental lock. No YAML needed.**

Harmony Deck is a custom integration plus two dashboard cards. It reads the public data of your Harmony hubs (activities, devices, every command), lets you check and change the key assignment per activity in an editor, and turns it into a touch remote that works like a real one: activities as tiles, the right keys for the running activity, a remote per device, and a lock that keeps children out of activities and apps you do not allow.

<p align="center">
  <img src="docs/images/activities.png" width="32%" alt="Activities and remote">
  <img src="docs/images/devices.png" width="32%" alt="Device remote">
  <img src="docs/images/security.png" width="32%" alt="Security card">
</p>

> Not affiliated with or endorsed by Logitech or Amazon. "Harmony" and "Fire TV" are trademarks of their owners.

## Why Harmony Deck

- **No YAML.** Activities, devices and all their commands are read from public data. Which device handles volume, the D‑pad or channels is guessed from the key lists of your devices and shown in an editor where you can change it; inputs and power-on are set there too. Harmony NG hubs get this automatically, for original Logitech hubs an optional add-on does (see [What is automatic and what is not](#what-is-automatic-and-what-is-not)). Other Harmony cards ask you to write all of this in YAML.
- **Everything in the card.** A search in the settings jumps straight to the option. Looks, icons, favourites, links, Fire TV and actions are set in a visual editor inside the card and stored in Home Assistant, so every phone and tablet shows the same remote.
- **Harmony and Fire TV in one remote.** With the Android TV (ADB) integration the Fire TV gets apps, text input and the keys the hub does not know, right inside the Harmony activity.
- **A real parental lock.** Per hub: allowed activities and Fire TV apps, schedules, timed release and a list of interventions. The integration enforces it in the background, also when no dashboard is open.
- **Help when an activity does not start right.** The life ring shows the devices the activity needs and their inputs, with one tap per device to fix it, and leads to the remote of each device.
- **Several rooms.** Every hub is a tab with its state at a glance.
- **Network control on top of infrared.** Link a Harmony device to its Home Assistant media player: Harmony Deck reads whether it is really on and on the right input, sets an exact volume, and offers a one-tap fix when an activity did not start right.
- **Media bar per activity.** Assign a media player to an activity and get title, progress (*elapsed / total*, draggable where possible), play / pause / stop and 10 / 30 second jumps below the keys, showing only what that player can do.

## Features

| | |
|---|---|
| **Activities** | Tiles with icons, the running one highlighted, a starting one is pressed slowly, hold to switch off, tap the off key for an off timer (15 to 120 minutes, runs in the integration), optional hold to switch between activities |
| **Remote** | Volume, D‑pad, channel, transport, colour keys, number pad, each sent to the right device of the activity |
| **Devices** | One remote per device, keys grouped (inputs, sound, menus …), keyboard for PC/Mac devices |
| **Favourites** | Per device and per activity; keys you never use can be hidden per device, the key order, names, titles and separators set by yourself |
| **Actions** | Own buttons and sequences of Harmony keys, pauses and Home Assistant actions, with conditions (wait until, if), values (brightness, colour, volume, source …), volume for infrared devices, network commands, step list, progress and stop, favorites per action, as a button or a tile; every action is also a Home Assistant button |
| **Network control** | Link a Harmony device to its media player (TV, receiver): state, exact volume (a slider instead of +/- in the remote) and source over the network, detected platform with its peculiarities, target vs. actual check with a one-tap fix, careful suggestions you can switch off |
| **TV picture** | Optional for LG Netcast TVs: picture, main colour and "picture available" as entities for automations (e.g. coloured lamps); settings as entities on the TV's device |
| **Fire TV** | Apps (an unknown running app gets its name with one tap), play/pause, standby, text input and extra keys over ADB; on a Fire TV Cube the volume can go through its infrared sender |
| **Lock** | Off / always / schedule, timed release that can be extended, allowed activities and apps, devices switched off with the Fire TV, last 100 interventions |
| **Looks** | 15 skins incl. the effect skins Terminal, Tube radio, Thermal (heat vision with soft heat spots, segment letters), Nixie (graphite keys with chrome edge, glowing direct keys, toggle switches), Nostromo (amber ship computer), Glass (acrylic plates lit from behind, three light styles), Clay (puffy bubbles you press) and Pebble (grey river stones with painted symbols, water in the volume groove); an own skin per room; tile and key styles, coloured icons, light and dark |
| **Hints** | One gear in the tab row: it takes the colour of the most serious hint (hub not reachable, player differs from the activity …), pulses until seen and shows the count; its window lists the hints with their action above the settings; its Info entry opens an Info area with the hubs, the linked network devices (platform, address, state, capabilities) as a table and which keys of the running activity go direct or over Harmony; gear, help and profile share one window |
| **Resilience** | If a hub drops the connection, commands are retried quietly in the background (in order) and one calm hint replaces Home Assistant's error pop-up |
| **Profiles** | Different settings for different people or tablets |
| **Entities** | Activities, devices and actions of each hub as lists, a button per action, a device per linked network device, differences per hub, lock entities, repair hints and diagnostics |
| **Languages** | English, German, Russian; more as one JSON file |

## Compared with other cards

| | Harmony Deck | Other Harmony cards | Universal Remote Card | HA‑Firemote |
|---|---|---|---|---|
| Activities and commands read automatically | yes | mostly YAML | no | no |
| Key assignment | guessed per hub, editable; picked per activity on Harmony NG hubs, exact with the optional add-on on original hubs | YAML | manual | manual |
| Inputs and power-on per activity | set in an editor; automatic on Harmony NG hubs, and with the optional add-on on original hubs | YAML | manual | no |
| Visual editor | yes | mostly no | yes | partly |
| Harmony and Fire TV in one remote | yes | no | no | Fire TV only |
| Parental lock enforced by the integration | yes | no | no | no |
| Several hubs as tabs | yes | rarely | no | no |
| Sequences (keys, pauses, HA actions, conditions) in a visual editor | yes | no | single actions, longer flows via scripts | no |
| Checks that devices are on and on the right input, with a fix | yes (linked media players) | no | no | no |
| Home Assistant entities: a button per action, lists per hub | yes | no | no | no |

The Universal Remote Card supports many more platforms and is very flexible; HA‑Firemote has more Fire TV looks. Harmony Deck focuses on Harmony households and does the setup for you. (Compared with the public READMEs of these projects, November 2026.)

## What is automatic and what is not

Harmony Deck uses four kinds of data:

1. **Public data:** the attributes of the hub's remote entity (`activity_list`, `current_activity`) and the `harmony_<id>.conf` files (devices and commands).
2. **Your own settings:** key assignment per activity, inputs and power-on, edited in Settings > Activities on the page of the activity. They are stored permanently and always win.
3. **Registered sources** (optional, original Logitech hubs only), registered through `harmony_deck.sources`. The separate add-on **Harmony Deck Extras** 0.3 ([pcipci/harmony-deck-extras](https://github.com/pcipci/harmony-deck-extras), domain `harmony_deck_extras`, installed through HACS as a custom repository, needs Harmony Deck 0.40) reads the hub configuration of original Logitech hubs. It hands tokens it kept earlier over to Harmony Deck at its first start.
4. **Built-in NG layer:** Harmony NG hubs (community firmware [iranl/harmony-ng](https://github.com/iranl/harmony-ng), compatibility mode with the core Harmony integration) are read by Harmony Deck itself, **no add-on needed**: the inputs come from the start sequence of each activity, and the key roles are picked per activity. Harmony Deck finds the hub from the addresses of your `harmony` and `harmony_ng` entries and its `/health` page (port 8089); nothing scans your network. A token is only needed if the NG hub has a login (answer 200 without a token = none needed, 401 = needed). It is your own token, stored in Home Assistant, never shown again and never logged.

Order of the layers: your own settings > registered sources (Extras, original hubs only) > built-in NG layer > public data. A hub is never enriched twice.

| | Activities, devices, commands | Key roles | Inputs and power-on |
|---|---|---|---|
| **Original hub with Extras** | automatic | exact, per activity | automatic |
| **NG hub (compatibility mode)**, no add-on | automatic | picked per activity | automatic, from the start sequence of the activities |
| **Original hub without Extras** | automatic | guessed per hub, editable | set by hand in the editor |

Harmony NG without any Home Assistant integration (no `harmony` or `harmony_ng` entry) is not supported yet. Where the NG layer cannot read a hub (no token yet, wrong address, not reachable), that hub behaves like an original hub without Extras. The page **Settings > Advanced > Connection** shows type, data source and status (ok, token missing, token rejected, wrong address because the data does not match, same address as another hub, not reachable) and lets you set, change or delete the token, change the address and check again. Details: [manual](docs/MANUAL.md#15-connection-harmony-ng-hubs).

Without an add-on and without NG data, activities, devices, every command, favourites, actions and the lock all work. Key roles are guessed per hub from the key lists of the devices (volume: amplifier or soundbar before the TV; navigation: player, streamer or console before the TV; channel: a box with channel keys; playback: a player) and shown in the editor, where you can change them. Inputs and power-on per activity must then be set by hand there; they are stored permanently.

The infrared state of devices cannot be read (one-way infrared). The running activity is read from the hub and stays correct even when the physical remote is used.

## Requirements and compatibility

- Home Assistant **2025.1** or newer with the core **Logitech Harmony Hub** integration set up.
- Optional for Fire TV: the core **Android TV** integration (ADB), with ADB debugging switched on at the Fire TV.

**Tested so far:** a household with two Harmony Hubs and a **Fire TV Cube (3rd generation)**. Other Fire TV models (sticks, TVs with Fire OS) should work for apps and keys, but details such as the infrared volume or package names may differ. Without a Fire TV everything Harmony related works and the Fire TV parts simply stay off. Reports from other setups are very welcome (Issues).

## Installation

### Marketplace / HACS

Since Home Assistant 2026.11 HACS is built in as the **Marketplace** (Settings → Marketplace); older versions use the HACS add-on. Until Harmony Deck is in the default list, add it as a custom repository:

1. Marketplace (or HACS) → ⋮ → **Custom repositories** → add `https://github.com/pcipci/harmony-deck`, type **Integration**.
2. Install **Harmony Deck** and restart Home Assistant if asked.
3. Settings → Devices & services → **Add integration** → **Harmony Deck**.

### Manual

1. Copy `custom_components/harmony_deck/` to `/config/custom_components/`.
2. Restart Home Assistant and add the integration as above.

The cards are served by the integration. You do not need to copy files to `www` or add a dashboard resource.

## Quick start

1. Add a card to a dashboard:
   ```yaml
   type: custom:harmony-deck-card
   ```
   All hubs appear as tabs. Tap an activity to start it.
2. Tap **ⓘ** in the card and then **Settings**, **Favorites** or **Actions**. Settings has a search on top, then the open room (one page per activity and per device), then the card (Appearance, Behaviour, Keys and actions, Profiles). At the bottom, **Keep** saves and **Discard** drops the changes since opening.
3. Fire TV (optional): Settings → **Devices** → the Fire TV → choose the `media_player` of the Android TV integration under **Network device**, then **Connection and test** → **Test connection**.
4. Lock (optional): add the security card on a page only adults use:
   ```yaml
   type: custom:harmony-deck-security
   ```
   Choose the mode, tick the allowed activities and apps, optionally add a schedule.

The full guide is the [manual](docs/MANUAL.md) (German: [Handbuch](docs/HANDBUCH.md)).

<p align="center">
  <img src="docs/images/settings.png" width="32%" alt="Settings with search">
  <img src="docs/images/settings-activity.png" width="32%" alt="Page of an activity">
  <img src="docs/images/firetv-settings.png" width="32%" alt="Page of the Fire TV">
</p>

<p align="center">
  <img src="docs/images/settings-wide.png" width="70%" alt="Wide card: list and page side by side">
</p>

**Screen should not rotate?** A web page cannot lock the rotation on an iPhone, so this is set on the device: [how to do it](docs/MANUAL.md#keep-the-screen-from-rotating).

<p align="center">
  <img src="docs/images/firetv.png" width="32%" alt="Fire TV">
  <img src="docs/images/skins.png" width="32%" alt="Looks">
</p>

Eight of the 15 skins go further than colours: **Terminal** (green phosphor screen, scanlines, snow, a rolling bar and now and then a flicker; activities as list lines, the running one inverted) and **Tube radio** (wood and brass, every tile a pilot lamp (lit = running or selected), an amber magic eye that follows the volume, sunken brass buttons with a lamp behind, keys with a state as lit dark glass, faint lamp flicker, a dial with the room and the running activity, a rocker plate for Activities/Devices). Effects only lie over the card, animations stop with "reduce motion". **Thermal** (heat vision: active things are soft heat spots, unavailable ones cold blue, locked ones violet), **Nixie** (number tubes, brass toggle switches) and **Nostromo** (amber ship computer) follow, then **Glass**, **Clay** and **Pebble** below. The other seven skins (Homebase, Dark, Light, Paper, Nord, Catppuccin, Synthwave) are colour schemes. Each room can have its own skin.

<p align="center">
  <img src="docs/images/skin-terminal.png" width="32%" alt="Skin Terminal">
  <img src="docs/images/skin-radio.png" width="32%" alt="Skin Tube radio">
</p>

<p align="center">
  <img src="docs/images/skin-thermal.png" width="32%" alt="Skin Thermal">
  <img src="docs/images/skin-nixie.png" width="32%" alt="Skin Nixie">
  <img src="docs/images/skin-nostromo.png" width="32%" alt="Skin Nostromo">
</p>

**Glass** (dark acrylic plates with square corners that light from behind in the colour of their function; a lamp behind each plate lights it from an uneven spot, black background by default with a *Background* setting for texture, aluminium or circuit board; the setting *Light style* chooses *Plate lights*, *Text lights* or *Mix*; *Colour* picks violet, turquoise, pink or amber for activities, *Light of pressed keys* light blue, blue-white or warm white) and **Clay** (puffy bubbles that squash when pressed and spring back, dents for unavailable things, a coral bubble for the running activity, a switch with a travelling bubble):

<p align="center">
  <img src="docs/images/skin-glass.png" width="32%" alt="Skin Glass">
  <img src="docs/images/skin-clay.png" width="32%" alt="Skin Clay">
  <img src="docs/images/skin-pebble.png" width="32%" alt="Skin Pebble">
</p>

**Pebble** (grey river stones with irregular shapes on a Caribbean ground: pressing sinks the stone, the running activity wears clear droplets, unavailable things are sand-coloured imprints, volume is water in a sand groove with a pebble as the feeler, symbols are painted in function colours; the setting *Painted* paints names and headings in one colour, as a rainbow or with large painted pictures, the setting *Paint flaws* sets how much grey stone shows through the paint, the setting *Background* chooses Caribbean, aquamarine, lagoon or dark teal).

All own skins share one selection logic: in the profile window only one profile can be chosen and its whole row lights in the skin's selection style.

To find out why a hub drops off the network there is an optional **request log** (Settings > Info and diagnostics, off by default): every command sent to a hub or linked network device and every state change of those devices goes with the time into the normal Home Assistant log.

## Actions and network control

**Actions** are your own buttons: one step ("toggle the candles") or a sequence of Harmony keys, pauses, Home Assistant actions, "wait until" and "if". They run in the integration, so they finish when the page is closed. Every action is also a **button entity** on the hub's device (press = start; refused while another action runs), and the sensor **Actions** lists them.

**Network control** links a Harmony device to its Home Assistant media player. The keys keep going over infrared; the player adds what infrared cannot: is it really on, which input, the exact volume. When an activity left a device in the wrong state, a box under the status offers the fix. Each linked device gets its own device in Home Assistant ("LG TV (Network)") with platform, capabilities and state; a linked Fire TV is the same device and carries its "ADB reachable" sensor. Each device has its page in the settings: what the player can do as rows with buttons (on/off, volume, mute, sources), or for the Fire TV its apps, text input and keys.

<p align="center">
  <img src="docs/images/network.png" width="24%" alt="Devices and what they are linked to">
  <img src="docs/images/mismatch.png" width="24%" alt="Target against actual state">
  <img src="docs/images/netstep.png" width="24%" alt="Network command step">
  <img src="docs/images/devicepage.png" width="24%" alt="Device page">
</p>

Suggestions are deliberately careful: a player is only suggested when kind, model or a name word fit, never for the maker or the room alone, and pure playback targets (AirPlay, DLNA, music servers) are not offered. Suggestions can be switched off for all devices or per device.

## Off timer

Tap the off key and choose 15 to 120 minutes. The key then shows the time that is left; another tap adds 30 minutes or stops the timer, holding the key still switches off at once. The timer runs in the integration, so it also ends the evening when no dashboard is open and after a restart. For automations there are the services `harmony_deck.start_off_timer` and `harmony_deck.cancel_off_timer`.

<p align="center">
  <img src="docs/images/timer.png" width="70%" alt="Off timer: choose the time, then the time left on the off key">
</p>

## The lock

Per hub the integration creates **Lock** (switch), **Lock mode** (off, always, schedule), **Release duration**, **Release** (button), **Lock active** (binary sensor, allowed activities as attribute), **Released until**, **Switches off at** (off timer), **Last intervention**, **Interventions today** and an **Intervention** event (fires with the name of what was switched off, for notifications). You can use them in automations.

The security card shows one room at a time (tabs on wide cards, a room menu on narrow ones), says until when the state holds, and releases the lock for 30, 60 or 120 minutes; a release can be extended or ended early.

While the lock is active:

- An activity that is not allowed shows a lock in the card and is switched off after 3 seconds if it is started some other way.
- A Fire TV app that is not allowed gets a standby command over ADB. Devices you chose (for example the TV) are switched off with it.
- The Fire TV home screen is allowed by default. Without it no other app can be allowed.

In the mode *schedule* the time windows are lock times (a window may run over midnight). Only administrators can change the lock in the cards. Its entities (switch, mode, release) are open to every user of Home Assistant, like any other entity; keep them off the dashboards of children. While the lock is on, stored actions are refused.

The lock is a household aid, not a security product: an administrator (and, through its entities, any user) can switch it off, and devices still react to their own remotes for the few seconds until the integration steps in.

## Card options (YAML)

Everything can also be set in the visual editors. YAML options win over the settings stored in Home Assistant.

<details><summary>Main card</summary>

| Option | Meaning |
|---|---|
| `entity` | one hub (`remote.…`), empty = all hubs as tabs |
| `skin` | `homebase`, `dark`, `light`, `pebble`, `paper`, `clay`, `glass`, `nord`, `catppuccin`, `synthwave`, `terminal`, `radio`, `thermal`, `nixie`, `nostromo` |
| `language` | `de`, `en`, `ru` (default: language of Home Assistant) |
| `columns` | tiles per row (default 3) |
| `tile_style` | `icon_text`, `icon`, `text` |
| `compact`, `compact_dpad` | compact variant |
| `hide` | activities to hide |
| `colored_icons`, `vibrate`, `help_names` | look and feel |
| `hold_switch` | switching from a running activity needs a long press |
| `security_path` | dashboard path; a tap on the lock symbol opens it |
| `keyboard_control`, `physical_keyboard`, `keyboard_layout`, `keyboard_os`, `hold_secs` | keyboard |
| `direct` | Fire TV: `{remote.xyz: {entity, device}}` |
| `links` | `{remote.xyz: [{activity, entity, lockActivities, lockKeys}]}` |
| `key_icons` | `{"Command": "mdi:…", "Device/Command": "mdi:…"}` |
| `profile` | fix a profile for this card |
| `skin_vars`, `title` | advanced |
</details>

<details><summary>Security card</summary>

| Option | Meaning |
|---|---|
| `entity` | one hub, empty = all hubs |
| `title`, `skin`, `skin_vars`, `language` | as in the main card |
| `log_rows` | rows of the intervention list before "show all" (default 12) |
</details>

## Privacy

Everything runs locally in Home Assistant. Harmony Deck talks to the hubs through the Harmony integration and, for Harmony NG hubs, to the hub's own local interface (port 8089); it talks to the Fire TV only through the Android TV integration. It sends nothing to the internet.

## Languages

The texts are JSON files in `custom_components/harmony_deck/frontend/translations/`. Missing keys fall back to English. To add a language, copy `en.json`, translate the values and open a pull request (details in the README of that folder).

## Development

- Integration: `custom_components/harmony_deck/` (Python).
- Cards: sources in `card/src`, bundled with esbuild into `custom_components/harmony_deck/frontend/harmony-deck-card.js` (see [card/README.md](card/README.md)).
- Tests: `pip install -r requirements_test.txt`, then `python -m pytest tests` (they run inside a real Home Assistant core); cards: `cd card && npm ci && npm run check`.

Changes: [CHANGELOG.md](CHANGELOG.md).

## License

MIT, see [LICENSE](LICENSE).

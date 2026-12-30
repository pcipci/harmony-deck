# Harmony Deck

[Deutsch](README.de.md) · [Русский](README.ru.md)

A remote for Logitech Harmony hubs in Home Assistant, with Fire TV control and a parental lock. An integration plus two dashboard cards, set up in the card itself, without YAML.

<p align="center">
  <img src="docs/images/hero.webp" width="80%" alt="Harmony Deck in three looks: Tube radio, Glass and Pebble">
</p>

<p align="center">
  <a href="https://my.home-assistant.io/redirect/hacs_repository/?owner=pcipci&repository=harmony-deck&category=integration"><img src="https://my.home-assistant.io/badges/hacs_repository.svg" alt="Open Harmony Deck in HACS"></a>
</p>

<p align="center">
  Search for <b>Harmony Deck</b> in HACS, install, add the card. &nbsp;·&nbsp; <a href="#installation">Installation</a> &nbsp;·&nbsp; <a href="docs/MANUAL.md">Manual</a><br>
  For original Logitech hubs. Hubs with <b>Harmony NG</b> work through its compatibility mode: <a href="#harmony-ng">what works</a>
</p>

## What it does

<table>
<tr>
<td width="50%" valign="top">
<img src="docs/images/tile-setup.webp" width="100%" alt="Settings of an activity: which device gets which keys">
<h3>Reads the hub</h3>
<p>Activities, devices and every command are read from your hub. The card suggests which device gets volume, navigation and playback, and you can change it with a tap.</p>
</td>
<td width="50%" valign="top">
<img src="docs/images/tile-firetv.webp" width="100%" alt="Fire TV apps and playback inside the remote">
<h3>Harmony and Fire TV together</h3>
<p>Apps, text input, playback and keys the hub does not know are shown in the running activity.</p>
</td>
</tr>
<tr>
<td width="50%" valign="top">
<img src="docs/images/tile-lock.webp" width="100%" alt="Security card with lock, schedule and release">
<h3>Parental lock</h3>
<p>Allowed activities and apps, a schedule and a timed release. The lock runs in the integration, so it also works when no dashboard is open.</p>
</td>
<td width="50%" valign="top">
<img src="docs/images/tile-check.webp" width="100%" alt="Hint: the TV is on the wrong input, with a key to fix it">
<h3>Checks power and input</h3>
<p>If a device is off or on the wrong input, the card shows it and offers the fix. This needs a media player of that device in Home Assistant.</p>
</td>
</tr>
<tr>
<td width="50%" valign="top">
<img src="docs/images/tile-timer.webp" width="100%" alt="Off key with the time that is left">
<h3>Off timer</h3>
<p>A tap on the off key sets 15 to 120 minutes, and the key shows the time that is left. Holding it switches off at once.</p>
</td>
<td width="50%" valign="top">
<img src="docs/images/tile-actions.webp" width="100%" alt="Editor for an action with three steps">
<h3>Actions and sequences</h3>
<p>Harmony keys, pauses, conditions and Home Assistant actions as one button, put together in the card.</p>
</td>
</tr>
</table>

## Looks

<p align="center">
  <img src="docs/images/looks.webp" width="100%" alt="All 15 looks: Glass, Tube radio, Pebble, Nixie, Terminal, Thermal, Nostromo, Clay, Dark, Homebase, Light, Nord, Catppuccin, Synthwave, Paper">
</p>

There are 15 looks, for the whole card or per room.

<details><summary>More about the special looks</summary>

Eight of the 15 skins go further than colours: **Terminal** (green phosphor screen, scanlines, snow, a rolling bar and now and then a flicker; activities as list lines, the running one inverted) and **Tube radio** (wood and brass, every tile a pilot lamp (lit = running or selected), an amber magic eye that follows the volume, sunken brass buttons with a lamp behind, keys with a state as lit dark glass, faint lamp flicker, a dial with the room and the running activity, a rocker plate for Activities/Devices). Effects only lie over the card, animations stop with "reduce motion". **Thermal** (heat vision: active things are soft heat spots, unavailable ones cold blue, locked ones violet), **Nixie** (number tubes, brass toggle switches) and **Nostromo** (amber ship computer) follow, then **Glass**, **Clay** and **Pebble** below. The other seven skins (Homebase, Dark, Light, Paper, Nord, Catppuccin, Synthwave) are colour schemes. Each room can have its own skin.

**Glass** (dark acrylic plates with square corners that light from behind in the colour of their function; a lamp behind each plate lights it from an uneven spot, black background by default with a *Background* setting for texture, aluminium or circuit board; the setting *Light style* chooses *Plate lights*, *Text lights* or *Mix*; *Colour* picks violet, turquoise, pink or amber for activities, *Light of pressed keys* light blue, blue-white or warm white) and **Clay** (puffy bubbles that squash when pressed and spring back, dents for unavailable things, a coral bubble for the running activity, a switch with a travelling bubble).

**Pebble** (grey river stones with irregular shapes on a Caribbean ground: pressing sinks the stone, the running activity wears clear droplets, unavailable things are sand-coloured imprints, volume is water in a sand groove with a pebble as the feeler, symbols are painted in function colours; the setting *Painted* paints names and headings in one colour, as a rainbow or with large painted pictures, the setting *Paint flaws* sets how much grey stone shows through the paint, the setting *Background* chooses Caribbean, aquamarine, lagoon or dark teal).

All own skins share one selection logic: in the profile window only one profile can be chosen and its whole row lights in the skin's selection style.
</details>

## Harmony NG

Your hub runs the community firmware [Harmony NG](https://github.com/iranl/harmony-ng)? Harmony Deck supports it **indirectly, not fully**: the hub has to run in its **compatibility mode** and be set up in Home Assistant with the normal **Logitech Harmony Hub** integration.

- **Works:** everything Harmony Deck does with an original hub. In addition it reads the inputs and the key assignment of each activity from the NG hub, without an add-on.
- **Does not work yet:** an NG hub without the Logitech Harmony Hub integration. Functions that only Harmony NG has are not available in the card.

If the hub has a login, enter your access token under Settings → Advanced → Connection. Details: [manual](docs/MANUAL.md#15-connection-harmony-ng-hubs).

## Compared with other cards

| | Harmony Deck | harmony-card | Universal Remote Card | HA‑Firemote |
|---|---|---|---|---|
| Made for | Harmony hubs and Fire TV | Harmony hubs | many TV platforms | Fire TV |
| Reads Harmony activities and commands by itself | ✅ | typed in by hand | – | – |
| Set up without YAML | ✅ | – | ✅ | partly |
| Lock with schedule, enforced in the background | ✅ | – | – | – |
| Checks device and input, offers the fix | ✅ | – | – | – |
| Off timer | ✅ | – | – | – |
| Sequences with pauses and conditions | ✅ | – | – | – |

"–" means: not described in the public README of that project (checked December 2026). No Harmony hub? Then [Universal Remote Card](https://github.com/Nerwyn/universal-remote-card) supports many more platforms, and [HA‑Firemote](https://github.com/PRProd/HA-Firemote) has more Fire TV looks.

## Installation

**You need** Home Assistant 2025.1 or newer with the **Logitech Harmony Hub** integration. For the Fire TV also the **Android TV** integration (ADB).

1. Open the **Marketplace** (Home Assistant 2026.11 and newer) or **HACS**, search for **Harmony Deck** and install it.
2. Restart Home Assistant.
3. Settings → Devices & services → **Add integration** → **Harmony Deck**. There is nothing to configure.

The cards come with the integration. You do not need to add a dashboard resource.

<details><summary>Install by hand</summary>

1. Copy `custom_components/harmony_deck/` to `/config/custom_components/`.
2. Restart Home Assistant and add the integration as above.
</details>

## Quick start

1. Add a card to a dashboard:
   ```yaml
   type: custom:harmony-deck-card
   ```
   All hubs appear as tabs. Tap an activity to start it.
2. Tap the **gear** in the card and then **Settings**, **Favorites** or **Actions**. Settings has a search on top, then the open room (one page per activity and per device), then the card (Appearance, Behaviour, Keys and actions, Profiles). At the bottom, **Keep** saves and **Discard** drops the changes since opening.
3. Fire TV (optional): Settings → **Devices** → the Fire TV → choose the `media_player` of the Android TV integration under **Network device**, then **Connection and test** → **Test connection**.
4. Lock (optional): add the security card on a page only adults use:
   ```yaml
   type: custom:harmony-deck-security
   ```
   Choose the mode, tick the allowed activities and apps, optionally add a schedule.

<p align="center">
  <img src="docs/images/settings.png" width="32%" alt="Settings with search">
  <img src="docs/images/settings-activity.png" width="32%" alt="Page of an activity">
  <img src="docs/images/firetv-settings.png" width="32%" alt="Page of the Fire TV">
</p>

Everything else is in the [manual](docs/MANUAL.md) (German: [Handbuch](docs/HANDBUCH.md)).

## All features

<details><summary>Show the full list</summary>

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
</details>

## Good to know

**Tested so far:** a household with two Harmony hubs and a **Fire TV Cube (3rd generation)**. Other Fire TV models should work for apps and keys, but details such as the infrared volume or package names may differ. Without a Fire TV everything for Harmony works and the Fire TV parts stay off. Reports from other setups are very welcome (Issues).

**Screen should not rotate?** A web page cannot lock the rotation on an iPhone, so this is set on the device: [how to do it](docs/MANUAL.md#keep-the-screen-from-rotating).

**Hub drops off the network?** To find out why a hub drops off the network there is an optional **request log** (Settings > Info and diagnostics, off by default): every command sent to a hub or linked network device and every state change of those devices goes with the time into the normal Home Assistant log.

## What is automatic and what is not

Harmony Deck uses four kinds of data:

1. **Public data:** the attributes of the hub's remote entity (`activity_list`, `current_activity`) and the `harmony_<id>.conf` files (devices and commands).
2. **Your own settings:** key assignment per activity, inputs and power-on, edited in Settings > Activities on the page of the activity. They are stored permanently and always win.
3. **Registered sources** (optional, original Logitech hubs only), registered through `harmony_deck.sources`. The separate add-on **Harmony Deck Extras** 0.3 ([pcipci/harmony-deck-extras](https://github.com/pcipci/harmony-deck-extras), domain `harmony_deck_extras`, installed through HACS as a custom repository, needs Harmony Deck 0.40) reads the hub configuration of original Logitech hubs.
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

## Actions and network control

**Actions** are your own buttons: one step ("toggle the candles") or a sequence of Harmony keys, pauses, Home Assistant actions, "wait until" and "if". They run in the integration, so they finish when the page is closed. Every action is also a **button entity** on the hub's device (press = start; refused while another action runs), and the sensor **Actions** lists them.

**Network control** links a Harmony device to its Home Assistant media player. The keys keep going over infrared; the player adds what infrared cannot: is it really on, which input, the exact volume. When an activity left a device in the wrong state, a box under the status offers the fix. Each linked device gets its own device in Home Assistant ("LG TV (Network)") with platform, capabilities and state; a linked Fire TV is the same device and carries its "ADB reachable" sensor. Each device has its page in the settings: what the player can do as rows with buttons (on/off, volume, mute, sources), or for the Fire TV its apps, text input and keys.

<p align="center">
  <img src="docs/images/network.png" width="32%" alt="Devices and what they are linked to">
  <img src="docs/images/devicepage.png" width="32%" alt="Page of a device">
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
- Cards: sources in `card/src`, bundled with esbuild into `custom_components/harmony_deck/frontend/harmony-deck-card.js`.
- Tests: `pip install -r requirements_test.txt`, then `python -m pytest tests` (they run inside a real Home Assistant core); cards: `cd card && npm ci && npm run check`.

Changes: [CHANGELOG.md](CHANGELOG.md).

## License

MIT, see [LICENSE](LICENSE).

> Not affiliated with or endorsed by Logitech or Amazon. "Harmony" and "Fire TV" are trademarks of their owners.

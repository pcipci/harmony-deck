# Harmony Deck – Manual

[Deutsch](HANDBUCH.md)

This manual explains Harmony Deck by task. The version history is in the [CHANGELOG](../CHANGELOG.md).

## 1. Installation

1. HACS → ⋮ → **Custom repositories** → `https://github.com/pcipci/harmony-deck`, type **Integration**. Or copy `custom_components/harmony_deck/` to `/config/custom_components/`.
2. Restart Home Assistant.
3. Settings → Devices & services → **Add integration** → **Harmony Deck**. There is nothing to configure.

You need the **Logitech Harmony Hub** integration. For the Fire TV also the **Android TV** integration (ADB) and "ADB debugging" on the Fire TV (Settings › My Fire TV › Developer options).

After an update: restart Home Assistant and reload the page (Ctrl+F5; in the app pull down the page).

## 2. First steps

Add the card to a dashboard:

```yaml
type: custom:harmony-deck-card
```

Every hub becomes a tab (room). At the top you see what is running, below the activities as tiles, below them the remote of the running activity.

The **gear** (top right, next to the room tabs) opens a small window with the three ways to edit and **Info**. Since 0.16 it also carries the hints: when something needs attention (hub not reachable, a linked player runs another activity than Harmony, a target/actual difference) the gear takes the colour of the most serious hint (red = error, orange = difference, blue = notice), pulses until you have looked and shows the count; the window then lists the hints with their action (e.g. "Match Harmony") above the entries. It lies over the card, so nothing moves. **One window (0.16.2):** gear, help and profile open in the same frame and only one at a time; the same symbol closes it, another symbol switches. **Info** (since 0.16.1 its own area, no longer a Settings tab) shows technical data of each hub (IP, firmware, MAC, …), the network devices linked to Harmony devices (platform, address for administrators, state, capabilities), the key assignment of the running activity (direct or over Harmony), the status symbols and the raw data. Commands go straight to a reachable linked player where it can do them (Off, Mute, Play, Pause, Stop); On always goes over Harmony.
- **Settings** (reordered in 0.44, never more than two levels deep): the **search** is on top. Type a word such as "volume", "HDMI", "token" or the name of a device; a hit jumps straight to the setting and frames it. Below comes the **room** you have open (tap its name to change the room) with four entries:
  - **Activities**: one page per activity with icon, *Show as a tile*, *Media player*, *Keys go to* (which device gets volume, navigation, channel and playback), *Inputs and power on* and *Link and lock*.
  - **Devices**: one page per device with icon and *Network device*; for the Fire TV the apps come first, then *Connection and test* and *Advanced*.
  - **Name and display**: name of the room, visible or not, what is switched off along with it.
  - **Advanced**: *Connection* (token and address for Harmony NG), *Sources and loaded data*, suggestions for network devices.

  The group **Card** applies to all rooms: **Appearance** (look; the group "Space": size, smallest size, compact bar, swipe rows), **Behaviour** (groups "On opening" and "Help"), **Keys and actions** (favourites, hide keys, customise keys, actions), **Profiles**, **Security** (administrators only; leads to the security card) and **Info and diagnostics**. Each option is one row: tap anywhere on the row to switch it. From a card width of 760 pixels the list stands on the left and the page beside it.
- **Favorites**: mark keys with a star, per device or per activity. The third button, **Hide keys**, hides keys you never use (see section 6).
- **Actions**: own buttons and sequences of Harmony keys, pauses and Home Assistant entities, in an edit mode of their own.

At the bottom of the list, **Keep** saves and **Discard** drops every change since you opened Settings (it only appears when something changed and asks once). **Back** leaves a page one level up without discarding anything, **close** (the cross) asks when something changed: keep, discard or continue editing; without a change it closes at once. Profiles and the connection (token) apply at once and are not taken back. Settings are stored in Home Assistant and apply on all devices. Windows (gear menu, help, profiles, room menu) close with a tap outside or Esc.


<p align="center">
  <img src="images/settings.png" width="200" alt="Settings: search, room and card">
  <img src="images/settings-search.png" width="200" alt="Search for "hdmi"">
  <img src="images/settings-activity.png" width="200" alt="Page of an activity">
</p>
<p align="center">
  <img src="images/settings-wide.png" width="480" alt="Wide card: list on the left, page on the right">
</p>

**Key assignment (0.32, Settings > Activities > activity > Keys go to):** per activity you choose which device receives the volume, navigation, channel and playback keys, or "no device". Without a choice a role is guessed per hub from the key lists of the devices (volume: amplifier or soundbar before the TV; navigation: player, streamer or console before the TV; channel: a box with channel keys; playback: a player); "automatic" is shown with the value in brackets and a revert arrow. Inputs and power-on per activity are set by hand in "Inputs and power on" and stored permanently. **Harmony NG hubs** (community firmware iranl/harmony-ng, compatibility mode with the core Harmony integration) are read by Harmony Deck itself, without an add-on: the inputs come from the start sequence of each activity and the key roles are picked per activity (see section 15). The optional add-on *Harmony Deck Extras* 0.3 (separate repository `pcipci/harmony-deck-extras`, domain `harmony_deck_extras`, installed through HACS as a custom repository, needs Deck 0.40) is only for original Logitech hubs: it reads the hub configuration (exact routing, inputs, power-on) and hands tokens it kept earlier over to Deck at its first start. Order of the layers: your own settings > registered sources (Extras, original hubs only) > built-in NG layer > public data. Without either, activities, devices, commands, favourites, actions and the lock work in full. The infrared state of devices cannot be read; the running activity is read from the hub and is correct even when the physical remote is used.

## 3. Activities and remote

- Tapping a tile starts the activity. The running one is highlighted.
- **Switch off:** **hold** the power tile (or the power button of the collapsed header) until the ring is full, so it does not happen by accident.
- **Off timer (0.43):** only **tap** the power key: a window offers 15, 30, 45, 60, 90 and 120 minutes (its keys react after half a second, a tap outside closes it). The key then shows the time that is left; another tap offers **+30 min** and stops the timer. In the folded head the key shows an hourglass. Two minutes before the end a note offers **+30 min**. The timer runs in the integration, so it goes on without an open dashboard and after a restart. It switches off the running activity and a Fire TV linked to the room. Switching off earlier ends the timer too. For automations there are the services `harmony_deck.start_off_timer` (`hub`, `minutes`, `extend`) and `harmony_deck.cancel_off_timer` (`hub`).

  <img src="images/timer.png" width="480" alt="Off timer: choose the time, then the time left on the off key">

- **Hold to switch** (Settings › Behaviour): while an activity runs, another one starts only after a long press.
- The remote sends volume, D‑pad, channel and transport to the device the hub uses for this in the activity.
- **Rooms (0.16):** the tabs show the room (Home Assistant area) of the hub when it has one, else its name; a name set in Settings still wins.
- **Status line (0.15.5):** one chip per thing that runs: the Harmony activity, the Fire TV (app, pause, standby) and each linked network device with its source ("LG TV · HDMI 1"; tap it to open the device). When everything is off there are no chips. Lock, profile, help, info and the collapse arrow sit at the right of the row with the room tabs.
- **Collapse header** (on by default): when a remote is open, the chips shrink to one text line ("Bluray · Fire TV Netflix · LG TV HDMI 1", or "all off"). Tap it or the arrow to expand.

- **Media bar (0.25):** in *Settings › Activities › activity › Media player* choose one media player per activity (never automatic; players of the hub's room come first). The bar under the keys shows title and app, progress with *elapsed / total* (draggable if the player can seek), play / pause / stop and jumps of 10 and 30 seconds, and only what the player can do. A Fire TV jumps with fast-forward / rewind key presses and shows the bar only when it reports a title or position. *Show media bar* hides it per activity.
- **Fire TV keys in activities (0.25):** with a linked Fire TV a row under the cross offers Search and Settings (and Back / Home / Menu when the cross belongs to another device).

- **0.26:** with a Fire TV as media player the bar replaces the playback row (one row with jumps). Holding a key never keeps repeating after release.

## 4. Devices

The key with the device symbol in the head switches to the device view; there it becomes the key back to the activities. Tap a device to open its own remote with all its commands in groups (inputs, sound, menus, numbers …). Devices are never locked, not even by the lock.

If the device belongs to the running activity, its header says "Active in …". Tap it to go back to the remote of the activity.

## 5. Life ring (help)

When an activity does not start right (TV off, wrong input), open the **life ring** at the top. It lists the devices of the activity with their power and input keys. **Switch everything on** sends them one after another. Tap a device name to open the remote of that device. **Adjust list** hides devices you do not need here.

## 6. Favourites

**ⓘ › Favorites** → choose a device → tap keys (star). Favourites appear as their own block above the remote.

**Hide keys:** in the same editor choose **Hide keys**, then tap the keys of a device you never use (eye). They disappear in the device view and in the remotes of the activities, for the current profile. Tap again to bring them back. Above the keys of the device the **key groups** (cross, Back / Home / Menu, volume, channel, playback, colour keys) can be hidden as a whole (0.26). This is not the lock: hidden keys are only not shown.

**Customise (0.28):** the fourth button of the editor, **Customise**, works by selecting. Nothing is marked at first; tap a key of a device page (or of its favourites), an inserted element or a section title. A bar at the bottom then offers: ‹ › move one place left or right inside the section, **insert before / after** (Break, Blank line, Line, Title, Line + title; also before the first key), and **Edit**. Editing a key sets its own **name** and **symbol** (shown on the device page, in the favourites and in the favourites of the activities; the command it sends never changes) with a search for the symbol (e.g. *candle*), the original shown in brackets and a revert arrow per field; the tick applies, the cross cancels; editing an element changes its kind or text or deletes it; editing a section title renames it, hides it (empty name) or resets the whole section. *Reset device* above the keys takes every adaptation of the device back. Stored per device and profile; keys the device learns later come last; elements at the end of a section are not shown on the remote. Cross, volume, numbers, power, Fire TV keys and the keyboard keep their fixed layout.

## 7. Actions and sequences

**ⓘ › Actions** is an edit mode of its own (Done and Cancel like Settings). An **action** is a button that Harmony Deck starts itself. It has a name, a symbol and a list of **steps**. An action with several steps is a **sequence**.

Step types:
- **Harmony key:** choose a device (the devices of the activity first), then a key. The keys are in the usual groups, with a search field and a row "recently used". "Repeat" sends the key several times.
- **Pause:** a slider (fine steps up to 10 seconds, coarser up to 5 minutes) with the value shown large; −0.1 / +0.1 for fine tuning, tap the value to type an exact number.
- **Home Assistant:** a light, switch, script, scene, automation, button, media player, cover, climate, fan or number, with a search field, filter chips and recently used entities on top. With "Turn on" or "Only set values" a **Values** section appears with what the entity itself can do: brightness and light colour (white in Kelvin *or* a colour), volume, source and mute of a media player, position of a cover, temperature, fan speed, the value of a number. Every value has its own switch; only switched-on values are sent. The volume of media players is limited for actions (Settings › Behaviour, 80 % by default).
- **Wait until:** waits until a condition holds, at most the time you set (1 to 120 seconds). Then it goes on or stops with an error (your choice). It replaces guessed pauses: "wait until the TV is on, max. 20 s", then switch the input. Stop ends the wait at once.
- **If:** looks at a condition once. If it holds, the next step follows. If not, you choose: skip the next 1–10 steps, end the action, or stop with an error and a message of your own. Steps are never repeated or reordered, an action always moves forward.
- **Conditions** (for both) are the same everywhere: one Home Assistant entity, its state or one of its attributes, a comparison (is, is not, greater, less, at least, at most) and a value. Examples: "the TV *is* on", "the Harmony hub, attribute `current_activity`, *is* Fire TV", "the AVR, attribute `volume_level`, *greater than* 0.3". The value can be picked from the current one. Text is compared without regard to case; a missing entity or attribute counts as "nothing" (is: false, is not: true). Skipped steps show crossed out in the step list.
- **Volume (IR):** for devices Harmony controls by infrared. The device cannot tell its volume, so Harmony Deck first presses "down" until it is surely at 0, then "up" to the level; it never gets loud in between. Per device you set (once, for all actions) the highest volume, the units per press and the time between presses. The step shows how long it takes. A muted device may stay muted, depending on the device. Stopping works within a few seconds (the presses are sent in groups of ten).

In the editor, every step is one row: tap it to open it, the arrows at its right move it. At the bottom of an opened step are "Test this step" and "Delete step"; "Test the sequence" runs the whole draft. Every step can have an own label. **Favorites of the action** (keys of any devices) are picked at the end of the form. An action with one step, such as "toggle the candles", works like the buttons of 0.4.

**Where an action appears** (set per action):
- Under the remote in the block "Actions", in all activities or only in one ("Visible in").
- With "Show as a tile in the activity list" also as a tile next to the activities of the hub.

**While it runs:** the button shows "3/7" and a progress bar, the tile also the step ("3/7 · Pause 3 s"). A tap while something runs does not start anything and only explains. **Hold** the running button to stop it; the sequence ends between two steps, a key that was already sent cannot be taken back. Only one action runs per hub at a time. If a step fails, the button turns red and its tooltip says why.

**Step list:** the small arrow on a sequence (a failed one opens by itself) shows its steps below the buttons: done ✓, current ●, open ○, with **Stop** while it runs. When nothing runs, every step can be sent alone, the sequence continued from there, a failed step repeated or skipped. Below the list are the devices the keys belong to, with their power and input keys; the device name leads to its remote. The favorites of the action appear under it, grouped by device.

The integration carries out the steps, so a sequence also finishes when the page is closed. For automations there are the services `harmony_deck.run_action` (hub, action name or id) and `harmony_deck.stop_action`, and per hub the sensor **Sequence** (idle, running, done, stopped, error, with step and progress as attributes). Anyone who is logged in can start a stored action, except while the lock of the hub is on (then every start is refused, also by an automation); testing an unsaved draft is for administrators.

**Network control (0.7, renamed in 0.9):** under Settings › **Devices** › device › **Network device** you link a Harmony device to a Home Assistant media player (for example your TV). The keys keep going through the hub; the player adds the state, a real volume level and the source. Per device you see what the player can do and what it reports now. A suggestion appears when kind, model or a name word fit (the room and the maker only add points: a player named after the room, such as "Living room", is never suggested for a single device); the list shows the matching players first. The suggestion line has two small buttons: ✓ use it, ✕ do not suggest again for this device. Otherwise you pick the player yourself. Linked devices can be used in the step **Network command** (switch on/off, volume, mute, source). With "Set volume directly instead of via IR" the step "Volume (IR)" sets the level on the device and no longer counts keys. The volume limit applies to both.

**Target against actual state (0.8):** if a linked device does not do what the current activity needs (still on after "off", off although the activity switches it on, on another input), a box under the status says so with a button for the fix ("Switch on", "Switch off", "Switch to …"). It reports only after the state stayed the same for 4 seconds, and it switches only when you tap. On the page of the device (Settings › Devices), "Inputs of the activities" lets you say which source of the player belongs to which Harmony input; without a choice Harmony Deck guesses by name and stays silent when unsure. While the lock is on, the fix can only switch off.

**The device page (0.12):** Settings › **Devices** lists the devices of the room and says what each one is linked to. A tap opens the page of the device (the dot next to the media player: green = the player answers). For all players except the Fire TV it shows what the player can do, one row per capability with the buttons for it: state, on/off, volume (slider, held to the limit of Settings › Behaviour), mute and the sources as buttons (HDMI 1, HDMI 2 …). The buttons switch the real device (administrators only) and so double as a test. Below are "Inputs of the activities" and "Set volume directly instead of via IR". The player's integration is the heading above the capabilities. For LG Netcast the source list in Home Assistant is the channel list; Harmony Deck shows and compares only the entries that look like inputs (HDMI, AV, Component, SCART …) and ignores the channels.

**Device page, since 0.12.1:** state, volume, mute and source follow the player live. A player that is off reports no source list to Home Assistant; the buttons then show the last list seen, greyed, with the note "last seen". The sensor "Capabilities" of the device shows e.g. "6 of 10"; the attributes list every capability with yes/no.

**Where the Fire TV settings live (0.13):** on the page of the Fire TV (Settings › Devices › Fire TV). Existing settings were moved there once; the lock reads the allowed apps from the same place, per device.

**Volume slider (0.14):** if the volume device of the running activity is linked to a network device in Settings › Devices with "Set volume directly instead of via IR" on and the player can take a level, the remote shows a slider instead of volume up/down (mute stays). The level is held to the volume limit by the integration, for every user, also while the lock is on. LG Netcast sets the level on release only. Without direct control the keys stay as before.

**Skins Thermal, Nixie, Nostromo (0.17):** Thermal = heat vision (heat colours, short names in segment letters, running activity with three red dots as a triangle); Nixie = number tubes, brass toggle switches with an always visible lamp; Nostromo = amber ship computer (cursor, typing effect, ASCII hold bar). "Remote" and "Device" became **Dark** (saved values are mapped). Options a skin does not use are hidden. **Skin per room (0.18):** Settings › Look › "Skin for this room"; the card fades when the skin changes between rooms.

**0.19:** Nixie keys are graphite with a chrome edge; directly sent keys (Fire TV) glow dimly, pressed keys brightly; devices with a known power state get a toggle switch. Thermal has thicker segment letters and also draws Cyrillic. If a Harmony hub loses its connection, commands are retried quietly and one hint "Hub not reachable right now, still trying" is shown instead of an error.

**0.19.1:** Fewer "should be off but is on" hints: in the first minute after an activity change they are not shown (Harmony is still switching devices off), and a Fire TV or Android TV that only shows its home screen or screensaver (for example woken by HDMI-CEC) counts as off. On the page of a linked network device, "When it should be off" decides per device: *Report* (default), *Just a note* (a plain line in the gear window, no warning colour, no count, no fix button) or *Don't check*. "Should be on" and wrong inputs are reported as before.

**0.20.0:** Two looks were rebuilt. **Glass** = dark acrylic plates with square corners that light from behind in the colour of their function; the setting *Light style* chooses *Plate lights*, *Text lights* or *Mix* (default). **Clay (Knetmasse)** = puffy bubbles you press (they squash and spring back), dents for surfaces and unavailable things, a coral bubble for the running activity. Both show devices with a known power state with a switch in their own style, and the security card now uses the same skin choice as the main card (including the skin of the room shown). Nixie app keys of the Fire TV are graphite with a dim amber legend. Thermal keyboard keys with only an icon are visible again.

**Skins Terminal and Tube radio (0.15):** Settings › Appearance › Look. Terminal: green phosphor screen with interference, activities as list lines (the running one inverted), angular keys. Tube radio: wood and brass, the running activity as a glass lamp, a magic eye that follows the volume, toggle switches. The effects only lie over the card; with "reduce motion" in the system the animations stop. **0.15.2:** in Tube radio every tile is a pilot lamp (lit = running or selected), switches are real toggles, the Activities/Devices switch is a rocker plate; in Terminal "active" is a filled green block everywhere. **0.16.0:** Terminal: hold to switch off fills the tile from black to green and shrinks it to a line; devices in the running activity flicker faintly; lists in the screen's look. Tube radio: On/Off of a device is a sunken brass button with a lamp behind (state known from the linked player) or the two short keys I and O (state unknown), in one row with Toggle; keys with a state are dark glass behind a grille with orange lit letters; lamps flicker faintly; the magic eye is amber; the dial shows the room and the running activity (needle and name); lists, gear and window in the radio look. Terminal and Tube radio come right after Homebase in the Look list. **0.15.5:** Terminal is green throughout (On/Off keys, the off tile with "OFF", Fire TV app keys and badges without brand colours), the icons next to the room tabs have no frame, the vertical volume slider is an LED meter. Tube radio: the On/Off switch has a pilot lamp instead of text (green = on, red = off), the vertical volume is a rail with a scale, Mute is a round brass button inside the volume rocker (pressed in = muted, when the linked player reports it), keys with a state are pressed in while active and other keys go down on a tap. In all skins Mute sits inside the volume rocker and both rockers have the same height. **0.15.4:** hold effects follow the skin (Terminal: green blocks across the tile; Tube radio: the lamp heats up); linking the Fire TV keeps its settings; Settings open on the first tab. **0.15.3:** the capabilities of a network device are also available as one sensor each (yes/no, disabled by default, enable them on the device page). In a new Fire TV setup "ADB directly" is preselected. **Volume slider in the device view (0.15):** a device linked with "Set volume directly" shows the slider there as well, held to the volume limit, also while the lock is on.

**Capabilities and "Read again" (0.15.1):** the device page lists all capabilities ("7 of 10", remembered ones marked "last seen"). A player that is off reports little to Home Assistant; capabilities and inputs seen while it was on are remembered (also across restarts). **Read again** (administrators) forgets them and reads now: switch the device on first, open its page, press the button. The sensor "Capabilities" has one attribute per capability (yes/no) in its dialog.

**Detected platform and sensors (0.10):** the page of a device shows under the linked player what was detected ("Detected: LG Netcast") and what to know about it. In Home Assistant, the sensors **Network control** (all linked devices with platform, capabilities and state in the attributes) and **Differences** (one per hub, number of differences with the list in the attributes) show the same without the card; use them for automations and notifications.

**Volume and the soundbar (0.9):** the volume keys of the card always go where the hub sends them in the current activity (for example to the soundbar); linking the TV changes nothing there. A network command for the TV only affects the TV. If an activity sends the volume through another device, the step and the tab say so in a note under the volume setting.

**Suggestions (0.11):** a player is suggested only with real evidence: the same room as the hub, the same model, the same kind of device, or a shared name word that is not the maker. The maker alone is never enough, and a player that can neither switch nor pick a source is not suggested. Pure playback targets (AirPlay, DLNA renderers, music servers such as Music Assistant) are not in the list at all. "Show suggestions" at the top of the tab switches them off for all hubs; "Don't suggest again" next to a suggestion switches them off for that device ("Suggest again" undoes it).

**In Home Assistant (0.11):** every linked device gets its own device "Name (Network)", next to the "(ADB)" devices of the Fire TVs, with the diagnostic sensors **Platform** (for example `lg_netcast`, peculiarities as attribute), **Capabilities** (in words, codes as attribute) and **State** (on/off; volume, mute and source as attributes). It appears when you link the device and is removed when you unlink it. Every stored action is a **button** on the hub's device: pressing it starts the action like a tap on the card; while another action runs on the hub the press is refused with a message. The buttons follow the actions (a new action adds one, a deleted one removes it, renaming keeps the entity).

Actions of 0.4 are converted to a single step by themselves. Actions are the same for all profiles.

## 8. Fire TV

Since 0.12 the Fire TV is a device like any other: open Settings › **Devices** › the Harmony device it belongs to and choose its `media_player` (Android TV integration) under **Network device**. The settings of the Fire TV appear below; **Back** returns to the list. A Fire TV set up before 0.12 is linked automatically, once, and keeps all its settings.

The quickest way to this page is the **gear** of the card while the Fire TV (or its activity) is open: its first entry is "Set up <device>" (0.43).

On the page:
1. The entity and the Harmony device (as before).
2. **Test connection**. If the Fire TV is not reachable, a hint below says what to check.
3. **Read installed apps** fetches the apps from the device. Choose which apps appear as buttons, assign the colour keys, add own apps by package name. Tap and hold (or hover over) an app name to see its package. **Adjust an existing app** gives an app of the list another package; it is quicker with the running app: when the card shows "Unknown app", the key next to it opens the choice. A wrong package assignment is removed with the small chain button next to the app.
4. Optional: **Model** (for example Cube), **Volume without an activity via** the IR sender (Cube only), **Also show in activities** and **Lock activity when not reachable** (both switches).

The Fire TV has its own status line with play/pause and standby, even when Harmony knows nothing about it.

In Home Assistant a linked Fire TV is **one** device, "Name (Network)": its "ADB reachable" sensor sits there together with Platform, Capabilities and State (before 0.12 there were two devices, "(ADB)" and "(Network)").

Tested with a Fire TV Cube (3rd generation). Other models may differ.

## 9. Links

Settings › **Activities** › activity › **Link and lock**: connect an activity with another entity (for example the Fire TV with the Fire TV activity). The card then shows a hint when both disagree ("Fire TV is running, Harmony is on Blu‑ray") with a button to match them. While the activity runs, other activities or key groups can be locked.

## 10. Look and profiles

- Settings › **Appearance**: skin (15), skin per room, tile style, layout, running-activity style, key shape, labels, glow, coloured icons. The group **Space** at the top (size, smallest size, compact bar, swipe rows) belongs to the **profile** since 0.40: create one profile per device if phone and tablet should look different. Values this browser stored before are copied once into the active profile at the first start. In the compact bar one fold opens and closes status line and tile list together.
- Settings › **Behaviour**: vibration, hold to switch, keyboard control; group "On opening" (jump to the running activity, remember the view, collapse the header), group "Help" (device names, devices switched on by hand).
- **Symbols** for devices and activities in the tabs "Devices" and "Activities".
- **Profiles** (profile button in the status line): different settings for different people or tablets. Profiles can be assigned to users or fixed with the card option `profile`.

### Keep the screen from rotating

A web page is not allowed to lock the rotation on an iPhone, and the card is a web page. So there is no switch for it in the card; it is done on the device:

- **Android:** in the Home Assistant app under Settings › Companion app set the **screen orientation** to portrait. It only affects this app.
- **iPhone / iPad:** in the **Shortcuts** app create two automations for the Home Assistant app: "Is Opened" turns the **orientation lock** on, "Is Closed" turns it off, both with "Run Immediately". The names can differ between iOS versions. If you always want portrait, switch the lock on in Control Centre.

## 11. Lock (security card)

```yaml
type: custom:harmony-deck-security
```

Best on a dashboard page only adults see. In the card only administrators can change it; the lock entities (switch, mode, release) can be used by every user of Home Assistant, like any entity.

The card shows one room at a time (0.43): tabs on wide cards, the room menu in the head on narrow ones. A lock symbol marks rooms where the lock works right now. Below is the state with its end ("Locked until 07:00"). The small (i) opens explanations.

1. **Mode:** Off, Always or Schedule. In a schedule the windows are **lock times** (for example every day 20:00 to 07:00). A window without a day stays with a note and only counts once a day is chosen.
2. **Check the lock now** (under **Advanced**): shows what the lock would switch off right now, without doing it.
3. **Release for** 30, 60 or 120 minutes: pauses the lock. Meanwhile the time left, **+30 min** and **Lock now** are shown. When the lock is off, the off timer is in the same place (**Switch off in**, see section 3).
4. **Allowed activities:** ticked = may run. Activities that are not allowed show a lock in the main card and cannot be started there. If they are started another way (original remote), the integration switches them off after 3 seconds.
5. **Allowed apps (device that reports apps):** since 0.12 the lock asks for the capability "reads the running app" instead of for "Fire TV"; today only the Fire TV reports it, and the section is named after the device. The home screen is allowed by default; without it no other app can be allowed. Newly installed apps are blocked. Apps that ran once appear in the list by themselves. Known apps that are not installed are folded below.
6. **Switch off as well** (under **Advanced**): devices that also go off when the lock acts on the Fire TV (for example TV and amplifier).
7. **Interventions:** the last 100, with **Allow** right in the list; the same intervention several times in a row is one line ("Netflix 4×"). An unknown app can be named here. **Clear list** asks first. A tap on "3 interventions today" opens the list.
8. **Debug: package names** (under **Advanced**, administrators): the real package name of the running app and of all packages, to copy.

The lock is a household aid, not a security product.

## 12. Entities

Per hub: Lock, Lock mode, Release duration, Release, Lock active (with the allowed activities as attribute), Sequence (state and progress of the actions), Released until, Switches off at (end of the off timer), Last intervention, Interventions today, Intervention (event: fires with `what` each time the lock switches something off, so an automation can notify you), Hub configuration readable, Activities and Devices (the names as a short list, "Bluray, Games and 4 more"; the number and the full list as attributes), Actions (the same for the stored actions, with id, steps and button per action), Differences, and one button per action. Per linked network device: a device "Name (Network)" with Platform, Capabilities and State. An LG Netcast TV also has (0.27) **TV picture**, **Main colour** and **Picture available** (always there; *unknown* / *off* while the picture is switched off) and, under *Configuration*, its settings: Volume step gap, Volume corrections, Volume longest wait, TV picture (switch), Picture mode, Picture poll interval and No picture timeout. Per Fire TV: ADB reachable. Plus diagnostic entities and repair hints. All can be used in automations.

## 13. Troubleshooting

| Problem | Solution |
|---|---|
| Card says "No Harmony hubs found" | Set up the "Logitech Harmony Hub" integration, restart Home Assistant |
| Card outdated after an update | Ctrl+F5 or clear the app cache |
| Repair hint "Fire TV not reachable" stays | It appears after about 6 minutes without ADB and disappears as soon as the Fire TV answers again |
| Fire TV "not reachable" | Fire TV on and on the network, ADB debugging on, reload the Android TV integration, then "Test connection" |
| Activity starts but no picture or sound | Open the life ring, switch devices on or choose the input |
| App stays dimmed in the lock list | "Read installed apps"; check the package name in the Debug section |
| Inputs and power-on stay empty on a Harmony NG hub | Open Settings › Advanced › Connection and follow the status (section 15) |
| Diagnostics for a bug report | Settings › Devices & services › Harmony Deck › ⋮ › Download diagnostics |

## 14. Symbols

| Symbol | Meaning |
|---|---|
| Room icon glows | A Harmony activity runs in this room |
| Tile slowly pressed and released | Activity is starting |
| Small TV at the room icon | Fire TV is on (with play: playing) |
| Crossed-out TV | Fire TV not reachable |
| Chain link | A linked entity disagrees with Harmony |
| Lock on a tile or key | locked (by the lock or a link) |
| Red lock in the status line | Lock active |
| Open lock with a time | released until that time |

## 15. Connection (Harmony NG hubs)

Settings › **Advanced** › **Connection** (with several rooms pick the room at the top first). The page shows the **type** (Harmony NG, Logitech hub, unknown), the **data source** (public data, or public data plus NG), a **status chip**, the **access token**, the **address** and **Check again**. Only administrators can change anything here.

**Does my hub need a token?** Only if login is enabled on the Harmony NG hub. Harmony Deck asks the hub once without a token: answer 200 means no login (the page says "Not needed"), 401 means a token is needed. The token is your own: you create it on the NG hub. It is stored in Home Assistant, never shown again after saving (the page only says "set" or "not set") and never written to the log.

**Setting a token:** tap the token row, enter the token and choose **Check and save**. Harmony Deck tests it at once and shows the new status. **Change** replaces it, **Delete** removes it after one question.

**Address:** normally taken from your `harmony` or `harmony_ng` entry. Change it only if it differs (for example `192.0.2.10`). No network is scanned; the hub is found by these addresses and its `/health` page on port 8089.

| Status | Meaning | What to do |
|---|---|---|
| Connected (ok) | Data read and matched; inputs and key roles come from the hub | Nothing |
| Token missing | The hub asks for a login and no token is set | Create a token on the NG hub, enter it here |
| Token rejected | The hub refused the token | Enter the current token again (it may have been renewed or mistyped) |
| Data does not match (wrong address) | The data belongs to another hub | Check the address; swapped addresses of two hubs are the usual cause |
| Same address as another hub | Two Harmony hubs share one address; nobody is asked until each has its own | Give each hub its own address |
| Not reachable | No answer and no older data | Hub on and on the network? Then "Check again". Older data may be used meanwhile ("Older data") |

For an original Logitech hub the page says that no login is needed and Extras are optional. Without a working connection everything else keeps working: activities, devices and keys, with the key roles guessed and inputs and power-on set by hand. NG without any Home Assistant integration (no `harmony` or `harmony_ng` entry) is not supported yet.

### 0.20.1
Glass: new setting *Background* (black, black with texture, aluminium, circuit board). Plates are half transparent and lit by a lamp behind them. Rest, belongs to the running activity (weak violet) and selected (bright violet, white lettering with a halo) are the same for activities, devices and tabs. Keys fade out after you release them. Volume is ten lamps behind the glass. Clay: no dot on device tiles, room tab no longer clipped, settings and windows are dents and bubbles.

### 0.20.2
Glass: light style B lights the lettering in the function colour, larger halo, calmer volume lamps, lilac headings, Activities/Devices as two plates, opaque windows, new setting *Colour per activity* (off by default).

### 0.21.0
Profile window: one profile at a time, the whole row of the chosen profile is lit in the skin's selection style (no check marks). Clay and Glass got proper primary buttons and opaque help windows, Thermal a dark edit header. The security card was checked in all own skins.

### 0.23.0
Pebble (Kiesel) is a skin of its own (sand windows, eight stone shapes, painted rooms and buttons, badges as water drops; Settings > Look has *Background fills the view* for all skins): grey river stones with irregular shapes on a Caribbean ground, sand-coloured carved hollows and water in the sand groove of the volume. New settings *Paint flaws* (Clean / Light / Strong), *Painted* (Off / A one colour / B rainbow / C painted pictures, default A) and *Background* (Caribbean, aquamarine, lagoon, dark teal) appear in Settings > Look when Pebble is chosen. Holding "all off" no longer draws a ring: the key turns red step by step. Holding an activity tile tints the whole tile instead of filling it from below. In the Info area network devices are folded lines like the hubs and the area has a single Close button.

### 0.23.4
Thermal draws active things as one soft heat spot (hot core, yellow, green, teal edge) that flares when pressed and cools down, unavailable things cold blue, locked ones violet, and the three heat dots of a selected device fly in. Hint bubbles follow the skin. Glass: Fire TV keys are tinted glass lit from behind, unavailable keys cracked. Narrow phones show only the active room next to the tools. The device page has no header any more (tap the device again to deselect). Settings rows adapt to the card width. New setting *Slider step* (Settings > Behaviour) for TVs that only know volume steps, such as LG Netcast: the slider sends the missing steps one after the other.

### 0.23.5
LG Netcast: the volume slider now reaches the chosen level; after the last step the real level is read again and missing steps follow. Hint texts show in every skin. Lock marks follow the skin colour (Nixie: dark tube with a brass lock). Security card chips are square in Terminal, Nostromo and Thermal, whole lit plates in Glass and bubbles in Clay.

### 0.23.6
LG Netcast timings moved into the options of the integration (Settings > Devices & services > Harmony Deck > Configure, section LG Netcast): gap between steps, number of corrections, wait before the check. The volume slider stays on the chosen level until the TV reports it. The card setting *Slider step* is gone.

### 0.24.1
LG Netcast: the volume timings and the optional TV picture (with Main colour and Picture available) are set on the device page of the TV in the card (section Technical), not in the integration dialog any more; earlier values are taken over. New setting *Remember the view* (Settings > Behaviour, default 2 hours): the card reopens at the room, device and scroll position you left.

### 0.24.0
Options of the integration are now per TV (LG Netcast): pick the TV, then gap between steps (default 100 ms), corrections and the longest wait. After the last step the level is read until it stays the same before missing steps are sent. New, optional per TV: **TV picture**, **Main colour** and **Picture available** entities (switch on in the options of the TV; the picture comes from the media player, new on change or every few seconds). Use the main colour in an automation to colour lamps; without pictures the colour goes unknown after the set time.

### 0.22.0
New setting *Log requests to hubs and network devices* (Settings > Hub, off by default) writes commands and state changes of hubs and linked devices into the Home Assistant log (logger custom_components.harmony_deck.traffic). The Fire TV badge is now only a glowing symbol in every own skin. Clay and Glass got proper Fire TV app keys, Clay a bubble volume bar. Fixed the Home Assistant deprecation warnings.

### 0.27.0
LG Netcast: volume timings and TV picture are now entities on the TV's device in Home Assistant (section Configuration) instead of the section Technical of the card; earlier values are taken over. TV picture, Main colour and Picture available are always there. New mode **Order** in the favourites editor: arrows move keys inside their block of a device page.

### 0.43.0
A short tap on the power key opens the off timer, holding it switches off at once as before. The security card shows one room at a time, says when the state ends, extends a release and asks before it clears the list. The first entry of the gear menu leads to the settings of the open device.

### 0.44.1
Compact bar: when it is unfolded, the big off tile is back in the tile list, with the time left while an off timer runs. The small off key in the bar stays in its place. Both work the same way: a short tap for the timer, holding switches off at once.

### 0.44.0
The settings are reordered: search on top, then the open room with one page per activity and per device, then the card. On wide cards the list and the page stand side by side. "Rooms and devices", "Key assignment", "Inputs and power-on" and "Network devices" are no longer pages of their own; their content is on the page of the activity or the device. Stored values stay as they are.

### 0.42.1
When the Fire TV runs an unknown app, the key next to its name (administrators) opens a list: pick the app or type a name. Paramount+ is also recognised as `com.cbs.ca`. The cross of the settings asks when something changed. "Add your own app" changes an app that exists already.

### 0.42.0
A key in the head replaces the wide row Activities / Devices. The folded head is one line. A starting activity shows on its tile as a slow press, a running action only on its button; the step list opens with the arrow or after an error. Notes float over the card and close with a tap. The security card has the release directly under the state, rarely used parts are folded.

### 0.41.1
The cards no longer show "Configuration error" now and then when the page loads, and they no longer jump when they are drawn again. The arrow on an action opens its steps below the remote while the head is folded. Time fields of the security card keep the focus while you change them.

### 0.41.0
Settings are saved one by one, so a phone or tablet with an old page no longer undoes changes made elsewhere; open cards follow changes, and the card says when saving failed. Settings follow a renamed remote or player. The lock watches every linked Fire TV of a hub and refuses stored actions while it is on. Many display fixes for narrow cards, Pebble and Glass.

### 0.40.0
Harmony NG hubs are read by Harmony Deck itself (inputs from the start sequence of each activity, key roles per activity); new page Connection per room with type, data source, status and token. Extras 0.3 is only for original Logitech hubs; tokens from Extras 0.2.x are not taken over (enter them again in Harmony Deck). Settings are a list of five pages plus Security and Info and diagnostics, with Keep / Discard at the bottom and a collapsed group Advanced; the group Space moved into the profile. The chip "Harmony: <activity>" is hidden when it only repeats the head, and the status chip of linked devices is gone.

### 0.39.2
In the compact bar the arrow, the name and the free area open and close status line and tile list together. Device tiles no longer show key roles, the device page no longer has the "Active in ..." row, and the collapsed head in the device view has no all-off key.

### 0.39.1
Device names and stored icons are escaped everywhere in the card, so quotes or markup characters in them can no longer break the display.

### 0.39.0
Windows (gear menu, help, profiles, room menu) close on a tap outside or Esc. In the compact bar and on narrow cards the hub tabs become one icon stone with a vertical menu; profile and fullscreen move into the gear menu. The security card shows the same room name and icon. Fit to screen subtracts the compact bar; Settings and Actions got the common page header.

### 0.38.0
Compact bar without flashing, tap on the row opens and closes the activity list, fullscreen button also in the normal tool row, same page header for favorites, profiles and info, and cleaner hub list rows and help window selector in all skins.

### 0.37.0
Settings > Behaviour > This browser: compact bar (one slim row instead of the big status block, with an arrow for the status line and a dot for warnings), a fullscreen button where supported, and one common page header (back, title, close) on sub pages.

### 0.36.0
Settings > Behaviour > This browser: fit the remote to the screen (automatic or 90/80/70 %), a smallest size, and an option to swipe activities and apps sideways. A hint appears when the remote is still too long. Stored per browser.

### 0.35.0
Automatic key roles are smarter: volume prefers an amplifier or soundbar, navigation a player or console, channel a box with channel keys, before the TV. Your own choice still wins.

### 0.34.0
Settings > Hub is now a list of submenus (Hub and display, Key assignment, Inputs and power-on, Sources and loaded data). The editors show the devices of the activity first; other devices via "Add another device".

### 0.33.0
Editor "Inputs and power-on" (Settings > Hub): per activity choose which devices are switched on and which input each gets, with revert to automatic. Info area: new block "Sources and loaded data". Add-on Harmony Deck Extras 0.2.0 fills the inputs automatically on Harmony NG hubs.

### 0.32.0
Key assignment editor (Settings > Hub): choose per activity which device gets volume, navigation, channel and playback keys. The integration no longer reads the internal data of the Core source itself; the optional add-on Extras (harmony_deck_extras) can provide it. Hubs also show up without it.

### 0.31.1
Maintenance release without visible changes (tooling and code cleanup).

### 0.30.1
Pebble: painted Fire TV stones drawn as real matte paint (grain, bristle strokes, frayed edge, grey rim), no gloss; strength follows the Painting flaws setting.

### 0.30.0
Pebble: status lines as one sand hollow with flat rows, painted Fire TV stones in the matte material of the symbols with individual brush strokes, water drops on selections (Security card, profiles, tabs), starting an activity without the coloured frame.

### 0.29.0
Customise: bar and edit mask in the style of the chosen look, edit mask with tick (apply) and cross (cancel), original in brackets and revert arrow per field, preselected symbol with symbol search, inserted titles without frame. Glass: the colour setting now also colours borders and lettering. Device list: same-named players are told apart by room and kind. Fix: switching the activity by holding a tile could start the old or a wrong activity.

### 0.28.0
New mode **Customise** in the favourites editor (replaces Order): select a key, element or section title; move, insert break / blank line / line / title / line + title, rename keys, set symbols, rename or hide section titles, reset. Glass: new settings **Colour** (violet, turquoise, pink, amber) and **Light of pressed keys** (light blue, blue-white, warm white).

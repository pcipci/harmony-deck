# Changelog

## 0.44.1

### Fixed
- **Compact status bar:** the big off tile was missing when the bar was unfolded. It is back in the tile list, with the time left while an off timer runs. The small off key in the bar stays where it is.
- Two texts in the cards (the message after "read again" on a device page and the activity symbols in the security card) are now escaped like all others. A test guards both.

### Changed
- README in English, German and Russian reordered: what the card does with current pictures, all 15 looks, a shorter comparison with other cards (checked December 2026) and a section on what works with Harmony NG. The installation describes the way through the HACS default list.

## 0.44.0

### Added
- **Search in the settings:** type a word ("volume", "HDMI", "token", the name of a device) and tap a hit; the card opens the page, scrolls to the option and frames it. It finds other words for the same thing too ("rename", "loud", "slow") in English, German and Russian.
- **One page per activity:** icon, tile, media player, which device gets the keys, inputs and power on, link and lock. Before, this was spread over four pages.
- **One page per device:** icon and network device together; for the Fire TV the apps come first, connection test and rare options are folded (the test opens by itself when the Fire TV cannot be reached).
- **Wide cards** (from 760 pixels) show the list on the left and the page on the right.
- Manual: how to keep the screen from rotating on Android and iPhone.

### Changed
- **Settings reordered:** search, then the room you have open (Activities, Devices, Name and display, Advanced), then the card (Appearance, Behaviour, Keys and actions, Profiles, Security, Info and diagnostics). Two levels at most. The page "Rooms and devices" is gone; the room is changed at its name. Stored settings stay as they are.
- The connection to a Harmony NG hub (token, address) is now under Settings > Advanced.

### Fixed
- Entries of the settings use at most two lines in every look, also on narrow phones (in Pebble "Keys and actions" took three in German).
- The settings keep their height while you type in the search.

## 0.43.0

### Added
- **Off timer:** a short tap on the off key opens a small window with 15, 30, 45, 60, 90 and 120 minutes. The key then shows the time that is left; another tap offers "+30 min" and stops the timer. Holding the key switches off at once, as before. With the folded head the key shows an hourglass while a timer runs. Two minutes before the end a note offers 30 more minutes.
- The timer runs in the integration: it goes on without an open dashboard and after a restart, and switches off the running activity and a Fire TV linked to the room. New services `harmony_deck.start_off_timer` and `harmony_deck.cancel_off_timer`, new sensor "Switches off at" per hub.
- **Security card:** the same timer in minutes for rooms without a lock ("Switch off in"), "+30 min" and "Lock now" while the lock is released.
- **Gear menu:** the first entry leads straight to the settings of the open device (for example the Fire TV with its apps and direct keys).
- An unknown app in the list of interventions can be named there, as in the main card.

### Changed
- **Security card, new layout:** one room at a time (tabs on wide cards, a room menu on narrow ones, both with a lock symbol where a lock works). The state says until when it holds. Explanations open with a small (i). Apps that are not installed, test and debug are folded. Repeated interventions are one line ("Netflix 4×").
- A tap on "3 interventions today" opens the list.
- Windows no longer have a plate behind their title, and each of the eight individual looks has its own time keys (letters lit from behind in Glass, pressed into the sand in Pebble).

### Fixed
- "Clear list" asks before it deletes.
- A time window without a day is kept with a note until a day is chosen; before, it was dropped without a word.
- A tap that opens the timer window cannot choose a time by accident: its keys react after half a second.

## 0.42.1

### Added
- **Say which app is running:** when the Fire TV runs an app that Harmony Deck does not know, a key next to its name (administrators) opens a list. Pick the app or type a name; the name then holds everywhere and the key of the app starts exactly this app.
- **Paramount+** is also recognised under its package outside the US (`com.cbs.ca`), and its key starts the version that is installed.

### Changed
- An unknown app is shown as "Unknown app" in the main card, no longer with a name guessed from its package (Paramount+ was shown as "Ca"). The app list of the security card still shows the guess, so that many unknown apps can be told apart.
- **Closing the settings:** the cross (and "back" out of favourites or actions) asks when something changed: keep, discard or continue editing. Without changes it closes at once. A tap beside the question or Esc goes on editing.
- **Fire TV page:** "Add your own app" with a name that exists already (also "Paramount Plus" for "Paramount+") changes this app instead of adding a second one. "Adjust an existing app" lists every app; the running one is marked.
- Security card: an app with several packages is offered once, with the package that is on the device.

### Fixed
- An action that is not complete is no longer dropped without a word when the edit mode is closed.
- An app with another package is started by its package, no longer with the activity of the original one.

## 0.42.0

### Changed
- **One key instead of a wide row:** a key in the head switches between activities and devices. It shows where it leads to, and the card is about 70 px shorter. Works on narrow and wide cards and with a single room.
- **Folded head in one line:** room, running activity, arrow, off, help and gear. On wide cards the room tabs stay visible.
- **Starting an activity:** its tile is pressed slowly and comes up again until the activity runs, in the way of each skin (stone sinks, clay gives way, glass and heat light up, a terminal line brightens). The extra line with the status is gone, so nothing moves. Switching off shows the same on the off key. With "reduce motion" the tile only keeps its frame.
- **Actions:** the button shows step and progress while a sequence runs; the step list opens with the arrow, or by itself after an error, and no longer pushes the remote away.
- **Notes float** over the card for a few seconds instead of moving it; a tap closes them.
- **Security card:** release directly under the state, then mode and allowed activities. Apps, schedule, devices and interventions are folded, test and debug are at the end.

### Fixed
- Very narrow cards (320 px): room and activity names stay readable.
- Pebble and Thermal: texts of the slim line are readable.

## 0.41.1

### Fixed
- **"Configuration error" instead of the card:** this could happen now and then when the card file was loaded faster than Home Assistant itself, and stayed until the page was reloaded. Both cards now register when Home Assistant is ready.
- **No more jumping:** with every redraw (opening the gear or help window, a changed state) everything below the tiles jumped up and back for a moment, and the note "Page too long?" went away and came back. The frame of the card now stays in place.
- **Arrow on an action** also opens the step list while the head is folded; it opens below the remote, which keeps its place.
- **Security card:** a time field is no longer replaced while it is being changed.
- **Pebble:** texts keep their distance to the edge of their stones in the security card and the step list, and the devices in the step list are readable.
- Compact bar: "1 device" instead of "1 devices"; the note about a missing Fire TV names the right settings page.

## 0.41.0

### Changed
- **Settings are saved one by one:** a card sends only what was changed. A phone or tablet with an older page open no longer undoes changes made on another device, and an empty or outdated card cannot wipe settings.
- **Open cards follow changes** made on other devices without reloading the page.
- **Actions while locked:** stored actions are refused while the lock of the hub is on, also when an automation starts them.
- **Hub addresses** (IP, MAC) are shown to administrators only.
- **Traffic log:** typed text is no longer written to the log.

### Fixed
- **Saving that fails is no longer silent:** the card says so and shows the old value again. Saving into a profile that was renamed or deleted meanwhile is refused instead of landing in another profile.
- **Renamed entities:** when the remote of a hub or a linked player gets a new entity id, names, favourites, key assignment, actions and links follow.
- **Lock:** watches every linked Fire TV of a hub, not only the first one; if one step of an intervention fails, the others still run.
- **Harmony NG hubs:** the card no longer waits for a slow hub when data is already known, and a hub that was off when Home Assistant started is found soon after it comes back.
- **Keys and typing:** holding a key on a slow hub no longer piles up commands, typing is not interrupted by a redraw, and the volume slider sends only the newest value.
- **Security card:** uses the chosen accent and press colour of the Glass skin; room tabs wrap instead of being cut off.
- **Options fixed in the card YAML:** the settings show every one of them as locked (also those of the Pebble skin, the palette, "jump to the running activity", "remember the view" and "background fills the view"), and the card dialog of Home Assistant can hand each of them back to the integration.
- **Pebble:** even height of the status row, power row and knob as a stone, readable names, text stays inside its stones.
- **Narrow cards:** windows shrink to the width of the card, network devices use two lines, long names and tile icons keep their place, the text of the slim bar is centred. "Toggle" is no longer broken in the middle of the word in the Terminal and Nostromo skins. The red, green, yellow and blue keys are recognisable in all skins, and the room menu of the Radio skin is readable.
- **Display:** no more blinking after changing to a room with another skin; activity lists of Terminal and Nostromo are whole again; the edit bar stays in view in Terminal, Nostromo and Thermal, and Thermal shows star and eye on its keys. Unreadable buttons and texts in Radio, Nixie, Pebble, Nostromo and Thermal, cut-off texts and the arrow on action tiles are fixed.
- **Small buttons are easier to hit:** colour keys, chips, section titles, step buttons and the arrow on action tiles react in a larger area; their look is unchanged.

### Internal
- One central list of hubs in the backend, prepared for further kinds of hubs. All entities, devices and stored settings keep their ids; nothing has to be set up again.
- Hub data is collected in one module, skin options are defined once for both cards, unused code is gone.
- One style file per skin; both cards load only the shared style and the skin shown instead of all skins, and a redraw no longer touches the style. The look is unchanged.
- The card tests run with every check, with new guards for the parts the cards are put together from.

### Notes
- Not tested on real devices.

## 0.40.0

### Added
- **Harmony NG hubs are read by Harmony Deck itself** (no add-on needed): inputs from the start sequence of each activity and key roles per activity. User settings still win. The token is only needed if the NG hub has a login; it is your own token, stored in Home Assistant, never shown again and never logged.
- **Settings > Hub > room > Connection:** type, data source, status (ok, token missing, token rejected, wrong address, not reachable), token (set, change, delete), address and "check again". Status chips and password fields work in all skins.

### Changed
- **Skins with a power switch (Radio, Nixie, Glass, Pebble, Clay):** the power row of a device has no heading any more; switch and Toggle sit side by side at the same height.
- **Pebble:** text and symbols stay inside the stones (device names wrap, room names are shortened), the room symbol sits on the stone without a round plate, and Profile and Full screen share one row in the menu.
- Registered sources (Extras) are asked for Logitech hubs only; NG hubs use the built-in layer. `iot_class` is now `local_polling`.
- **Settings are a list of pages instead of tabs:** Appearance, Behaviour, Rooms and devices, Keys and actions, Profiles; apart from them Security (administrators) and the footer row Info and diagnostics. Each row has an icon and one short line. Every page has the same head: back (one level up, nothing is discarded) and close (= Keep).
- **Keep / Discard at the bottom of the list** replace Cancel and Done. Discard only appears when something changed since the settings were opened and asks once before it restores that state. Favourites, actions, info and profile management keep their own head; their back arrow leaves the page without discarding.
- **Appearance** starts with the group "Space" (size, smallest size, compact status bar, swipe rows). **Behaviour** groups "On opening" (jump to the running activity, remember the view, collapse the header) and "Help" (device names, devices switched on by hand).
- **Rooms and devices > room:** name and display, activities, devices, network devices, key routing, inputs and power-on, sources and Connection as rows of one room page. With several rooms a list of rooms comes first; the room tabs no longer show in the settings.
- **Keys and actions** opens favourites, favourites per activity, hide keys, customise keys and actions directly. "Write requests to the HA log" moved to Info and diagnostics.
- **Security** explains the security card and opens its dashboard page when the card has `security_path`.
- **"Space" is part of the profile:** size, smallest size, compact status bar and swipe rows are stored in the active profile (keys `fitMode`, `fitMin`, `compactBar`, `swipeRows`) instead of this browser. A profile without them keeps the old defaults (100 %, 70 %, off, off). Discard restores them like every other setting. Create one profile per device if phone and tablet should look different; the profile window, the Profiles page and the Space group say so.
- **First start:** the values this browser stored before are copied once into the active profile (one write, administrators only), unless the profile already has its own; then they are removed from the browser. The fold states of the compact bar stay in the browser.

- **Status chips:** the chip line for linked network devices ("LG-Fernseher · Fire TV") is gone, and "Harmony: <activity>" only shows while the activity is starting or being switched off (the head already names it). No chip left = no status bar. The collapsed head and the compact bar still name what runs.
- **"Advanced" fold** (closed, same on every page) at the end of Appearance (block labels, new switch "Turn off blur" = `noBlur`, works without YAML), Behaviour (highest volume for actions), Network devices (suggestions), the Fire TV device page (model and way, offline locks activity, hide Fire keys) and Profiles (assign users).

### Fixed
- Log warning of Home Assistant about unpacking `DeviceInfo` (stops working in 2027.12): devices are now registered from plain keywords.
- **On/Off switch on a device page** (skins with a power knob, e.g. Knetmasse, Glas) was drawn "off" and then slid or flashed to "on" on every redraw; the one-shot animation now only runs on a press, an "on" switch is drawn on at once.

### Notes
- Not tested on real devices.

## 0.39.2

### Changed
- **One fold for the head in the compact bar:** the arrow, the name and the free area of the row open and close the status line and the tile list together. The middle step (status only) is gone.
- **Device list:** the tiles no longer show the key roles ("Volume, D-pad") under the name; they are in the key assignment editor and the help window.
- **Device page:** the "Active in ..." chip row is gone; the tile is already marked and the switch Activities/Devices leads back.
- **Device view:** the slim line with the collapsed head no longer repeats the all-off key (each device has its own off key).

### Notes
- Not tested on real devices.

## 0.39.1

### Fixed
- **Escaping:** device names, area icons and stored icons (device icons, key icons, YAML `key_icons`) are now HTML-escaped everywhere they are written into the card. Before, a quote or `<` in such a value could break the markup. A test guards the patterns.

## 0.39.0

### Changed
- **Windows close on an outside tap or Esc** (gear menu, help, profiles, room menu). The tap is swallowed, so nothing behind the window is triggered. A window with unsaved input stays open. The sequence panel stays non-modal.
- **Room stone:** in the compact bar and on narrow cards (under 520 px) the hub tabs become one icon stone with a vertical menu (icon, full name, running activity). Long room names are no longer cut off.
- **Narrow header:** profile and fullscreen move into the gear menu on narrow cards.
- **Security card** uses the same room name and icon as the main card (the lock info now includes the room names).
- **Fit to screen** subtracts the compact bar. Settings and Actions use the same page header as the other sub pages.
- **Documentation:** README and manual now say plainly where data comes from (public data, your own settings, optional Extras) and what is automatic and what is not.

### Notes
- Not tested on real devices.

## 0.38.0

### Changed
- **Compact bar:** the remote no longer flashes at full size when the list opens or closes; a tap on the free area of the row opens and closes the activity list; the "all off" row is hidden while the compact bar is shown.
- **Fullscreen button** is now also in the normal tool row where the browser supports it.
- **Favorites, profiles and info** use the same page header (back, title, close) as the other sub pages.
- **Skins:** the Settings > Hub list rows follow each skin's button style (stones in Pebble, no extra frame); the "Display" selector in the help window is one clean control in all skins.

### Notes
- Not tested on real devices.

## 0.37.0

### Added
- **Compact bar** (Settings > Behaviour > This browser, off by default): while an activity runs, one slim row replaces the big status block. It shows the activity, a second line (running app, "starting", device count) and the buttons for status, off, help, settings and fullscreen. The arrow opens the status line, a tap on the name opens the activity list. A dot on the arrow marks hints and warnings.
- **Fullscreen button** where the browser supports it (not on iPhone).
- **One page header** (back, title, close) on the hub sub pages, the action editor and the device page of network control.

### Notes
- Favorites and profiles keep their old cancel buttons. Not tested on real devices.

## 0.36.0

### Added
- **Fit to screen** (Settings > Behaviour > This browser): the remote can shrink automatically to fit the screen height, or to a fixed 90, 80 or 70 %. A smallest size (60, 70 or 80 %) keeps the keys usable. The choice is stored per browser.
- **Hint when the remote is still too long**, with a link to the setting. Hiding keys is the other way to shorten it.
- **Swipe activities and apps sideways** (option, per browser): the activity tiles and the Fire TV apps become one row that you swipe, instead of several rows.

### Notes
- Fit uses the CSS property zoom (Chromium 128+, Safari). Not tested on real devices.

## 0.35.0

### Changed
- **Smarter automatic key roles.** When several devices could take a role, the automatic choice now uses the keys of each device: volume goes to an amplifier or soundbar before the TV, navigation to a player, streamer or console before the TV, channel to a box with channel keys, playback to a player. Your own choice in the key assignment editor still wins.

### Notes
- With Harmony Deck Extras 0.2.4 on Harmony NG hubs the roles are chosen per activity from the devices of that activity.
- Not tested on a real hub.

## 0.34.0

### Changed
- **Settings > Hub is now a list of submenus** (Hub and display, Key assignment, Inputs and power-on, Sources and loaded data). A tap opens the page; "‹ Hub" goes back. The block "Sources and loaded data" moved here from the Info area.
- **Inputs and power-on** lists only the devices of the activity; "+ Add another device" adds more. **Key assignment** offers the devices of the activity first, then the other devices.

### Notes
- Not tested on a real hub.

## 0.33.0

### Added
- **Editor "Inputs and power-on"** (Settings > Hub): per activity you choose which devices are switched on and which input each one gets. A choice replaces the automatic list of that activity; a revert arrow returns it to automatic. The help ring shows the chosen inputs as keys. Use it when the hub reports no inputs (for example Harmony NG in compatibility mode).
- **Block "Sources and loaded data"** in the Info area: per hub the source of the commands and of the routing, the additional sources that are registered, counts of devices and activities, and the devices and inputs of every activity (own settings marked).

### Notes
- New setting `setupEdit` (global). The optional add-on `harmony_deck_extras` 0.2.0 fills the inputs automatically on Harmony NG hubs.
- Not tested on a real hub.

## 0.32.0

### Changed
- **No access to the internals of the core Harmony integration any more.** The integration used to read the hub configuration from the running Harmony integration's private client. It now works from public data only: the remote entity (activity list, current activity), the `harmony_<id>.conf` file the core integration writes, and your own settings.
- **New: key assignment editor.** Settings > Hub > *Key assignment*: for every activity you choose which device receives volume, navigation, channel and playback keys, or "no device". Without a choice the card assigns a role automatically when exactly one device has the matching commands (for example one device with VolumeUp and VolumeDown). A revert arrow returns a field to automatic.
- **Hubs always show up**, even when only the `.conf` file and the remote entity are available.
- **Providers and sources.** The card now talks to a hub provider (`providers.py`; Harmony is the only one). Hub data comes from three layers in a fixed order: your key assignment, optional additional sources, public data. Additional sources register through `harmony_deck.sources.register_source`. See `docs/PROVIDERS.md`.
- **Optional add-on `harmony_deck_extras`** (separate repository, not part of the HACS default catalog): provides the old automatic routing and setup data as an additional source for people who want it.

### Notes
- Without the add-on, per-activity key routing is automatic only when it is unambiguous; otherwise set it in the editor.
- Not tested on a real hub together with the add-on.

## 0.31.1

### Maintenance
- Cleanup release, no visible change. Workflow actions updated (checkout v5, setup-python v6, setup-node v5) so the Node 20 deprecation warnings are gone, an unused import removed from the card sources, and the lint rule now ignores values deliberately left out by destructuring.

## 0.30.1

### Changed (Pebble look)
- **Painted Fire TV stones are now real paint.** Each app stone carries its own small SVG paint layer: matte chalky acrylic with grain, short bristle strokes in different directions, a frayed edge, and the grey stone showing as a rim where the paint stops. No gloss any more. The "Painting flaws" setting (light / strong) controls grain and fraying. The stone shapes are unchanged; other looks do not show the layer.

## 0.30.0

### Changed (Pebble look)
- **Status lines under the room bar** are one calm sand hollow with flat rows (Harmony activity, Fire TV, network devices); only the keys in a row (pause, power) are small stones. The symbols no longer overlap the text, the running line is set apart by its colour.
- **Painted Fire TV stones** now use the same matte, chalky material as the painted symbols: colours slightly muted, no gloss, bold lettering with a frayed outline, and a few short broad brush strokes of bare stone showing through. Each stone has its own strokes (different angles and places) and its paint reaches the edge on one side and leaves a grey rim on the other. The setting *Paint flaws* (clean / light / strong) controls the strokes.
- **Selections now have the water drops**: the chosen mode in the Security card (Off / Always / Schedule), the chosen profile in the profile window, and the other selections that are not drawn as full stones (tabs, small buttons, ticked chips).
- **Starting an activity:** the frame in the accent colour around the tile is gone in Pebble; the wet stone breathes instead.

## 0.29.0

### Changed
- **Customise: the bar and the edit mask follow the look.** The buttons of the bar (move, insert, edit) and of the edit mask are the normal buttons of the chosen look (Clay, Pebble, Glass …) instead of one flat style, and the bar has a solid background (in Glass it no longer shows what is underneath).
- **Edit mask with Apply and Cancel.** *Edit* opens a mask with a tick (apply) and a cross (cancel); nothing is stored before the tick, the cross throws the changes away. There is no second *Edit* button any more.
- **Original shown, revert per field.** If a key has an own name or symbol, the heading shows the original in brackets, e.g. *My name (Original: Mute)*. Name and symbol each have a small revert arrow that takes that field back to the original. The separate *Reset name and symbol* button is gone; *Reset section* and *Reset device* stay.
- **Symbol of the key is preselected** in the edit mask, with a large preview.
- **Symbol search.** A search field above the symbol list (e.g. *candle*) filters the symbols of Home Assistant; if the list is not available, a typed name can be used directly (*Use directly: mdi:candle*), with the preview showing whether it is right.
- **Inserted titles without a frame** in the editor, like the section titles; only the selection is marked.
- **Device list:** players with the same name (two Fire TV cubes, two LG TVs) are told apart in the selection by room and kind (Netcast / webOS) or, failing that, the entity name.

### Fixed
- **Switching the activity by holding a tile.** (1) After the hold started the activity, the card redrew; the release then landed on a freshly drawn tile and its *click* started that tile too: the first activity started twice, or - when the hub reported *PowerOff* for a moment and the header unfolded - the old or a wrong activity was started ("nothing happens", "wrong activity"). A tap now starts an activity only when the press began on that very tile. (2) A redraw while the finger was down replaced the tile, so a short tap or a scroll could no longer cancel the start; states arriving during the hold are now held back and drawn on release. Not related to the key work of 0.27/0.28; the hold code is from 0.4.0, but redraws became more frequent since 0.25.
- **Glass: colour setting reaches borders and lettering.** With another colour than violet the headings, borders and active lettering stayed lilac.

## 0.28.0

### Added
- **Customise the keys of a device page.** The fourth mode of the favourites editor, *Order*, is now **Customise** and works by selecting: nothing is marked at first; a tap marks a key, an inserted element or a section title, and a bar at the bottom offers what can be done with it.
  - **Move** left or right inside the section (as before, but with the bar instead of arrows on every key).
  - **Insert before / after:** *Break* (the next key starts a new row), *Blank line* (new row with a gap), *Line*, *Title* (left-aligned, like the section titles) and *Line + title* (the line runs to the right of the title). Also before the first key and after the last one. Elements at the end of a section are not shown on the remote, they have nothing left to separate.
  - **Edit a key:** own **name** and **symbol** (shown everywhere that key appears: device page, favourites, favourites of the activities). The command a key sends never changes. *Reset name and symbol* takes it back.
  - **Edit an element:** change its kind or text, or delete it.
  - **Section titles** can be renamed or hidden (an empty name = no title). *Reset section* and *Reset device* take everything back to the original.
  - Stored per device and profile (setting `keyEdit`); the order of 0.27 is taken over. Cross, volume, number keys, power, Fire TV keys and the keyboard keep their fixed layout.
- **Glass: colour and light of pressed keys.** Settings > Look: **Colour** (violet by default, turquoise, pink, amber) is the one colour of activities and of the devices in use; **Light of pressed keys** (light blue by default, blue-white, warm white) for normal keys. OK, Play, Power and colour keys keep their function colours. Nothing changes unless you pick another value.

## 0.27.0

### Added
- **LG Netcast settings as entities on the TV's device.** Each linked LG Netcast TV now has its settings in Home Assistant, on its device *Name (Network)* (Settings > Devices & services > Harmony Deck), section *Configuration*: **Volume step gap** (ms), **Volume corrections**, **Volume longest wait** (s), **TV picture** (switch), **Picture mode** (on change / every few seconds), **Picture poll interval** (s) and **No picture timeout** (s). They can be changed there or by automations and scripts. Values stored by 0.24 to 0.26 are taken over.
- **Own key order per device.** The favourites editor has a fourth mode, **Order**. Each key of a block on the device page (inputs, sound, menus …) and of the device's favourites gets small arrows; a tap moves it one place left or right inside its block (the first key has no left arrow, the last no right arrow). Stored per device and profile; keys the device learns later come last. The order of the favourites also applies to them in the activities. Fixed layouts (cross, volume, numbers, power, Fire TV keys, keyboard) keep their places.

### Changed
- **TV picture, Main colour and Picture available are always there** for every linked LG Netcast TV, also while the picture is switched off (then *unknown* / *off*), so automations can refer to them at any time. They go only when the link of the TV is removed.
- The section **Technical** on the device page of the card is gone; it now points to the device in Home Assistant. A card that is still open with old values no longer overwrites what was set on the entities.

## 0.26.0

### Added
- **Hide whole key groups per device.** In the favourites editor, mode *Hide keys*, the device page now lists the key groups of the device: cross, Back / Home / Menu, volume, channel, playback and colour keys. A hidden group disappears on the device page and in every activity where this device has that role, and the space is used by the rest. Useful for self-learned infrared devices where Harmony adds up/down or stop keys that do nothing. Per device (not per activity); tap again to bring a group back.

### Changed
- **Fire TV media bar replaces the playback row.** When the media player of an activity is a Fire TV / Android TV over ADB, the bar is shown even without title or position and takes the place of the playback row under the cross: one row with -30 / -10 s, play, pause, stop and +10 / +30 s. Without an assigned player, with *Show media bar* off or while the player is not reachable, the old row stays.
- **Settings rows of the device and activity symbols** follow the same layout as all other settings rows: on narrow cards the name above and the choice below in full width, on wide cards side by side.
- README screenshots renewed with English example data and the current interface (media bar, Fire TV keys, all effect skins).

### Fixed
- **Keys that kept repeating.** Holding a key repeats it; if the card was redrawn while the finger was still down (for example because a state changed), the release could get lost and the key went on sending (and vibrating) until the app was closed. A held key now stops on every release anywhere on the page, when the app is hidden, and after about 20 seconds at most.

## 0.25.0

### Added
- **Media bar in an activity.** Pick **one media player per activity** yourself (Settings > Activities > *Media player*; nothing is chosen automatically, players of the hub's room are offered first, then the others). While the activity runs, a bar below the keys shows what the player can do and leaves out everything else: title and app, a progress bar with the time as one text *elapsed / total* (inside the bar on wide cards, below it on narrow ones), play / pause / stop and jumps of **-30, -10, +10, +30 seconds**. The progress counts on every second by itself and can be dragged where the player supports seeking. The layout follows what the player is able to do (remembered), not whether it is playing or off, so nothing jumps. A switch *Show media bar* per activity hides it. Players that can seek jump by seeking; a **Fire TV** (no seeking) jumps with fast-forward / rewind key presses over ADB (depends on the app) and shows the bar only when it reports a title or position, because its remote has the same keys already. New websocket command `harmony_deck/media/control`, same user rights as the volume slider, only for the player of the running activity. Look and feel for all 15 skins.
- **Fire TV activities get their keys by themselves.** In an activity with a linked Fire TV, a row under the cross offers **Search** and **Settings**, and **Back / Home / Menu** when the cross of the activity belongs to another device (Harmony or the Fire TV's own pills show them otherwise). Keys already shown, hidden keys and the Fire TV model are respected.

## 0.24.1

### Added
- **Remember the view.** Coming back to the card (for example after switching apps on a phone or tablet) it opens the room, Activities/Devices, the chosen device, the folded header and the scroll position you left, per browser. After a time without use (setting *Remember the view* in Settings > Behaviour: off, 30 minutes, **2 hours** by default, 6 hours), or when an activity was changed elsewhere meanwhile, the card starts as before and jumps to the running activity. Windows such as settings, actions or the lock are never reopened.

### Changed
- **LG Netcast values on the device page of the card.** The volume timings (gap between steps, corrections, longest wait) and the optional **TV picture** (switch, new picture on change or every few seconds, poll gap, time without picture) are no longer in the options of the integration. They sit in the section **Technical** of the device page of each LG Netcast TV (Settings > Network control > cog of the TV), stored with the link of that TV. Values set in 0.24.0 (and the global ones of 0.23.6) are taken over until you change them. The *Configure* dialog of the integration is gone. Switching the TV picture on or off adds or removes its entities at once, without a restart.
- README, README.de and README.ru: all effect skins are named, install steps for the Marketplace (HACS is built into Home Assistant 2026.11).

## 0.24.0

### Added
- **TV picture and main colour for LG Netcast TVs (optional, per device).** Switch it on in the options of the integration (Settings > Devices & services > Harmony Deck > Configure > pick the TV > *TV picture*). It adds three entities to the TV's network device: **TV picture** (image), **Main colour** (sensor: `#rrggbb`, attributes `rgb_color`, `hs_color`, `brightness`; for coloured lamps in an automation) and **Picture available** (binary sensor). The picture comes from the media player itself (its `entity_picture`), so there is no extra connection to the TV and no token is stored. A new picture is fetched either **when the player reports one** (default) or **every few seconds** (poll gap 1 to 10 s, default 2 s). Without a picture for longer than the set time (default 10 s) *Picture available* goes off and the main colour becomes *unknown*; until then the colour keeps its last value, so short gaps do not make lamps jump. The colour is smoothed against flicker and prefers frequent, coloured areas over black bars.

### Changed
- **Options per device.** The LG Netcast timings (gap between steps, corrections, wait) are now set **per TV** in the options of the integration: first pick the TV, then its values. Values of the earlier global dialog are used as long as a TV has none of its own. Default gap is now **100 ms** (was 150 ms).
- **Volume on LG Netcast waits until the level settles.** After the last step the TV's level is read about every half second until it stays the same (at most the set wait), and only then are missing steps sent. A fixed wait could read a level the TV had not reached yet and overshoot with short gaps.

## 0.23.7

### Fixed
- **HA log warning "calls async_write_ha_state from a thread other than the event loop"** (sensor *Interventions today*, reset at midnight): the midnight update now runs in the event loop.

## 0.23.6

### Added
- **Options of the integration** (Settings > Devices & services > Harmony Deck > Configure), section **LG Netcast**: gap between two volume steps (default 150 ms), number of corrections (default 3) and wait before the check (default 2.5 s). They only apply to TVs of the HA integration *LG Netcast*; the card does not need them.

### Changed
- **Volume slider of an LG Netcast TV** stays on the chosen level after release until the TV reports it (or the time the integration expects for the steps and checks is over), instead of jumping back to an intermediate value.

### Removed
- **Card setting *Slider step*** (from 0.23.4): it had no effect on the speed; the timings are now options of the integration.

## 0.23.5

### Fixed
- **Volume on LG Netcast reaches the target.** Each step now waits for the TV's answer (sent too fast, the TV dropped some), and about 2.5 seconds after the last step the card reads the real level again and sends the missing steps (up to five corrections). A new slider position stops a correction that is still running.
- **Hint text was invisible in Terminal, Nostromo and Nixie** (only the prompt sign or the tube number showed): the hint is now its own element in every skin.

### Changed
- **Lock marks in the skin's colour:** green in Terminal, amber in Nostromo, brass in Tube radio. In Nixie a locked activity has a dark tube and a small brass lock, so it can be told apart.
- **Security card chips:** square like the keys in Terminal, Nostromo and Thermal (Thermal: the chosen one is a heat spot); in Glass the whole plate lights up; in Clay they are clay bubbles, a chosen one coral.
- **Clay: Activities / Devices switch:** the chosen side is written in coral.

## 0.23.4

### Added
- **Slider step for TVs with volume steps** (Settings > Behaviour, 1 / 2 / 5): LG Netcast only knows "one level louder / quieter". The volume slider now sends the missing steps one after the other without waiting for each answer, shows the target at once, and moves in the chosen step size. A newer level replaces the steps still to come.
- **Thermal: soft heat spots.** An active activity, key or device is one irregular heat spot (hot core, yellow, green, teal edge) instead of a filled area, a bit different for every tile. Pressing flares the spot up, then it shrinks and cools down (green, teal). Unavailable things are cold blue, locked ones darker violet. Of the selected devices, the one of the running activity is red-yellow and the one that is only opened orange. The three heat dots are invisible when not selected and fly in from outside to the triangle (not with *reduce motion*).
- **Hint bubbles in the skin's own look** (locked, unavailable, hold hints): sand in Pebble, glass plate, terminal and amber fields and so on instead of a black square.
- **Glass:** Fire TV app keys at rest are a weakly tinted dark glass with dim text, lit from behind when the app runs or the key is pressed; unavailable keys show a fine crack in the glass, locked ones the same crack on a darker plate (no lock symbol).

### Changed
- **Narrow phones (card under about 420 px):** the room row shows only the active room next to the tools; tapping it swaps the tools for all rooms.
- **Device page:** no device name and no close button any more; tapping the selected device again deselects it. The slim link "Active in <activity>" stays for a device of the running activity.
- **Settings rows:** on narrow cards the label sits above the control, on wide cards the controls form one fixed column.
- **Security card:** follows a changed look at once (also when the tab comes back); chips are selected as a whole plate in Glass, Clay and the effect skins, Clay chips are bubbles.
- **Settings > Hub:** the tab text names the switch for writing requests to the HA log.
- **Pebble:** no fine repeating streaks on the TV-direct stones, the list in the profile menu no longer cuts its shadows, the selected Activities / Devices stone keeps its coloured symbol.

## 0.23.3

### Changed
- **Pebble: room bar** has room for the shadows, they are no longer cut off; the selected room is a wet stone with droplets.
- **Pebble: Activities / Devices switch:** the symbols are coloured like the other painted symbols (grey only with *Painted: Off*).
- **Pebble: pop-up menus and the profile window:** the stones differ in shape, tilt and size; small buttons such as the gear of the network control are stones too (not flat grey).
- **Info area:** network devices show the entity name and the last activity, like the hubs.
- **Setting *Background fills the view*** moved from Behaviour to Look.

## 0.23.2

### Changed
- **Pebble: sand everywhere.** Settings, Info, help window, pop-up menus, dropdowns and fields are sand with brown text; no dark windows, black rings or black borders any more. Header lines (Info / Settings / Profile) are white on the ground.
- **Pebble: eight clearly different stone shapes** (fat and slim ends, slanted tips), also for the Fire TV app stones (no rectangles any more), settings tabs, room tabs and small buttons.
- **Pebble: painting follows the setting *Painted* everywhere:** rooms, header buttons, settings tabs and the other small stones are painted in colour (or not, per option); the active stone keeps its colour and gets droplets.
- **Pebble: badges are clear water drops** (counter at the gear, brand badges of the apps).
- **Pebble: no lock symbol in the sand imprint** of a locked thing (the lock above and the tooltip explain it).
- **Security card legend** shows real sample chips of the skin instead of the words "bright / dimmed".

### Added
- **Setting *Background fills the view*** (Behaviour, all skins, default off): the card fills the full height of the view so the background does not stop halfway.

### Fixed
- Pebble: On/Off keys I and O of a device had lost their stones.

## 0.23.1

### Changed
- **Pebble: Caribbean look.** The new default background is bright turquoise with a sandy beach at the bottom (Caribbean); Aquamarine, Lagoon and Dark teal remain selectable (the old slate / anthracite / river bed backgrounds are gone, stored values map to the new ones). Text on the ground is white.
- **Pebble: sand hollows.** Everything carved in (unavailable stones, d-pad hollow, status line, panels, fields, pop-up) is now a sand-coloured imprint with brown engraved text instead of dark grey.
- **Pebble: volume and switches.** The groove is sand, the water is Caribbean turquoise and runs exactly up to the pebble (no straight edge). Switches and the power knob work the same; the pebbles are uneven, not round.
- **Pebble: direct TV stones** are painted with brush strokes with small gaps where the grey stone shows through; the 3D shape of the stone is kept.
- **Pebble: long stones** are less symmetric (a fatter and a slimmer end).
- **Pebble device page:** On/Off (I, O, Toggle) is one full-width row of three stones; the Activities / Devices switch is two stones (the active one wet with droplets); devices are painted like activities; no frame round the status area and no clipped shadows at the page edge.
- **Selectable chips in the security card** (allowed activities, apps, devices, days) no longer have a pill of their own: the chip itself changes between *selected* and *not selected* in the style of the device tiles of each skin, without a check mark.

### Added
- **Setting *Paint flaws* (Pebble):** Clean, Light (default) or Strong: how much of the grey stone shows through painted symbols, names and brush strokes. Default is lighter than 0.23.0.

## 0.23.0

### Added
- **Pebble is a skin of its own now.** Grey river stones with irregular, slightly different shapes and small flaws on a dark water-teal ground. Pressing sinks the stone and leaves it wet for a second; the running activity and selected things are wet stones with clear droplets; things that belong to the running activity have a teal foot; unavailable things are carved into the stone. The d-pad lies as five pebbles in a round hollow, the status line, panels and fields are carved hollows. Volume is calm water in a groove with a grey pebble as the feeler, the Yes/No switch is a groove with a pebble (Yes = water in the groove, the stone stays dry). Symbols are painted in function colours (cream for most keys, green play, yellow pause, red stop/power/mute, blue info), small lettering is engraved. The Fire TV app keys are whole painted stones in the app colour, a droplet marks the running app.
- **Setting *Painted* (Pebble):** Off, A one colour (default), B rainbow, C painted pictures: activity names and headings are painted, with C the pictogram of the activity is large and painted and the name is engraved below it.
- **Setting *Background* (Pebble):** dark teal (default), slate, warm anthracite, river bed.
- **Info area:** network devices are folded lines like the hubs (state dot, symbol, name, platform); unfolded they list platform, address, state, capabilities and hub. The Info area has only one button (Close), no Done/Cancel any more.

### Changed
- **Hold to switch off:** no ring round the symbol any more. The whole key turns red step by step until it fires (standard looks, Glass: the backlight grows red, Clay: the whole bubble turns coral). Glass fires with a full red glow.
- **Hold to start or stop an activity:** no rising bar any more. The whole tile tints softly (Glass: the backlight grows, Clay: the bubble turns coral) until it is fully on.

## 0.22.0

### Added
- **Request log:** new setting *Log requests to hubs and network devices* (off by default). When on, every command sent to a hub or a linked network device and every state change of them (for example a hub going unavailable) is written with the time into the normal Home Assistant log, logger `custom_components.harmony_deck.traffic`. Meant for finding out why a hub drops off the WiFi; switch it off afterwards.

### Changed
- **Fire TV badge:** no black plate or frame any more. In Terminal, Tube radio, Thermal, Nixie, Nostromo, Glass and Clay it is just the symbol in the skin's colour with a glow, laid over the room symbol.
- **Header symbols (Terminal, Thermal, Nixie, Nostromo):** profile, help, gear and room tools are round without plate and frame. Thermal and Nostromo transport keys have no outline.
- **Glass:** the Fire TV app keys are glass plates lit from behind in the colour of the app; the running app glows brighter and a light sweep runs over it.
- **Clay:** app keys are glossy bubbles in the app colour (the running one glows and wobbles once). The volume bar is a bubble that fills from light salmon to red with the level. Lettering in dents (unavailable keys) is imprinted. Devices of the running activity keep dark lettering with a pink symbol, the chosen device looks like the chosen activity (coral bubble).

### Fixed
- Home Assistant deprecation warnings: devices now point to their parent with `via_device_id` and the Fire TV device lookup no longer uses `async_get_device` (the old calls stop working in Home Assistant 2027.8.0).

## 0.21.0

Aligns all own skins (Terminal, Radio, Thermal, Nixie, Nostromo, Glass, Clay) and the security card with the skin model. The classic looks are unchanged.

### Changed
- **Profile window:** only one profile can be chosen; the chosen row is filled completely in the selection style of the skin, no check marks any more. The profile rows in the editor use the same tint.
- **Clay:** help and info windows are opaque, primary buttons (Done, Rename, Turn all on, Add) are coral, the chosen profile is coral, windows and icons have readable contrast.
- **Glass:** the profile window, check boxes and small text buttons use the lit plates; primary buttons are lit green plates.
- **Thermal:** the edit header has a dark plate, so the tool symbols stay readable.
- **Security card:** checked in every own skin at 320 to 1150 px width in German, English and Russian; no layout gaps found.

Includes 0.20.2.

## 0.20.2

### Changed
- **Glass, light style:** *Text lights* (B) now lets the lettering glow in the function colour (green, blue, red, violet) with a halo of the same colour, *Mix* (C) has light lettering with a coloured halo, *Plate lights* (A) lights the plate. In 0.20.1 B and C showed white lettering.
- **Glass, halo:** the halo around lit plates is larger and brighter.
- **Glass, volume:** the lamps are a little calmer, unlit lamps are no longer drawn (no dark dots).
- **Glass, colours:** headings and accents are a light lilac instead of amber, amber stays for hints. Primary buttons (Done, Rename, Turn all on, Add) are lit green plates.
- **Glass, Activities/Devices switch:** two plates instead of a slider, the chosen one lights.
- **Glass, windows:** hints, info and help windows are opaque, keys behind no longer shine through.

### Added
- **Glass: colour per activity (setting, off by default):** each activity gets its own colour (violet, cyan, magenta, orange, indigo; green, blue, red and amber stay reserved), the devices of the running activity glow in that colour.

## 0.20.1

### Changed
- **Glass look reworked after the first device test:** black background by default; new setting *Background* (black, black with fine carbon texture, aluminium, circuit board). Plates are half transparent with a light edge on top; a lamp sits behind each plate and lights it from an uneven spot. Running = violet, hints = amber; green, blue and red stay for the function keys. One rule for every plate (activities, devices, room tabs, settings tabs): rest, belongs to the running activity (weakly lit), selected (bright, white lettering with a halo). No squares, dots or frames any more, the selection is shown by light only. After a key is released the light fades out over about one second (not with reduced motion). Yes/No switch and power plate have no symbol, only the red or green plate. The volume slider is ten lamps behind the glass with soft overlapping halos. Settings, selects, inputs, tabs, profile window, info tables, help and badges are square plates in the same style.
- **Clay look:** the red dot on device tiles is gone (the pink rim says it, the shown device is a full coral bubble); the selected room tab bubble is no longer clipped; settings, profile window, info tables and help are dents, fields are dents, tabs and buttons are bubbles.
- **Skin checklist:** `docs/SKIN_CHECKLIST.md` now covers settings, profile window, hints, info tables, badges, security card, devices of several activities, key feedback and contrast. QA also cycles the Glass background.

## 0.20.0

### Added
- **Glass skin (new look):** dark acrylic plates with square corners that light from behind. Every key lights in its function colour when pressed (green = OK / play, blue = navigation, red = off / stop), a running activity glows in amber. Three light styles in the settings (*Light style*): *Plate lights* (the whole plate glows), *Text lights* (dark plate, lettering glows with a halo) and *Mix* (default: half-tinted plate, light lettering with a halo). Hold ("all off") brightens the whole plate from within. On the device page, devices of the running activity are green with one square, the shown device is blue with a white frame and three squares. The Yes/No switch is a plate that turns red or green (no sliding), a device with a known power state gets one plate for On/Off, hint lines light in the colour of the message, and a volume slider is a plate whose colour runs from quiet green to loud red. Replaces the old frosted-glass look under the same name.
- **Clay skin (Knetmasse) rebuilt:** keys and tiles are puffy bubbles that squash when pressed and spring back; a running activity is a coral bubble with one jelly wobble when it appears; unavailable things are deep dents. The switch has a dent track with a bubble that travels and turns coral, the volume slider fills only the dent (light salmon to red by position), the room tabs are bubbles, hints sit in a big dent with bubbles inside. On the device page, devices of the running activity carry a soft pink rim and wobble once, a little staggered. A device with a known power state gets the dent switch too. Look options that no longer apply (key style, tile style, coloured icons, glow) are hidden for this skin.
- **Security card:** uses the same skin choice as the main card (card YAML, then the skin of the room shown, then the shared skin), so the individual skins and the new Glass light style show there too. Old skin names are mapped as in the main card.

### Changed
- **Nixie:** the app keys of the Fire TV are graphite with a dim amber legend, without brand colours; a running app glows amber.
- **Thermal:** keys that show only an icon no longer appear as blank plates on the keyboard; the hold dots light in the order 1-2-3 while you hold.
- Hint: the setting "Blur off" for the old frosted glass is gone with the new Glass look.

## 0.19.1

### Added
- **"Should be off" per device:** on the page of a linked network device a choice "When it should be off": *Report* (as before), *Just a note* (listed in the gear window without warning colour, count or fix button; the sensor "Differences" does not count it) or *Don't check*.

### Changed
- **Nostromo:** dark text and icons on every amber surface (Done button, hint buttons, "Switch everything off", the room tab's icon, the active side of the Activities/Devices switch). Before, they were amber on amber and could not be seen.
- **Nixie:** the lit tube (running activity or selected device) stays dark with an orange digit and name even if an old "fill" active style is stored; before it could turn orange with orange text.
- **Terminal:** the red confirm button (e.g. delete a profile) has dark text instead of white on bright green.
- **Thermal:** a device that belongs to the running activity shows one heat dot, the selected device three, as in the activity tiles. Long names with a hyphen or space ("Panasonic-Mini-System") are split into two larger lines instead of one tiny one.
- **Fire TV badge on the room tab** (not reachable) is a readable dashed badge in Thermal, Nostromo, Terminal, Tube radio and Nixie, no longer a dark square.
- **Fewer "should be off but is on":** for 60 seconds after an activity change this difference is not reported (Harmony is still switching devices off; the card and the sensor check again once the minute is over). "Should be on" and wrong inputs are reported as before.
- **Home screen counts as off:** a Fire TV / Android TV player that is idle on its home screen or screensaver (e.g. woken by HDMI-CEC), or in standby, no longer counts as "on" when it should be off.

## 0.19.0

### Added
- **Quiet hub errors:** when a Harmony hub drops the connection ("connection lost"), the card no longer shows Home Assistant's red error. Commands are retried in the background (queued per hub, in order); if the hub stays away, one calm hint appears in the card ("Hub not reachable right now, still trying") and disappears when it answers again.
- **Nixie:** the keys are graphite rectangles with a chrome edge, placed in the grid. Keys that are sent directly (Fire TV over ADB) have a dim glowing legend, a pressed or active key glows bright. Devices with a known power state show a toggle switch (lamp, hex nut, lever) instead of On/Off/Toggle. Tubes, digits and the frames of activities follow the same chrome look.

### Changed
- **Thermal:** thicker segment letters, and Cyrillic (Russian) names are drawn in the segment font too.
- **Lock mark** follows the skin colours (Thermal, Nostromo, Terminal, Tube radio, Nixie).

## 0.18.2

### Fixed
- **Nixie and Tube radio:** the bottom corners of the last row of tiles were cut off. The tile area clipped its content with the large tile radius; it no longer does and has a little space below for the shadow.

## 0.18.1

### Changed
- **One entry "Colour scheme":** the plain colour variants (Dark, Light, Catppuccin, Nord, Synthwave, Paper) are now one skin in the picker with a second dropdown "Palette". Stored skin keys are unchanged, nothing to migrate.
- **One look field:** the second "Skin for this room" dropdown is gone. The skin dropdown stays one; a switch "Only for this room" decides whether the choice applies to this room or to all.
- **Fields follow the skin:** the effect skins (Terminal, Tube radio, Thermal, Nixie, Nostromo) no longer show coloured icons, tile style, running-activity style, key shape and glow, because they define these themselves.

### Added
- **Thermal: cool-down effect:** a pressed key or tile lights up white-yellow and then cools down slowly (about 1.8 s), like residual heat. Not with "reduce motion".
- **Badges follow the skin:** the Fire TV dot at the room icon and the count at the gear are angular heat-coloured tags in Thermal, angular green in Terminal, angular amber in Nostromo and small brass buttons in Tube radio and Nixie.

### Fixed
- **Thermal:** segment letters now cover every short text (the segmented Activities/Devices switch and long names were skipped before, umlauts included), the space between words is wider, and a pressed key or tile flashes in heat colours (visual feedback).
- **Nixie:** tubes keep their tube shape in every layout (the bottom corners were cut by another rule).

## 0.18.0

### Added
- **Skin per room (optional):** Settings › Look › "Skin for this room" lets every room (hub) have its own skin, so you see at a glance which room you are in. The default is "Same as default" (nothing changes). A skin set in the card's YAML still wins. Stored per room in the new integration setting `roomSkins`.
- **Fade between rooms:** when the next room has another skin, the card fades out (0.15 s), switches and fades in. With "reduce motion" in the system the switch is immediate.

## 0.17.0

### Added
- **Skin Thermal (Wärmebild):** heat-vision look: violet-blue night with soft heat colours (blue, teal, green, yellow, orange, red), short names in angular 14-segment letters (up to 12 characters, longer names keep the normal font), running activity red with three red dots in a triangle, part of the activity in orange, free ones cool teal, volume as a heat bar, "hold to switch off" as a target lock (the three dots light one after the other, then a white flash).
- **Skin Nixie:** dark wood, activities and devices as number tubes with glowing digits, brass toggle switches (hex nut, chrome lever wide at the tip, a lamp that is always visible: bright when on, dim red when off), pressed brass keys.
- **Skin Nostromo:** amber monochrome ship computer without screen flicker: blinking block cursor behind the running activity, typing effect when switching, ASCII-style hold bar, very faint refresh line and afterglow.
- **Settings follow the skin:** options that a skin does not use are hidden (for example "Coloured icons" and the key shape in the effect skins).
- `docs/SKIN_CHECKLIST.md`: elements every skin mock must show (direct keys, state keys, volume slider, switches, segment switch, power knob, hold effect, markings, window, tabs).

### Changed
- **Fewer plain skins:** "Remote" and "Device" are now one skin, **Dark**. A saved "Remote" or "Device" is switched to Dark automatically (the integration keeps the old value, the card maps it).
- **Tube radio:** an active direct key of the Fire TV (for example Standby) is now a pressed brass key with a border like the other keys (app keys stay dark glass).

### Notes
- Not yet tested on real hardware. The segment letters are drawn by the card (no font file).

## 0.16.3

### Fixed
- **"Switch a running activity by holding" was lost:** the integration did not store this setting (it was missing in its list of keys), so it was gone after a reload. A test now checks that every switch of the card settings is stored.
- **The card jumped to the top** once after pressing a key: a redraw because of a changed device state did not keep the scroll position. Every redraw keeps it now (except the deliberate jump to the remote).
- **Fire TV in standby or screensaver:** the first direct key or app only woke the device and nothing else happened. The card now sends "Wake" first, waits a moment and then sends the key; starting an activity wakes a sleeping linked Fire TV first as well.

### Changed
- **Tube radio:** the settings switch is smaller and has no dark dot in either state; inactive activity tiles are dark glass with a visible grille; devices of the running activity glow inside the glass instead of around it.
- **Terminal:** devices of the running activity pulse inside the tile (phosphor glow), no glow outside.

### Notes
- Not yet tested on real hardware.

## 0.16.2

### Added
- **Key assignment table** in the Info area: for the running activity it lists per device which keys go straight to the device and which over Harmony ("Switching on always goes over Harmony"). **Network devices** are a table too (device, platform, address, state, capabilities); on a narrow screen each device becomes a card with labelled lines.
- **Help (lifebuoy):** the power key of a device that is switched off directly over the network carries a small network symbol, with a legend.
- **Version hint:** when the card in the browser is older than the integration the gear shows a hint with a Reload button.

### Changed
- **One window for everything:** gear, help and profile open in the same frame (title, close cross, same position and width, long content scrolls inside). Only one is open at a time: the same symbol closes it, another symbol switches to it. The profile is a list in this window instead of the system drop-down.
- **Room tabs:** the selected room shows its full name ("Living room"), the others the first word ("Upstairs"), so the tool symbols no longer cover tabs.
- **Tube radio:** settings switches are round brass buttons to press (pressed in with an amber ring = on); the dial shows the activity name below the scale; keys without a state glow around the edge while pressed; clearly visible flicker of the devices of the running activity, also in Terminal (green).
- The "Direct" block of a device stays open when you press one of its keys.

### Fixed
- **Device state did not update** while Harmony considered the device inactive (two activities, e.g. Fire TV with TV and Fire TV device): the card now watches every linked player of the hub (state, source, mute, app), not only those of the running activity. This also fixes Mute and the power switch showing stale states.

### Notes
- Not yet tested on real hardware. If the surface does not change after an update, reload the page (hard reload); from this version on the card tells you when it is older than the integration.

## 0.16.1

### Added
- **Info is its own area** (gear window › Info, like Favourites and Actions); the tab "Info" is gone from Settings. It lists the hubs, the **network devices** linked to a Harmony device (platform, address for administrators, state, capabilities), the status symbols, explanations and raw data.
- **Cube remote: key "TV on/off"** (infrared power key of the Cube remote, switches the TV) next to Standby and Wake, in all skins. Shown only for the Cube model.
- **Capabilities of every linked device** in one list, also on the Fire TV settings page.

### Changed
- **Direct commands when the device is reachable:** Off goes straight to the player (media_player), On always over Harmony (the device may sleep or be in WLAN standby). Mute, Play, Pause and Stop go direct too when the player reports the capability, volume only with "Volume directly"; otherwise Harmony as before.
- **Tube radio:** the device switch flips at once and shows a pulsing lamp until the device confirms; the dial shows only the running activity; settings switches are sunken brass buttons with a lamp; state keys with a thin dark rim and a faint light lower edge, Fire TV app keys always dark glass with dim letters (the running app glows), Mute pressed with an amber ring; hold to start an activity heats the key up to white-hot.
- **Terminal:** hold to start an activity fills the tile with a lighter green; state keys are green blocks.
- **Flicker** of lamps and tiles is slower and smooth (7 to 10 s), only slightly dimmed; Terminal stays green, tube radio amber.
- **All other skins:** keys with a known state (Mute, Play/Pause, Standby, app) show as pressed keys.
- **Skins are modular:** logic files no longer name a skin; they ask for traits (`shared/skin-traits.js`: power knob, key hold time, dial, glass). Power state and direct routing moved to `deck/device-state.js`. A test fails when a logic file compares a skin name.

### Fixed
- Mute state was not drawn: the card did not redraw when only the mute state of a linked player changed.

### Notes
- Not yet tested on real hardware.

## 0.16.0

### Changed
- **Gear instead of the info button; hints get a fixed place.** The gear sits at the right of the room tab row. At rest it opens the entries (Settings, Favourites, Actions, Info). When something needs attention it takes the colour of the most serious hint (red error, orange difference, blue notice), pulses until seen and shows the count; its window lists the hints with their action on top and the entries below. The window lies over the card, so the remote never moves. The "Fire TV runs, Harmony is on …" bar under the switch and the target/actual box in the device list moved into this window.
- **Technical hub data** (IP, firmware, MAC, counts, entity, with Copy) moved to Settings › Info › Hubs, one folded entry per hub (a hub that is down opens by itself).
- **Rooms in the tabs:** the room (area) of the hub when it has one, else its name; a name set in Settings still wins.
- **Look list:** Terminal and Tube radio come right after Homebase.
- **Terminal:** hold to switch off fills the tile from black to green, then it shrinks to a line (the segment bar is gone); devices in the running activity flicker faintly instead of showing a dot; the "OFF" word in the off tile is gone; lists (look, profile) in the screen's style.
- **Tube radio:** On/Off of a device is a sunken brass button with an orange lamp behind it when the state is known from the linked player, otherwise two short keys I and O (no German words); On/Off and Toggle share one row. Keys with a state (selected source, running app, favourites) are dark glass behind a grille with orange lit letters. Lamps and running tiles flicker faintly (off with "reduce motion"). The magic eye is amber. The dial shows the room, the needle sits at the running activity and its name stands next to it. Lists, gear and window follow the look.

### Fixed
- The tab "Network control" in Settings opens on its overview again after leaving the settings (it stayed on the last device page).
- The collapsed header no longer sticks: in views with tabs its offset below the Home Assistant bar was wrong and pushed it over the keys.
- Fire TV settings no longer list the coloured keys (they are no property of the Fire TV). An existing assignment keeps working.

### Notes
- Not yet tested on real hardware.

## 0.15.5

### Fixed
- **Tube radio: the On/Off switch of a device did nothing** (Toggle worked). The switch "clicked" the hidden On/Off key, but keys send when they are pressed down, so the click never reached them. The switch now sends the command itself (with a test).
- The tube radio switch had German labels (AN/AUS) in every language; it now has a lamp instead of text.

### Changed
- **Status line shows only what runs:** one chip each for the running Harmony activity, the Fire TV (app badge, pause, standby) and every linked network device that is on, with its source ("LG TV · HDMI 1"; tap opens the device). Everything off = no chips. Nothing is shown for "off" or "unknown" any more.
- **Tools moved up:** lock, profile, help, info and the collapse arrow sit at the right of the room tab row, apart from the device controls.
- **Collapsed header** is one text line ("Bluray · Fire TV Netflix · LG TV HDMI 1", or "all off" in muted colour), without the room name (the tabs already show it).
- **Mute inside the volume rocker** (all skins): between + and -, or under the slider; both rockers (volume, program) now have the same height. Mute shows as active while the linked player reports muted.
- **Terminal:** green throughout (device On/Off keys, the off tile shows "OFF", Fire TV direct app keys and app badges in Pip-Boy style without brand colours); the tool icons have no frame, active = brighter glow; the vertical volume slider is an LED meter (all blocks dim, the set level bright, no extra thumb); Mute active = green block.
- **Tube radio:** On/Off switch with a pilot lamp (green glowing = on, red = off) and no text; the vertical volume is a straight rail with a scale of tick marks; Mute is a round brass button (raised = sound, pressed in = muted); keys with a state (selected source, favourites, Mute) are pressed in while active, other keys go down on a tap (about 120 ms); every running device in the status line has a green pilot lamp. Lamps stay for the tiles.
- On narrow cards only the selected room tab shows its name, so all rooms stay reachable next to the tools.

### Notes
- Not yet tested on real hardware.

## 0.15.4

### Fixed
- **Fire TV keys stopped working after linking the Fire TV in Network control** (arrows, OK, Home went via Harmony although "ADB directly" was set). Linking created an empty Fire TV settings block on the link, and the card (and the integration's lock logic) took that block and ignored the existing settings (ADB preference, model, IR volume, hidden apps, package names). Now the existing settings of the same player move onto the new link, and an empty block never hides them. A different player in the old place does not leak in.
- Terminal: the icon of the switch-off tile sits in the middle again.

### Changed
- **Hold effects per skin** (switch off, locked tiles, actions with hold): Terminal fills the whole tile with green blocks from left to right and shrinks to a line when it fires; the red power symbols are green now. Tube radio: the lamp heats up from dark through orange to red while held and goes out with a faint afterglow. Other skins keep the ring.
- Settings always open on the first tab (Appearance), except via a shortcut that names a tab (before, the last tab was kept).

*0.15.3 is included:* capability sensors, collapsed header fix, readable radio buttons, skin polish, "ADB directly" preselected for new Fire TV setups.

### Notes
- Not yet tested on real hardware.

## 0.15.3

### Fixed
- **Collapsed header covered the first row of keys (tablet).** The bar now sticks below the Home Assistant bar only while the page is scrolled; at the top it stays in its place.
- **Tube radio:** the buttons of the device pages (Network control: Read again, On/Off, Mute, sources) and "Settings / Favourites / Actions" were dark on dark or light on light; they are now brass buttons with dark text.

### Changed
- **Terminal:** switches are a lit slider on black (left = dim, right = glowing green); the vertical volume slider is a column of green blocks like the horizontal one; the small buttons in the status line (pause, power) have no green frame.
- **Tube radio:** toggle switches are horizontal (lever left = off, right = on); the vertical volume slider has the amber fill and brass knob.
- **Fire TV:** "ADB directly" is the preselected way for the shared keys in a new setup, with a note that keys via Harmony can arrive late or not at all (the hub sends infrared or Bluetooth). Existing settings are not changed.
- The volume slider asks the integration again a little sooner after a change of activity or player state.

### Added
- **One diagnostic sensor per capability** (yes / no) on the "Name (Network)" device, so the capabilities can be read on the Home Assistant device page. They are disabled by default; enable the ones you want.

### Notes
- Not yet tested on real hardware.


## 0.15.2

### Changed (skins, card only)
- **Tube radio:** every tile (activities, devices) is now a pilot lamp under a wire grille: unlit = dark amber glass, running or selected = glowing. The On/Off switch is a real toggle (brass nut, chrome lever, AN above / AUS below). The Activities/Devices switch is a bakelite rocker plate that slides over. The horizontal volume slider is a wedge from small to big with a brass knob. Keyboard keys are round, like typewriter keys.
- **Terminal:** "active" now looks the same everywhere: green block with dark text for the running activity, the selected device, the active tab and active keys. Switches are hollow when off and filled when on. The Activities/Devices switch is a block that jumps over, the volume slider is a bar of green blocks.

### Notes
- Not yet tested on real hardware. The vertical volume slider keeps its simple look in both skins.


## 0.15.1

### Fixed
- **Slider and inputs were missing when the TV was off at the start.** The integration now remembers capabilities and the source list of each linked player (also across restarts) and reads them again whenever the player changes (for example switched on). The volume slider asks again when the player's state changes. A greyed note "last seen" marks remembered values.
- **Sensor "Capabilities": all capabilities are visible.** One attribute per capability with a fixed key and a name translated by Home Assistant (yes/no), plus `count`. The state stays short ("7 of 10").
- **Tube radio:** dark text on the light buttons in Settings and Favourites; On/Off of a device as a toggle switch (lever up = on, state taken from the linked player).

### Added
- **Device page: list of all capabilities** ("Capabilities: 7 of 10", remembered ones marked "last seen") and the button **Read again**: forgets the remembered values and reads capabilities and inputs from the device now (administrators; best with the device switched on). Useful to compare two devices of the same kind.

### Notes
- Not yet tested on real hardware. Whether the attribute list shows in the Home Assistant dialog could be checked in tests only, not in the real interface.

## 0.15.0

### Added
- **Two effect skins: Terminal and Tube radio** (Settings › Appearance › Look). Terminal: green phosphor glass with a dark bezel, scanlines, snow, a rolling bar, a torn band and now and then a flicker; angular keys, the cross with cut corners and a square OK, activities as list lines with the running one inverted, rectangular switches. Tube radio: wood and brass, the running activity as a glass pilot lamp with a wire grille, a lamp bulb in the status field, a dial with a needle and a **magic eye** that follows the volume of the linked player (half open without one), brass toggle switches (lever up = on). The effects only lie over the card, taps and text are not touched, and the animations stop when the system asks for reduced motion.
- **Volume slider in the device view.** Every device linked in Network control with "Set volume directly" on gets the slider there too (before only the volume device of the running activity), whatever activity runs. Same rules: held to the volume limit by the integration, for every user, also while the lock is on (like the volume keys). New command `direct/volume` takes an optional `device`; `direct/sliders` now answers `{hub: {activity, devices}}`.

### Notes
- Not yet tested on real hardware. The tests cover the rules of the integration and the card (slider in both views, both skins in the quality run).

## 0.14.0

### Added
- **Volume slider instead of +/-.** When the volume device of the running activity is linked in Network control with "Set volume directly" switched on and the player can take a level, the remote shows a slider instead of the two volume keys (mute stays). While you move it the level is sent about every 300 ms (only if it changed) and the final level on release; device updates are ignored while you drag and followed again right after. If the integration cannot take it (any more) the card goes back to +/- by itself.
- **LG Netcast** (which reacts slowly) sets the level only on release; the device page says so.

### Changed
- **The integration decides, for every user.** New commands `direct/sliders` and `direct/volume`: only the volume device of the running activity, only with "Set volume directly" on, always held to the volume limit of Settings › Behaviour, and also while the lock is on (like the volume keys). Other devices and the controls of the device page stay administrator-only.

### Notes
- Not yet tested on real hardware. The tests cover the rules of the integration (device, limit, rights, lock) and the card (dragging, throttle, release, fallback).

## 0.13.0

### Changed
- **The Fire TV settings belong to the device.** Apps, keys, packages, colour keys and the lock-when-offline switch are now stored on the link of the Fire TV in Settings › Network control, not per hub. Existing settings move there once at start; anything that cannot move (the Harmony device is not linked to that player) stays where it was and keeps working.
- **The lock and the repair "Fire TV not reachable" read the Fire TV from its link.** The lock asks for the device that reports the running app; allowed apps are stored per device. A linked Android TV player counts as the hub's Fire TV even before its page was saved.
- Linking an Android TV / Fire TV player gives it its (empty) Fire TV settings right away, so the status bar, the lock and the repair know it without opening the page.

### Notes
- Not yet tested on real hardware, above all the lock after the move. The tests cover the migration, the lock reading from the link, the repair and the card's reading and saving.
- Downgrading to 0.12 after the move: the Fire TV settings would not be found (they stay on the link). Keep a backup of `.storage/harmony_deck.settings` if you want to go back.

## 0.12.1

### Fixed
- **The Fire TV page shows only its own device.** No list of all ADB devices any more, the test applies to this device only; the rows "Entity" and "Harmony device" are gone from the page (they are set in the list).
- **Device page stays current, also while the lock is active.** State, volume, mute and the picked source follow Home Assistant live instead of the values read when the page was opened.
- **Sources of a player that is off.** Home Assistant publishes no source list while a player is off. The last list seen is remembered (also across restarts) and shown greyed with the note "last seen"; inputs (HDMI …) come first, apps and "Live TV" below.

### Changed
- **Sensor "Capabilities"** shows a short value ("6 of 10") instead of a long text; one attribute per capability says yes/no, in Home Assistant's language. The codes stay in the attribute `capabilities`.

## 0.12.0

### Changed
- **The Fire TV is a device of the network control.** In Settings › Network control it is linked like any other device. The former tab "Fire TV" is now the **page of the Fire TV**, opened with the cog next to the device (apps, text input, keys, connection and test as before). A Fire TV set up before 0.12 is linked once automatically; its settings stay.
- **One device in Home Assistant.** A linked Fire TV has one device, "Name (Network)", that also holds its "ADB reachable" sensor. The separate "(ADB)" device goes (empty only; entities and history are kept). Unlinked, the Fire TV is shown as before.
- **The tab Network control is one line per device:** name, player, a dot for "answers" and the cog. Suggestions are one quiet line with two small icon buttons (use it, don't suggest again). The long texts under every device moved to the device's page.
- **Stricter suggestions, again:** the room alone is no longer evidence (it only adds points), and a player named only after a room ("Living room") is never suggested for a single device. Kind, model or a name word that is not the maker or the room are needed.
- **The lock asks for capabilities, not for "Fire TV".** New capabilities "reads the running app" and "lists the apps"; today only the Fire TV reports them. The security card names the device in the section "Allowed apps". Lock behaviour for the Fire TV is unchanged.

### Added
- **Device page for every player** (cog): one row per capability with the buttons for it: state, on/off, volume (slider, held to the volume limit), mute and the sources as buttons. The buttons control the real device (administrators only). Plus "Inputs of the activities" and "Set volume directly instead of via IR", moved here.
- **LG Netcast: inputs among the channels.** The source list of Netcast is the channel list; entries that look like inputs (HDMI, AV, Component, SCART, USB …) are now shown and compared, the channels are ignored.

### Notes
- Not yet tested on real hardware, above all the lock and the Fire TV after the move. The tests cover the lock rules, the move of the entities and the settings migration.
- If an automation used the "(ADB)" device of a linked Fire TV, it now sits on "(Network)"; entity ids do not change.

## 0.11.0

### Changed
- **Stricter suggestions in Network control.** A media player is suggested only with real evidence: same room as the hub, same model, same kind of device, or a shared name word that is not the maker. The maker alone is no longer enough (an LG Blu-ray player no longer gets an LG AirPlay target suggested), and players that can neither switch nor pick a source are not suggested.
- **Pure playback targets are hidden** from the player list: AirPlay, DLNA renderers and music servers (by integration, for example `dlna_dmr`, `music_assistant`, `snapcast`, `squeezebox`, or "AirPlay"/"DLNA" in the name).
- **Hub sensors "Activities" and "Devices" show names** instead of a number: a short list ("Bluray, Games and 4 more", in Home Assistant's language); the number and the full list are attributes (`count`, `names`). Same entities as before. If an automation compared their number, use the attribute `count`.
- **Display review:** in the card editor all texts are at least 12 px and tabs, buttons and small text buttons at least 40 px high; spacing in the Network control tab tidied up.

### Added
- **Suggestions can be switched off:** "Show suggestions" (all hubs) and "Don't suggest again" per device, with "Suggest again".
- **A Home Assistant device per linked network device**, "Name (Network)", like the "(ADB)" devices of the Fire TVs, with the diagnostic sensors **Platform**, **Capabilities** and **State**. Added and removed with the link.
- **A button per action** on the hub's device: pressing it starts the action like a tap on the card, refused while another action runs. The buttons follow the stored actions.
- **Sensor "Actions" per hub:** the names of the stored actions as a short list; id, name, number of steps and button per action as attributes.
- README: sections on actions and network control with three new screenshots, new rows in the comparison table (catch-up for 0.5 to 0.10).

### Notes
- Not yet tested on real hardware: the new devices, buttons and the suggestion rules were checked with tests and a simulated Home Assistant.

## 0.10.0

### Added
- **Sensor "Network control"** (diagnostic, like "Fire TV connections"): one sensor, its state is the number of linked devices; the attributes list per device the Harmony device, the entity, the **detected platform** (for example `lg_netcast`), the **capabilities**, the state now and known **peculiarities**. Also part of the downloadable diagnostics.
- **Sensor "Differences" per hub:** its state is the number of differences between what the current activity needs and what the linked devices do (0 = all fine); the attributes list them (device, kind, target, actual, possible fix). The check now runs in the integration itself (after the state stayed unchanged for 4 seconds), so you can build automations and notifications without the card.
- **"Detected: ..." in the tab Network control:** shows the integration the media player comes from and what to know about it. For LG Netcast: the source list is the channel list (no HDMI inputs), mute can only be toggled (Harmony Deck checks first), and switching on is only possible if the integration's turn-on action is set up.

### Notes
- No Repairs message for linked devices: a TV that is off is normally unreachable, which is no fault.

## 0.9.0

### Changed
- **Renamed:** the settings tab "Direct devices" is now **Network control**, the step "Device" is now **Network command**. Nothing else changes; stored data is the same.
- **Better suggestions:** the matching media player is now rated by room (same area as the hub), kind (TV, receiver, speaker, player, from Harmony's device type, the names and the player's device class), model, maker and name. A Blu-ray player of the same maker no longer competes with the TV, and two TVs in two rooms are told apart by their rooms. The list in the tab shows the players that fit first ("Matching"), the rest below ("Others").
- **Mute is only sent when needed.** Players that only know "toggle mute" (LG Netcast) would otherwise unmute a muted TV when a step says "mute".

- **Hint where the volume really goes:** in the step "Network command" (volume, mute) and next to "Set volume directly instead of via IR", a note says if an activity sends the volume through another device ("In Fire TV the volume goes through "Yamaha receiver", not through this device."). Read from the activities of the hub; it is only a hint, nothing is blocked. Matters in rooms where a soundbar or receiver does the sound.

### Notes
- LG Netcast needs no extension: Home Assistant's own integration already reads and sets the volume, so the generic adapter covers it. For Netcast the source list in Home Assistant is the channel list, not the HDMI inputs, so the input check stays silent there.

## 0.8.0

### Added
- **Target against actual state:** if a linked direct device does not do what the current activity needs (still on after "off", off although the activity switches it on, wrong input), a small box under the status says so and offers the fix: "Switch on", "Switch off" or "Switch to <source>". The fix is sent only when you tap it; nothing is switched by itself. The state must stay as it is for 4 seconds first, so a device that is still starting up is not reported. Devices the hub never switches (or switches by hand) are left alone.
- **Inputs of the activities** (Settings › Direct devices): which source of the media player belongs to which Harmony input ("InputHdmi2" = "Fire TV"). Without a choice Harmony Deck guesses by the names; with no clear guess nothing is reported for that input.
- Websocket `harmony_deck/direct/check` and `harmony_deck/direct/fix`. While the lock is on, a fix may only switch off (the lock decides, not the card).

## 0.7.0

### Added
- **Direct devices** (Settings › Direct devices): link a Harmony device (e.g. the TV) to a Home Assistant media player. The keys stay with the hub; the player adds what infrared cannot: the state, a real volume level and the source. The integration lists the players that can do something useful, shows what each one can do and what it reports now, and suggests a match when maker/model or name fit clearly. Nothing is linked without you.
- **Step "Device":** switch on, switch off, set volume (within the volume limit), mute or pick a source of a linked device. What is offered follows from what the player can do; a source is checked against its source list.
- **"Set volume directly instead of via IR"** per linked device: the step "Volume (IR)" then sets the level on the device instead of counting down and up.
- New setting `directDevices`, websocket `harmony_deck/direct/overview`. The generic adapter uses only standard Home Assistant features, so it works for any `media_player` (webOS, Samsung, Sonos, …). Brand specific extensions (extra values a player does not offer in Home Assistant) plug into `direct.py`; none is shipped yet. The Fire TV link is unchanged.

## 0.6.0

### Added
- **Step "Wait until":** waits until a condition holds (at most 1–120 s), then goes on or stops with an error. Replaces guessed pauses.
- **Step "If":** checks a condition once; if it does not hold, skip the next 1–10 steps, end the action, or stop with an error and an own message. Actions still only move forward (no loops).
- **Conditions** are generic: any Home Assistant entity, its state or an attribute, compared with a value (is, is not, greater, less, at least, at most). Nothing is tied to a kind of device.
- Steps an "if" skipped are shown crossed out in the step list; the sequence sensor has a new attribute `skipped`.

## 0.5.3

Contains what was planned as 0.5.2 (values) and 0.5.3 (volume over infrared).

### Added
- **Values in Home Assistant steps:** brightness, light colour (white in Kelvin or a colour with quick colours, hue and saturation), media player volume, source and mute, cover position, climate temperature, fan speed, number value. Only what the entity reports it can do is offered; only switched-on values are sent. New operation "Only set values".
- **Volume limit for actions** (Settings › Behaviour, 80 % by default), checked by the integration before a run.
- **Step type "Volume (IR)":** down to 0, then up to the level, for infrared devices; per device highest volume, units per press and time between presses (stored for the whole installation). Sent in groups of ten presses, so Stop works quickly.
- The integration checks values before a run (can the entity do it, is it within its limits) and before each call (for example a source the player does not offer).

## 0.5.1

### Added
- **Step list of a sequence.** The small arrow on a sequence (a tap while it runs, or a failed run) opens its steps below the buttons: done / current / open, Stop while it runs. When idle: send a single step, continue from a step, retry or skip a failed step. Below: the devices the keys belong to (power and input keys, the name leads to the remote).
- **Favorites of an action:** keys of any devices, picked in the action and shown under the opened action, grouped by device.

### Changed
- Step editor: every step is one row (tap to open), move arrows at the right of the row, "Test this step" and "Delete step" as two text buttons at the bottom of the open step.
- Pause is a slider (fine up to 10 s, coarse up to 5 min) with a large value, ±0.1 s buttons and a tap-to-type value.

## 0.5.0

### Added
- **Actions with steps (sequences).** An action is a list of steps: Harmony key (device, key, repeat), pause, Home Assistant entity (light, switch, script, scene, automation, button). The integration carries them out, also when the page is closed; one action runs per hub at a time, a second start is refused.
- The card shows the progress on the button ("3/7") and on the tile ("3/7 · step"), holding a running button stops it, a failed step turns it red with the reason.
- Where an action appears: under the remote (all activities or one) and, new, as a tile in the activity list.
- Step editor in the edit mode "Actions": add, move, test one step, test the whole draft, own labels; pickers with search, filter chips and "recently used".
- Services `harmony_deck.run_action` and `harmony_deck.stop_action`, websocket `harmony_deck/action/run|stop`, and a sensor "Sequence" per hub (state and progress as attributes).
- Lock entities: event "Intervention" (fires with `what` each time the lock switches something off, for notifications) and sensor "Interventions today".

### Changed
- Actions are stored per installation (not per profile). Actions of 0.4 become one step by themselves. Their buttons now run through the integration.

## 0.4.1

### Changed
- Settings rebuilt: the new tab "Behaviour" holds everything about how the card is operated (vibration, hold to switch, keyboard control, collapse header, jump to the running activity, device names in the help); "Look" only has the appearance, in groups (style, tiles, keys). All rows look the same (label left, control right, a thin divider), the whole row can be tapped, and every on/off option is a switch, also in the Fire TV tab.
- Actions are an edit mode of their own (next to Settings and Favorites) with its own Done / Cancel. The tab in the settings and the detour through Favorites are gone.
- The hint about options fixed in the card YAML now appears only in the tab where such an option is.
- The repair hint "Fire TV not reachable" appears after three refreshes in a row (about 6 minutes, before 30) and disappears the moment the Fire TV answers again.

### Added
- Favorites editor: "Hide keys" hides single keys of a device (per profile). They disappear in the device view and in the remotes of the activities. This is not the lock.
- Fire TV tab: a wrong package assignment can be removed (chain button), and the package name of every app is shown as a tooltip.

## 0.4.0

First public version.

### Added
- Settings: the tab "Actions" (own buttons for Home Assistant entities) is now a tab of its own, and the info panel has an "Actions" button. Every settings tab starts with a short explanation.
- Fire TV tab: when the selected Fire TV is not reachable, a hint says what to check.
- Brand images (`brand/`: icon, logo, dark logo) and `icons.json` for all entities.
- English and German manual (`docs/MANUAL.md`, `docs/HANDBUCH.md`), new README in English, German and Russian with screenshots.

### Changed
- The README states which setups were tested (Fire TV Cube 3) and what is optional.
- HACS validation no longer ignores the brand check.

## 0.3.6

### Fixed
- Main card: while the lock works, activities that are not allowed are now really locked (tile with lock, cannot be started). Since 0.3.4 the card did not receive the allowed list, so only the lock symbol in the status line showed. The list is now an attribute (`allowed_activities`) of the entity "Lock active", so changes in the security card apply at once.

### Added
- Settings, Fire TV: option "Lock activity when not reachable" (default off). If the Fire TV is linked over ADB and its state is "unavailable", the Fire TV activity is greyed out (TV-off symbol) and cannot be started. Standby does not count. Without an ADB link nothing changes.

## 0.3.5

### Added
- Security card (administrators): section "Debug: package names" with the app running now and the full list of packages of the Fire TV (search, copy button per name). The integration now also reads `pm list packages` (all packages, cached next to the installed apps).
- Main card: in the opened help ring a click on a device name opens the remote of that device. The device view says "Active in <activity>" when the device belongs to the running activity; a click leads back to the activity remote (navigation only, nothing is switched).

### Changed
- The Fire TV home screen (`com.amazon.tv.launcher`) is now an entry of the allowed apps, ticked by default. Unticking it (after a confirmation) also unticks all other apps, and the other apps can only be ticked while it is ticked. Stored lists of older versions get the home screen added once.

## 0.3.4

### Fixed
- "Harmony powering off" stayed in the status line: a stale "PowerOff" in the starting state is ignored (main card and lock).
- The lock took the wrong activity when a stale "PowerOff" hid a running one (lock and test).
- Activities the security lock does not allow are shown locked in the main card and cannot be started there.
- Apps seen running on the Fire TV count as confirmed (no longer dimmed); legend corrected.

## 0.3.3

### Added
- Lock: devices that the Fire TV switches on itself (for example TV and amplifier by infrared) can be chosen in the security card ("Switch off as well"). When the lock switches off the Fire TV they also get `PowerOff` over the hub, even without a running activity.
- The integration remembers every app it sees running on the Fire TV; such apps are offered in the list of allowed apps (the installed list lacks pre-installed apps).
- Intervention list: icons of the activities and apps instead of the remote symbol.

### Changed
- The key locks of the links apply to the remote of a running activity only, not to the device view.

## 0.3.2

### Added
- Security card: button "Check the lock now" (websocket `harmony_deck/lock/test`): shows what the lock would switch off at this moment, changes nothing.
- Security card: the allowed activities use the icons chosen in the main card; legend for the bright / dimmed apps.
- Main card: option `hold_switch` (also in the settings): switching from a running activity to another needs a long press.
- Main card: option `security_path`: a tap on the lock symbol opens that dashboard path.
- The sensors "Activities" and "Devices" carry the names in the attribute `names`.
- Skin variable `--hr-frame` (background of the card).

### Changed
- Better icon guessing for activities (Nintendo, Switch, Wii, PlayStation, Apple TV, Echo, Alexa, Spotify, YouTube, cinema, PC, Mac); keywords are tried before the guess from the devices.
- The skins Sonnenpapier (paper), Knetmasse (clay), Kiesel (pebble) and Milchglas (glass) are more distinct from each other.

## 0.3.1

### Added
- Option "Volume without an activity via" (Settings → Fire TV, model Fire TV Cube): while only the Fire TV runs, volume up, down and mute go through the infrared sender of the Cube 3 straight to the TV, without the hub. Off by default.

## 0.3.0

### Added
- Security card `custom:harmony-deck-security`: state of the lock per hub, mode, release, allowed activities, allowed Fire TV apps, schedule and the list of interventions. Only administrators can change anything.
- Lock: allowed activities per hub (default: none), schedule with lock times per weekday (also over midnight), modes Off / Always / Schedule, new entity "Lock mode" (select).
- Lock: list of the last 100 interventions with separator rows (lock switched on or off, release), stored by the integration.
- Main card: lock symbol in the status line while the lock works, open lock with the time during a release.
- Websocket API `harmony_deck/lock/get`, `lock/set`, `lock/release`, `lock/clear_log`, `harmony_deck/fire_apps`, `harmony_deck/fire_test`. The integration reads the installed Fire TV apps and caches them; the cards only display.
- Tests that run inside a real Home Assistant core, and a check that every text of the cards is translated.

### Changed
- The card sources are split into modules (`card/src`) and bundled with esbuild. The rendered output was compared character by character with 0.2.0.
- The allowed apps of the lock moved from the main card (Settings → Fire TV) to the security card.
- The lock is stored per hub (config entry) instead of per entity id, with migration from 0.2.0.
- `manifest.json`: real links, `after_dependencies` on `harmony` and `androidtv`.

### Fixed
- Lock entities had no names (wrong format in the translation files).
- A timer of the lock entities ran outside the event loop.
- Renaming the remote entity of a hub silently dropped its lock.
- Fire TV keys and apps sent commands while the card was in settings mode.
- Favourites per activity were not cleaned when a device or command disappeared; device favourites were invisible in the editor of the activity favourites.
- Action buttons did not refresh when the state of their entity changed.
- Hard-coded German texts (keyboard labels, Fire TV keys, icon names, card editor) are translated now; unused texts removed.

## 0.2.0
- Lock, step 1: per hub a switch, a release with duration, automatic switch-off of the hub, allowed Fire TV apps.

## 0.1.x
- Main card: hubs as tabs, activities, devices, help, links, Fire TV direct (ADB), favourites, profiles, skins, real keyboard, hold to switch off. The versions after 0.1 are listed above.

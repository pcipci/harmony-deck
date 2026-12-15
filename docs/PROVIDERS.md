# Hub providers and data sources

How Harmony Deck gets activities, devices, commands and the key routing of a hub. For developers.

## Provider interface

`custom_components/harmony_deck/providers.py` describes what the card needs from a remote-control system:

| Part | Meaning |
|---|---|
| `hubs()` | `{remote entity id: HubInfo}` |
| `start_activity(hub, activity)` | start an activity (`remote.turn_on` with `activity`) |
| `stop_activity(hub)` | switch the hub off (`remote.turn_off`) |
| `send_command(hub, device, command, hold=None)` | one command (`remote.send_command`, `hold_secs`) |
| `capabilities` | `reports_state`, `owns_activities`, `learnable`, `hold` |

`HubInfo` is what the websocket command `harmony_deck/info` returns per hub:

| Field | Content | Always filled |
|---|---|---|
| `devices` | `{device: [command]}` | when a conf file or a hub source exists |
| `activities` | `{activity: {role: device}}`, roles `volume`, `nav`, `channel`, `transport` (routing that applies) | yes |
| `activitiesAuto` | the same without the user's choices | yes |
| `routingSource` | `"core"` (a hub source answered), `"ng"` (built-in NG layer) or `"public"` | yes |
| `setup`, `fixit`, `deviceMeta` | what an activity switches on, raw target states, maker/model | only with a hub source or the NG layer |
| `commandSource` | conf file name, `"live"` or `"none"` | yes |
| `meta`, `area` | technical details, room | when known |

**Harmony is the only provider.** `HarmonyProvider` is the one implementation; the interface only keeps the door
open for others (for example an IR blaster with stored activities) and promises nothing about them.

## Data layers

Each field is taken from the first layer that has it (highest first):

1. **User settings**: `routing` (`{remote: {activity: {role: device}}}`, global, edited in the card) and
   `setupEdit` (`{remote: {activity: [{device, input}]}}`). A device name sets the role, `"-"` leaves it on purpose
   without a device, no entry means automatic. The user always wins.
2. **Registered hub source** (optional, `sources.py`): the full hub configuration from a registered source, for
   example the *Harmony Deck Extras* integration. Gives the exact routing per activity plus `setup`, `fixit`,
   `deviceMeta`. Sources are asked only for hubs that are **not** Harmony NG hubs (original Logitech hubs, and
   hubs whose kind is not known yet); the first dict wins. For an NG hub (detected by `ngwire.py`, NG layer not
   switched off) they are skipped, so a hub is never enriched twice: debug log `source skipped: NG hub`, diagnostics
   `ng.<entry id>.sources = "source skipped: NG hub"` and the count `diagnostics.sourcesSkipped`.
3. **Built-in NG layer** (`ng_layer.py`, run time in `ngwire.py`): only for a Harmony NG hub, only when **no**
   registered source answered for that hub, and only when the NG data passed the data check. It fills
   `fixit[activity][device] = {"Power": "On", "Input": …}` from the activity's `startSequence` (`InputHdmi1` →
   `Hdmi1`), `setup` from it, the roles per activity with `suggest_roles` over the devices of that activity (maker,
   model and type from `/api/inventory` as name hints), and `deviceMeta`. Devices and command names stay those of
   the public data. `routingSource` is `"ng"`, `sourceName` stays empty.
4. **Public data** (always): activities from the remote attributes `activity_list` / `current_activity`, devices and
   commands from `harmony_<unique id>.conf`. A role goes to a device that has its commands (`VolumeUp`+`VolumeDown`;
   the four `Direction*` + `OK`/`Select`; `ChannelUp`+`ChannelDown`; `Play`+`Pause`); with several candidates a
   heuristic decides (`suggest_roles`): volume to an amplifier/soundbar, else the TV; navigation and playback to a
   player; channels to a SAT/cable box, else the TV. A role stays empty only when no device has its commands. The
   guess is the same for every activity.

Why this order (plan, section 3.3 and 6): on a Logitech hub a registered source has the hub's real configuration,
which is better than any guess; on an NG hub the Core configuration of the compatibility mode has no inputs and
routes every key to the TV, so the NG layer is used instead. The NG layer only replaces the public guess.

The card works completely with layers 1 and 4. The pure functions are in `hub.py` (`public_hub_info`,
`suggest_roles`, `auto_roles`, `clean_routing`, `merge_routing`, `combine_hub_info`).

## Harmony NG hubs (built-in, no add-on)

**Settings per hub** live in the options of Harmony Deck's own config entry (Home Assistant's storage), keyed by
the entry id of the Harmony hub: `options["ng_hubs"][<entry id>] = {"host", "token", "enabled"}` (all optional;
`host` overrides the address of the Harmony entry, `enabled: false` switches the layer off). The token is never
logged, never returned by a websocket command (only `has_token`) and shown in diagnostics only as `***` / `not set`.
It is sent only as `Authorization: Bearer` to `http://<host>:8089` of that hub.

**When the hub is asked** (`ngwire.py`, the hub has only 8 workers): `harmony_deck/info` starts one refresh in the
background and waits for it at most the client timeout (3 s); the hub data comes from the shared cache (5 min, at
least 30 s between requests, stale value on error). Detection (`/health`, then `/api/activities` without a token:
200 = no sign-in, 401 = token needed) runs once per hub and then at most every 10 minutes. An NG failure never
breaks the info call.

| Status | Meaning | Enriched? |
|---|---|---|
| `ok` | data read and matched | yes |
| `stale` | hub not reachable now, older cached data in use | yes |
| `mismatch` | the data belongs to another hub (wrong or swapped address, 60 % check of `ng.inputs`) | no |
| `same_host` | another Harmony hub has the same address; nobody is asked until one gets its own address | no |
| `needs_token` | the hub asks for sign-in and no token is set | no |
| `token_rejected` | the hub refused the token | no |
| `unreachable` | no answer and no cached data | no |
| `none` | not an NG hub (original Logitech hub, port 8089 closed) or no address | no |
| `disabled` | switched off in the settings | no |
| `pending` | not checked yet | no |

**Websocket commands** (same conventions as the other commands):

| Command | Who | Fields | Result |
|---|---|---|---|
| `harmony_deck/ng_get` | everyone | `entry_id` (optional) | `{hubs: {entry id: view}, admin}` |
| `harmony_deck/ng_set` | administrators | `entry_id`, `host` (str, "" = use the Harmony entry's), `token` (str, "" = delete), `enabled` (bool) | the view of that hub |
| `harmony_deck/ng_check` | administrators | `entry_id` | detects the hub now and returns its view |

A view is `{entry_id, title, kind, host, host_override, has_token, enabled, login_required, version, status,
last_error, same_host_as, match}`; `last_error` is only an error kind (`timeout`, `auth`, …).

**Hand-over from another integration** (public, for Harmony Deck Extras 0.3 and newer, which used to keep NG tokens
itself):

```python
from custom_components.harmony_deck.hubsettings import async_import_ng

changed: int = async_import_ng(hass, {harmony_entry_id: {"token": "...", "host": "..."}})
```

A plain function (not a coroutine), to be called in the event loop. Keys are entry ids of Harmony config entries;
`token` and `host` are both optional. Only non-empty values of existing Harmony entries are taken, and only where
Harmony Deck has none yet: a token or address already set in Harmony Deck is never overwritten; an invalid address is
skipped. The values are stored like `ng_set` does (`options["ng_hubs"]`). Returns the number of hubs whose settings
changed; 0 when Harmony Deck's own entry does not exist or nothing was new. Nothing is logged and the values are not
returned. The caller may delete its own copy afterwards.

## Registering a hub source

The registry is a list in `hass.data["harmony_deck_sources"]`, independent of Harmony Deck's own data, so a source
may register before or after Harmony Deck is set up. Sources are asked in order of registration; the first that
returns a dict wins. A source that raises is skipped.

```python
from custom_components.harmony_deck.sources import register_source, unregister_source


class MySource:
    name = "mine"

    def hub_config(self, entry):          # a Harmony config entry
        return None                       # or the hub configuration: {"device": [...], "activity": [...]}


async def async_setup_entry(hass, entry):
    register_source(hass, src := MySource())
    entry.runtime_data = src
    return True


async def async_unload_entry(hass, entry):
    unregister_source(hass, entry.runtime_data)
    return True
```

The returned dict uses the hub's own layout: `device` (with `id`, `label`, `controlGroup`, optional `manufacturer`,
`model`, `type`) and `activity` (with `label`, `controlGroup` whose functions name the `deviceId`, optional `fixit`).

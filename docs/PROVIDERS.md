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
| `routingSource` | `"core"` (a hub source answered) or `"public"` | yes |
| `setup`, `fixit`, `deviceMeta` | what an activity switches on, raw target states, maker/model | only with a hub source |
| `commandSource` | conf file name, `"live"` or `"none"` | yes |
| `meta`, `area` | technical details, room | when known |

**Harmony is the only provider.** `HarmonyProvider` is the one implementation; the interface only keeps the door
open for others (for example an IR blaster with stored activities) and promises nothing about them.

## Data layers

Each field is taken from the first layer that has it:

1. **User routing**: setting `routing` (`{remote: {activity: {role: device}}}`, global, edited in the card).
   A device name sets the role, `"-"` leaves it on purpose without a device, no entry means automatic.
2. **Hub source** (optional, `sources.py`): the full hub configuration from a registered source, for example the
   *Harmony Deck Extras* integration. Gives the exact routing per activity plus `setup`, `fixit`, `deviceMeta`.
3. **Public data** (always): activities from the remote attributes `activity_list` / `current_activity`, devices and
   commands from `harmony_<unique id>.conf`. A role goes to a device that has its commands (`VolumeUp`+`VolumeDown`;
   the four `Direction*` + `OK`/`Select`; `ChannelUp`+`ChannelDown`; `Play`+`Pause`); with several candidates a
   heuristic decides (`suggest_roles`): volume to an amplifier/soundbar, else the TV; navigation and playback to a
   player; channels to a SAT/cable box, else the TV. A role stays empty only when no device has its commands. The
   guess is the same for every activity.

The card works completely with layers 1 and 3. The pure functions are in `hub.py` (`public_hub_info`,
`suggest_roles`, `auto_roles`, `clean_routing`, `merge_routing`, `combine_hub_info`).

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

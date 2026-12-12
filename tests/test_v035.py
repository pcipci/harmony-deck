"""0.35: key roles per activity from a heuristic when several devices could take them (invented devices only)."""

from custom_components.harmony_deck import hub

NAV = ["DirectionUp", "DirectionDown", "DirectionLeft", "DirectionRight", "OK"]
VOLUME = ["VolumeUp", "VolumeDown", "Mute"]
CHANNEL = ["ChannelUp", "ChannelDown"]
PLAY = ["Play", "Pause", "Stop"]

TV = ["PowerOn", "PowerOff", *VOLUME, *NAV, *CHANNEL, "InputHdmi1", "InputHdmi2", "Play", "Pause"]
BLURAY = ["PowerToggle", *NAV, *PLAY, "Eject"]
SOUNDBAR = ["PowerToggle", *VOLUME, "InputOptical"]


def test_tv_bluray_soundbar():
    devices = {"Living TV": TV, "Disc player": BLURAY, "Bar": SOUNDBAR}
    expected = {"volume": "Bar", "nav": "Disc player", "channel": "Living TV", "transport": "Disc player"}
    assert hub.suggest_roles(devices) == expected
    # the order of the devices does not matter here, and auto_roles gives the same
    assert hub.suggest_roles(dict(reversed(list(devices.items())))) == expected
    assert hub.auto_roles(devices) == expected


def test_tv_only():
    assert hub.suggest_roles({"Living TV": TV}) == {"volume": "Living TV", "nav": "Living TV", "channel": "Living TV", "transport": "Living TV"}
    # a role without any device that has its commands is left out
    assert hub.suggest_roles({"Old TV": ["PowerToggle", *VOLUME, *CHANNEL]}) == {"volume": "Old TV", "channel": "Old TV"}
    assert hub.suggest_roles({}) == {}


def test_amplifier_and_console():
    amp = ["PowerOn", "PowerOff", *VOLUME, "InputGame", "InputCd"]
    console = ["PowerToggle", *NAV, "Play", "Pause", "A", "B"]
    assert hub.suggest_roles({"Amplifier": amp, "Game console": console}) == {
        "volume": "Amplifier", "nav": "Game console", "transport": "Game console"}


def test_dvr_box_takes_channels_not_the_tv():
    dvr = ["PowerToggle", *VOLUME, *NAV, *CHANNEL, *PLAY, "Record", "Guide"]
    devices = {"Living TV": TV, "Recorder box": dvr}
    roles = hub.suggest_roles(devices)
    assert roles["channel"] == "Recorder box"            # both look like a TV; the one with playback keys and no inputs
    assert roles["volume"] == "Living TV"                # the one with inputs is the TV
    assert hub.suggest_roles({"Recorder box": dvr, "Living TV": TV}) == roles     # not a matter of order


def test_name_hints_and_meta():
    # an AV receiver has inputs and a menu, but its name makes it the amplifier
    avr = ["PowerToggle", *VOLUME, *NAV, "InputHdmi1", "InputTuner"]
    assert hub.suggest_roles({"Living TV": TV, "AV Receiver": avr})["volume"] == "AV Receiver"
    assert hub.suggest_roles({"Living TV": TV, "Box 2": avr})["volume"] == "Living TV"
    assert hub.suggest_roles({"Living TV": TV, "Box 2": avr}, {"Box 2": {"type": "Soundbar"}})["volume"] == "Box 2"
    assert hub.suggest_roles({"Living TV": TV, "Lamp": avr})["volume"] == "Living TV"     # "amp" only as a word
    # the receiver is never the navigation device while the TV can do it
    assert hub.suggest_roles({"AV Receiver": avr, "Living TV": TV})["nav"] == "Living TV"


def test_ties_follow_the_given_order():
    a = ["PowerToggle", *NAV, *PLAY]
    assert hub.suggest_roles({"Stick A": a, "Stick B": a}) == {"nav": "Stick A", "transport": "Stick A"}
    assert hub.suggest_roles({"Stick B": a, "Stick A": a}) == {"nav": "Stick B", "transport": "Stick B"}
    # case of the command names does not matter, junk is ignored
    assert hub.suggest_roles({"X": ["volumeup", "VOLUMEDOWN", 3, None]}) == {"volume": "X"}

"""Constants for Harmony Deck."""

DOMAIN = "harmony_deck"
HARMONY_DOMAIN = "harmony"

STORAGE_KEY = f"{DOMAIN}.settings"
STORAGE_VERSION = 1

CARD_FILE = "harmony-deck-card.js"
CARD_URL = f"/{DOMAIN}/{CARD_FILE}"
TRANSLATIONS_URL = f"/{DOMAIN}/translations"

# Keys that the shared settings may contain (set from the card editor).
SETTING_KEYS = ("skin", "names", "hidden", "hiddenHubs", "devices", "favorites", "keyIcons", "vibrate", "helpNames", "links", "tileStyle", "keyboardControl", "holdSwitch", "direct", "glow", "keyStyle", "deviceIcons", "layout", "activeStyle", "activityFavs", "actions", "labels", "activityIcons", "collapseHeader", "colorIcons", "jumpRunning", "noBlur", "glassLook", "glassBg", "pebblePaint", "pebbleBg", "pebbleFlaw", "fillView", "glassActColors", "helpHide", "layoutMode", "offRelated", "helpManual", "hideKeys", "irVolume", "volumeCap", "directDevices", "directSuggest", "roomSkins", "trafficLog", "rememberView", "activityPlayers", "hideGroups", "keyOrder", "keyEdit", "glassAccent", "glassPress", "routing", "setupEdit", "fitMode", "fitMin", "compactBar", "swipeRows")

# Options of the skins (values and defaults: card/src/shared/look-options.js); the security card gets them as well.
LOOK_KEYS = ("glassLook", "glassAccent", "glassPress", "glassBg", "pebblePaint", "pebbleBg", "pebbleFlaw")

# Sent when the stored actions changed (buttons and the sensor "Actions" follow).
SIGNAL_ACTIONS = f"{DOMAIN}_actions_changed"

# Sent with "settings" or "hubs" when open cards should read harmony_deck/info again.
SIGNAL_CHANGED = f"{DOMAIN}_changed"

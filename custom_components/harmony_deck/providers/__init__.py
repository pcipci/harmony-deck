"""Hub providers: what the card needs from a remote-control system, in one small interface.

The package keeps the import path of the former module ``providers.py``: ``from .providers import HarmonyProvider,
HubInfo, Capabilities, HubProvider`` works as before.

* ``base``    – the shared types;
* ``harmony`` – Logitech Harmony through the Harmony integration (the provider in use);
* ``ng``      – enrichment data read from a Harmony NG hub over its REST API (used by the built-in NG layer, ``ngwire.py``).
"""

from __future__ import annotations

from .base import Capabilities, HubInfo, HubProvider
from .harmony import HarmonyProvider

__all__ = ["Capabilities", "HarmonyProvider", "HubInfo", "HubProvider"]

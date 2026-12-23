"""Hub data: the shared types and the reader for Harmony NG hubs.

* ``base`` – what the card knows about a hub (HubInfo) and what a hub can do (Capabilities);
* ``ng``   – data read from a Harmony NG hub over its REST API (used by the built-in NG layer, ``ngwire.py``).

The list of hubs is in ``hubs.py``, their data is put together in ``collect.py``. Activities are started and commands
sent through the remote entity of the hub, whatever integration it belongs to.
"""

from __future__ import annotations

from .base import Capabilities, HubInfo

__all__ = ["Capabilities", "HubInfo"]

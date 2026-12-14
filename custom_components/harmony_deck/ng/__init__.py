"""Harmony NG (community firmware) over its REST API on port 8089: client, cache, models and input derivation.

Nothing here imports Home Assistant; the HTTP session is passed in. The token of a hub is the user's own token
entered in Harmony Deck, never the one of another integration.
"""

from .cache import NgCache
from .client import (
    NG_PORT,
    NgAuthError,
    NgClient,
    NgConnectionError,
    NgError,
    NgRefusedError,
    NgResponseError,
    NgTimeoutError,
    Secret,
    normalize_host,
)
from .inputs import activity_inputs, activity_members, data_matches, input_of_command, inputs_of_activity, match_report
from .models import NgActivities, NgActivity, NgData, NgDevice, NgHealth, NgStep

__all__ = [
    "NG_PORT", "NgActivities", "NgActivity", "NgAuthError", "NgCache", "NgClient", "NgConnectionError", "NgData",
    "NgDevice", "NgError", "NgHealth", "NgRefusedError", "NgResponseError", "NgStep", "NgTimeoutError", "Secret",
    "activity_inputs", "activity_members", "data_matches", "input_of_command", "inputs_of_activity", "match_report",
    "normalize_host",
]

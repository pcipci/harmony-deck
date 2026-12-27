// When the card is drawn again. `set hass` compares the draw key with the one of the last draw; everything that shows on the card
// without coming through a direct redraw has to be in one of the two lists here. Whoever changes anything else asks for a redraw.

/** State fields whose change draws the card again with the next update of Home Assistant. */
export const DRAW_FIELDS = ["_mm", "_sl", "_info", "_editMode", "_modeState", "_device", "_hubSel", "_menuOpen", "_hubMenuOpen", "_timerWin", "_hintSeen", "_actPanel", "_actPanelOff"];

/** Values worked out from Home Assistant: name -> (card, hubs) => value. */
export const DRAW_STATES = {
  hubs: (c, hubs) => hubs.map((h) => [h.id, h.name, h.state, h.current, h.starting, h.list]),
  watched: (c, hubs) => hubs.map((h) => c._watched(h)),
  media: (c, hubs) => c._mediaSig(hubs),
  fire: (c, hubs) => hubs.map((h) => { const f = c._fireInfo(h.id); return f && [f.mode, f.app]; }),
  lock: (c, hubs) => hubs.map((h) => [c._lockInfo(h.id), [...c._secLocked(h.id)]]),
  actionStates: (c, hubs) => hubs.map((h) => c._actionList(h.id).flatMap((a) => a.steps.filter((s) => s.type === "ha").map((s) => c._hass.states?.[s.entity]?.state))),
  timer: (c, hubs) => hubs.map((h) => c._offAt(h.id)),
  sequence: (c, hubs) => hubs.map((h) => { const { state, step, error, action } = c._seqState(h.id); return [state, step, error, action]; }),
};

export const redrawMixin = {
  _drawKey(hubs) { return JSON.stringify([DRAW_FIELDS.map((f) => this[f]), Object.values(DRAW_STATES).map((fn) => fn(this, hubs))]); },

  // The next update of Home Assistant draws in any case. soft: nobody asked for it, it waits while someone types (_holdDraw).
  _stale(soft = false) { this._key = soft ? "soft" : ""; },

  // Draw now (unless a tile, slider or key is being held).
  _redraw(soft = false) { this._stale(soft); if (this._hass) this.hass = this._hass; },

  // Draw now and keep the scroll position also over the frame that follows.
  _rerender() {
    const keep = this._scrollRemote ? null : this._scrollState();
    this._redraw();
    if (keep) { keep(); requestAnimationFrame(keep); }
  },
};

// When the cards may be registered. Home Assistant loads this file next to its own program and replaces the list of custom
// elements (window.customElements) while it starts. A card registered before that is missing in the new list, and the dashboard
// shows "Configuration error" until the page is loaded again. So wait for the main element of the page: it is defined after
// the replacement. A dashboard that is drawn earlier puts the card in as soon as it is registered.
const MAIN = ["home-assistant", "hc-main"];   // the app, the receiver of Home Assistant Cast
const LATEST_MS = 30000;                      // another page: register anyway

export function whenFrontendReady(registry = customElements, latest = LATEST_MS) {
  return Promise.race([
    ...MAIN.map((name) => registry.whenDefined(name)),
    new Promise((done) => { const timer = setTimeout(done, latest); timer.unref?.(); }),
  ]);
}

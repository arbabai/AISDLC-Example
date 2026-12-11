// Keyboard handling. Turns keydown/keyup events into held controls, latched one-shot
// presses and menu actions. Pure functions over a plain object, so it is testable in Node.

const CONTROL_KEYS = new Set(["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", "Space"]);
const ACTION_KEYS = {
  Enter: "confirm",
  NumpadEnter: "confirm",
  Escape: "pause",
  KeyP: "pause",
  KeyM: "mute",
  KeyR: "reload",
};

export function createInput() {
  return { held: new Set(), fireLatch: false, reloadLatch: false, actions: [] };
}

function isGameKey(code) {
  return CONTROL_KEYS.has(code) || code in ACTION_KEYS;
}

/** Handles keydown. Game keys never scroll or otherwise affect the page (FR-17, AC-24). */
export function onKeyDown(input, event) {
  if (!isGameKey(event.code)) return;
  event.preventDefault();
  if (CONTROL_KEYS.has(event.code)) {
    input.held.add(event.code);
    // Latch the press so a tap shorter than one simulation step still fires.
    if (event.code === "Space" && !event.repeat) input.fireLatch = true;
    return;
  }
  if (event.repeat) return;
  const action = ACTION_KEYS[event.code];
  if (action === "reload") input.reloadLatch = true;
  else input.actions.push(action);
}

export function onKeyUp(input, event) {
  if (!isGameKey(event.code)) return;
  event.preventDefault();
  input.held.delete(event.code);
}

/** Forgets every held key. Called on blur and when the page is hidden (AC-37). */
export function releaseAll(input) {
  input.held.clear();
  consumeLatches(input);
}

export function consumeLatches(input) {
  input.fireLatch = false;
  input.reloadLatch = false;
}

export function readControls(input) {
  const h = input.held;
  return {
    forward: (h.has("ArrowUp") ? 1 : 0) - (h.has("ArrowDown") ? 1 : 0),
    turn: (h.has("ArrowLeft") ? 1 : 0) - (h.has("ArrowRight") ? 1 : 0),
    fire: h.has("Space") || input.fireLatch,
    reload: input.reloadLatch,
  };
}

/** Returns and clears the queued menu actions ("confirm", "pause", "mute"). */
export function takeActions(input) {
  const actions = input.actions;
  input.actions = [];
  return actions;
}

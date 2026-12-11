// Rate limit for flashing visual effects: no effect may flash more than 3 times per second
// (NFR-5, WCAG 2.3.1). Effects that are triggered faster (for example the 5-per-second fire
// rate) simply skip the flashes that come too soon.

import { HURT_FLASH_MIN_INTERVAL } from "../game/constants.js";

export function createFlashLimiter(minInterval = HURT_FLASH_MIN_INTERVAL) {
  let last = -Infinity;
  return {
    /** Returns true (and records the flash) if a flash at time `t` seconds is allowed. */
    allow(t) {
      // Match time restarts at 0 on "play again": a clock that went backwards starts afresh,
      // otherwise feedback would be suppressed for as long as the previous match lasted.
      if (t < last) last = -Infinity;
      if (t - last < minInterval - 1e-9) return false;
      last = t;
      return true;
    },
  };
}

/**
 * Events whose visual effect is a flash: muzzle flashes (anyone firing), the bot's white hit
 * flash with the hit marker, and the hurt vignette. Tracers, sparks, recoil and sounds are
 * not flashes and show on every shot (spec D-8).
 */
export function isFlashEvent(e) {
  return e.type === "shot" || (e.type === "hit" && e.target === "bot") || (e.type === "hurt" && e.flash === true);
}

/**
 * One shared gate for every flashing effect, so the screen as a whole flashes at most 3 times
 * per second (NFR-5, AC-43), not 3 per effect. Effects triggered in the same instant (a shot
 * and its hit marker) count as a single flash.
 */
export function createFlashDirector(minInterval = HURT_FLASH_MIN_INTERVAL) {
  const limiter = createFlashLimiter(minInterval);
  let lastAllowed = null;
  return {
    /** Returns true if this event's flash may be shown at match time `t` seconds. */
    decide(e, t) {
      if (!isFlashEvent(e)) return false;
      if (t === lastAllowed) return true;
      if (!limiter.allow(t)) return false;
      lastAllowed = t;
      return true;
    },
  };
}

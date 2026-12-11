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

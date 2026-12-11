// Rate limit for flashing visual effects: no effect may flash more than 3 times per second
// (NFR-5, WCAG 2.3.1). Effects that are triggered faster (for example the 5-per-second fire
// rate) simply skip the flashes that come too soon.

import { HURT_FLASH_MIN_INTERVAL } from "../game/constants.js";

export function createFlashLimiter(minInterval = HURT_FLASH_MIN_INTERVAL) {
  let last = -Infinity;
  return {
    /** Returns true (and records the flash) if a flash at time `t` seconds is allowed. */
    allow(t) {
      if (t - last < minInterval - 1e-9) return false;
      last = t;
      return true;
    },
  };
}

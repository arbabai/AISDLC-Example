// All gameplay tuning in one place (spec D-1). The balance tests (AC-16, AC-17) are the
// binding criteria for these values; the product owner's playtest (AC-31) has the final say.
// Units: metres, seconds, radians, health points.

/** Fixed simulation step (ADR-0002). */
export const SIM_DT = 1 / 60;
/** Longest real frame the loop will simulate at once; longer gaps are dropped (no spiral of death). */
export const MAX_FRAME_TIME = 0.25;

export const EYE_HEIGHT = 1.6;

export const PLAYER = {
  radius: 0.5,
  moveSpeed: 6,
  turnSpeed: 2.4,
  maxHealth: 100,
};

export const WEAPON = {
  fireInterval: 0.2,
  damage: 10,
  magazine: 8,
  reloadTime: 1.5,
  range: 80,
};

export const BOT = {
  radius: 0.6,
  /** Drawn height of the bot. Cover must be taller, because cover blocks shots in full (AC-32). */
  height: 2.0,
  /** Shots use a slightly larger target than the body, which keeps keyboard-only aiming fair. */
  hitRadius: 0.8,
  moveSpeed: 4,
  strafeSpeed: 3,
  maxHealth: 100,
  fieldOfView: (120 * Math.PI) / 180,
  reactionDelay: 0.6,
  fireInterval: 0.3,
  damage: 15,
  /** Maximum aim error either side of the true direction, in radians. */
  aimSpread: 0.09,
  /** The bot prefers to fight inside this distance band. */
  preferredRange: { min: 9, max: 15 },
  searchDuration: 4,
  stuckTimeout: 1.5,
  lowHealth: 40,
  turnSpeed: 4,
};

export const PICKUP = {
  heal: 35,
  respawn: 15,
  radius: 0.9,
};

/** Minimum time between hurt vignettes: at most 3 flashes per second (NFR-5, AC-25). */
export const HURT_FLASH_MIN_INTERVAL = 0.34;

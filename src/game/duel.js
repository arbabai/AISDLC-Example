// Seeded duel scenarios for the balance criteria (AC-16, AC-17). They drive the real
// match `step()` with the real constants; this file only sets up the positions and
// supplies the player's input each step (G3: no separate implementation of the rules).

import { SIM_DT } from "./constants.js";
import { createArena } from "./arena.js";
import { engage } from "./bot.js";
import { yawTowards } from "./geometry.js";
import { createMatch, step } from "./match.js";

const STAND_AND_FIRE = { forward: 0, turn: 0, fire: true, reload: false };
const STAND_STILL = { forward: 0, turn: 0, fire: false, reload: false };

/** Player and bot `distance` metres apart in an empty arena, both aware of each other. */
export function createDuel(seed, { distance = 12 } = {}) {
  const arena = createArena({ withCover: false, withPickups: false });
  const match = createMatch({ seed, arena });
  match.phase = "playing";
  Object.assign(match.player, { x: 0, z: distance / 2 });
  Object.assign(match.bot, { x: 0, z: -distance / 2 });
  match.player.yaw = yawTowards(match.player, match.bot);
  match.bot.yaw = yawTowards(match.bot, match.player);
  engage(match.bot, match.player); // aware from the start; the reaction delay still applies
  return match;
}

/**
 * AC-17 duel: the player stands still and fires at the maximum rate with perfect aim
 * (re-aimed at the bot before every step); the bot uses its normal combat behaviour.
 */
export function runDuel(seed, { distance = 12, maxTime = 60 } = {}) {
  const match = createDuel(seed, { distance });
  while (match.phase === "playing" && match.time < maxTime) {
    match.player.yaw = yawTowards(match.player, match.bot);
    step(match, STAND_AND_FIRE, SIM_DT);
  }
  const winner = match.phase === "won" ? "player" : match.phase === "lost" ? "bot" : "none";
  return { winner, playerHealth: match.player.health, botHealth: match.bot.health, time: match.time };
}

/** AC-16: does the bot's first shot hit a stationary player `distance` metres away? */
export function botFirstShotHits(seed, { distance = 12, maxTime = 10 } = {}) {
  const match = createDuel(seed, { distance });
  while (match.time < maxTime) {
    const shot = step(match, STAND_STILL, SIM_DT).find((e) => e.type === "shot" && e.by === "bot");
    if (shot) return shot.hit;
  }
  throw new Error(`bot did not fire within ${maxTime}s (seed ${seed})`);
}

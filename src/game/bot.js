import { BOT } from "./constants.js";

export function createBot(spawn) {
  return {
    x: spawn.x,
    z: spawn.z,
    yaw: spawn.yaw,
    health: BOT.maxHealth,
    state: "patrol",
  };
}

/** Bot behaviour. Step 4 keeps the bot idle; step 5 adds patrol, chase, search and shooting. */
export function updateBot() {}

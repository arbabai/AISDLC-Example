// Health pickups (FR-15). The player is processed before the bot, so if both touch a pickup
// in the same step the player gets it (spec D-3, AC-41). A pickup is not used up by someone
// already at full health (AC-22).

import { BOT, PICKUP, PLAYER } from "./constants.js";
import { distance } from "./geometry.js";

function tryCollect(pickup, entity, radius, maxHealth) {
  if (!pickup.active || entity.health >= maxHealth) return false;
  if (distance(pickup, entity) > PICKUP.radius + radius) return false;
  entity.health = Math.min(maxHealth, entity.health + PICKUP.heal);
  pickup.active = false;
  pickup.timer = PICKUP.respawn;
  return true;
}

export function updatePickups(match, dt, events) {
  const { player, bot } = match;
  for (const pickup of match.pickups) {
    if (!pickup.active) {
      pickup.timer -= dt;
      if (pickup.timer > 1e-9) continue;
      pickup.active = true;
      pickup.timer = 0;
      events.push({ type: "respawn", x: pickup.x, z: pickup.z });
    }
    if (tryCollect(pickup, player, PLAYER.radius, PLAYER.maxHealth)) {
      events.push({ type: "pickup", by: "player", x: pickup.x, z: pickup.z });
    } else if (tryCollect(pickup, bot, BOT.radius, BOT.maxHealth)) {
      events.push({ type: "pickup", by: "bot", x: pickup.x, z: pickup.z });
    }
  }
}

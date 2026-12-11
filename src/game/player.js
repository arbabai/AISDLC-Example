import { PLAYER } from "./constants.js";
import { forwardFromYaw, moveCircle, normalizeAngle } from "./geometry.js";

/**
 * Applies one step of keyboard movement. `controls.forward` is +1 (Up), -1 (Down) or 0;
 * `controls.turn` is +1 (Left), -1 (Right) or 0. Scaling by dt keeps movement
 * frame-rate independent (AC-4, AC-5). Mutates `player`.
 */
export function movePlayer(player, controls, dt, arena) {
  if (controls.turn) {
    player.yaw = normalizeAngle(player.yaw + controls.turn * PLAYER.turnSpeed * dt);
  }
  if (controls.forward) {
    const f = forwardFromYaw(player.yaw);
    const step = controls.forward * PLAYER.moveSpeed * dt;
    moveCircle(player, f.x * step, f.z * step, PLAYER.radius, arena.boxes);
  }
}

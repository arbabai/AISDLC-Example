import { WEAPON } from "./constants.js";
import { forwardFromYaw, rayBoxes, rayCircle } from "./geometry.js";

// Tiny tolerance so floating-point drift in the fixed timestep cannot skip a shot.
const READY_EPS = 1e-6;

export function createWeapon() {
  return { ammo: WEAPON.magazine, cooldown: 0, reloadTimer: 0 };
}

export function isReloading(weapon) {
  return weapon.reloadTimer > 0;
}

/** Advances the fire cooldown and any reload. Emits `reloaded` when a reload finishes. */
export function updateWeapon(weapon, dt, events) {
  weapon.cooldown = Math.max(0, weapon.cooldown - dt);
  if (weapon.reloadTimer > 0) {
    weapon.reloadTimer -= dt;
    if (weapon.reloadTimer <= READY_EPS) {
      weapon.reloadTimer = 0;
      weapon.ammo = WEAPON.magazine;
      events.push({ type: "reloaded", by: "player" });
    }
  }
}

/** Starts a reload unless the magazine is full or a reload is already running (FR-6, AC-11). */
export function requestReload(weapon, events) {
  if (isReloading(weapon) || weapon.ammo === WEAPON.magazine) return false;
  weapon.reloadTimer = WEAPON.reloadTime;
  events.push({ type: "reload", by: "player" });
  return true;
}

/**
 * Fires one round if the weapon is ready. Firing the last round starts the
 * automatic reload (FR-6, AC-10). Returns true if a round was fired.
 */
export function tryFire(weapon, events) {
  if (isReloading(weapon) || weapon.ammo <= 0 || weapon.cooldown > READY_EPS) return false;
  weapon.ammo -= 1;
  weapon.cooldown = WEAPON.fireInterval;
  if (weapon.ammo === 0) requestReload(weapon, events);
  return true;
}

/**
 * Resolves an instant-hit shot from `origin` along `yaw` (FR-5). The first thing on the
 * line takes it: a box (the shot stops there, AC-8) or the target circle.
 * Returns the end point (for the tracer) and whether the target was hit.
 */
export function castShot(origin, yaw, boxes, target, range = WEAPON.range) {
  const dir = forwardFromYaw(yaw);
  const wallT = Math.min(rayBoxes(origin, dir, boxes), range);
  const targetT = target ? rayCircle(origin, dir, target.pos, target.radius) : Infinity;
  const hit = targetT <= wallT;
  const t = hit ? targetT : wallT;
  return { hit, end: { x: origin.x + dir.x * t, z: origin.z + dir.z * t } };
}

/** Reduces health, never below zero (FR-7, AC-12). */
export function applyDamage(entity, amount) {
  entity.health = Math.max(0, entity.health - amount);
}

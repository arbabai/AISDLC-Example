import { describe, it, expect } from "vitest";
import { WEAPON, BOT } from "../src/game/constants.js";
import { createArena } from "../src/game/arena.js";
import { yawTowards } from "../src/game/geometry.js";
import {
  applyDamage,
  castShot,
  createWeapon,
  isReloading,
  requestReload,
  tryFire,
  updateWeapon,
} from "../src/game/weapon.js";

const DT = 1 / 60;
const arena = createArena();

function runFor(weapon, seconds, { holdFire = false } = {}) {
  let shots = 0;
  const events = [];
  for (let i = 0; i < Math.round(seconds / DT); i++) {
    updateWeapon(weapon, DT, events);
    if (holdFire && tryFire(weapon, events)) shots++;
  }
  return { shots, events };
}

describe("weapon, shots and damage", () => {
  it("AC-7: one press fires one shot that hits a bot on the crosshair and deals exactly the weapon damage", () => {
    const shooter = { x: -15, z: 14 };
    const bot = { x: -15, z: 4, health: 100 };
    const weapon = createWeapon();
    const events = [];
    expect(tryFire(weapon, events)).toBe(true);
    expect(weapon.ammo).toBe(WEAPON.magazine - 1);
    const shot = castShot(shooter, yawTowards(shooter, bot), arena.boxes, { pos: bot, radius: BOT.hitRadius });
    expect(shot.hit).toBe(true);
    applyDamage(bot, WEAPON.damage);
    expect(bot.health).toBe(100 - WEAPON.damage);
    // The same press cannot fire a second shot before the fire interval passes.
    expect(tryFire(weapon, events)).toBe(false);
  });

  it("AC-8: an obstacle on the line of fire stops the shot", () => {
    const shooter = { x: 0, z: 6 };
    const bot = { x: 0, z: -6, health: 100 };
    const shot = castShot(shooter, yawTowards(shooter, bot), arena.boxes, { pos: bot, radius: BOT.hitRadius });
    expect(shot.hit).toBe(false);
    expect(shot.end.z).toBeCloseTo(2, 5); // the south face of the central pillar
    expect(bot.health).toBe(100);
  });

  it("AC-9: holding fire repeats at the fire rate, limited by the magazine", () => {
    const { shots } = runFor(createWeapon(), 2, { holdFire: true });
    const expected = Math.min(Math.floor(2 / WEAPON.fireInterval) + 1, WEAPON.magazine);
    expect(Math.abs(shots - expected)).toBeLessThanOrEqual(1);
    expect(shots).toBeGreaterThan(1); // repeat fire really happens

    // With an unlimited magazine the rate itself is the limit.
    const w = createWeapon();
    let count = 0;
    for (let i = 0; i < 120; i++) {
      updateWeapon(w, DT, []);
      w.ammo = WEAPON.magazine; // keep it topped up to isolate the rate limit
      if (tryFire(w, [])) count++;
    }
    expect(Math.abs(count - (Math.floor(2 / WEAPON.fireInterval) + 1))).toBeLessThanOrEqual(1);
  });

  it("AC-10: firing the last round starts an automatic reload; no shots during it; then a full magazine", () => {
    const w = createWeapon();
    w.ammo = 1;
    const events = [];
    expect(tryFire(w, events)).toBe(true);
    expect(w.ammo).toBe(0);
    expect(isReloading(w)).toBe(true);
    expect(events.some((e) => e.type === "reload")).toBe(true);
    // Holding fire through the reload fires nothing until it finishes.
    let firedDuringReload = 0;
    for (let i = 0; i < Math.floor(WEAPON.reloadTime / DT) - 1; i++) {
      updateWeapon(w, DT, events);
      if (tryFire(w, events)) firedDuringReload++;
    }
    expect(firedDuringReload).toBe(0);
    runFor(w, 0.1);
    expect(isReloading(w)).toBe(false);
    expect(w.ammo).toBe(WEAPON.magazine);
  });

  it("AC-11: R reloads a partly used magazine; no-op when full or already reloading", () => {
    const full = createWeapon();
    expect(requestReload(full, [])).toBe(false);
    expect(isReloading(full)).toBe(false);

    const w = createWeapon();
    w.ammo = 3;
    const events = [];
    expect(requestReload(w, events)).toBe(true);
    expect(isReloading(w)).toBe(true);
    expect(events.filter((e) => e.type === "reload")).toHaveLength(1);
    runFor(w, 0.5);
    const remaining = w.reloadTimer;
    expect(requestReload(w, events)).toBe(false); // already reloading: unchanged
    expect(w.reloadTimer).toBe(remaining);
    expect(tryFire(w, events)).toBe(false);
    runFor(w, WEAPON.reloadTime);
    expect(isReloading(w)).toBe(false);
    expect(w.ammo).toBe(WEAPON.magazine);
  });

  it("AC-12: health never goes below zero", () => {
    const target = { health: 5 };
    applyDamage(target, 40);
    expect(target.health).toBe(0);
    applyDamage(target, 10);
    expect(target.health).toBe(0);
  });
});

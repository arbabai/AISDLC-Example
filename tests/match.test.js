import { describe, it, expect } from "vitest";
import { PICKUP, PLAYER, WEAPON, SIM_DT } from "../src/game/constants.js";
import { createMatch, handleAction, pause, step } from "../src/game/match.js";
import { yawTowards } from "../src/game/geometry.js";

const IDLE = { forward: 0, turn: 0, fire: false, reload: false };

function started(seed = 1) {
  const m = createMatch({ seed });
  handleAction(m, "confirm");
  return m;
}

function snapshot(m) {
  return JSON.stringify({ p: m.player, b: { x: m.bot.x, z: m.bot.z, yaw: m.bot.yaw, h: m.bot.health }, t: m.time });
}

/** Puts the bot in clear view straight ahead of the player, in the open west lane. */
function faceToFace(m, gap = 8) {
  Object.assign(m.player, { x: -15, z: 12, yaw: 0 });
  Object.assign(m.bot, { x: -15, z: 12 - gap });
  m.player.yaw = yawTowards(m.player, m.bot);
}

describe("match flow", () => {
  it("AC-2: nothing moves or fires before the match is started", () => {
    const m = createMatch({ seed: 1 });
    expect(m.phase).toBe("start");
    const before = snapshot(m);
    const events = [];
    for (let i = 0; i < 300; i++) events.push(...step(m, { forward: 1, turn: 1, fire: true, reload: true }, SIM_DT));
    expect(events).toEqual([]);
    expect(snapshot(m)).toBe(before);
  });

  it("AC-3: starting begins the match with full health for both and a full magazine", () => {
    const m = createMatch({ seed: 1 });
    handleAction(m, "confirm");
    expect(m.phase).toBe("playing");
    expect(m.player.health).toBe(PLAYER.maxHealth);
    expect(m.bot.health).toBe(100);
    expect(m.player.weapon.ammo).toBe(WEAPON.magazine);
  });

  it("AC-7: through the real game step, one press fires one shot that damages the bot and emits shot and hit events", () => {
    const m = started();
    faceToFace(m);
    const events = step(m, { ...IDLE, fire: true }, SIM_DT);
    const shots = events.filter((e) => e.type === "shot" && e.by === "player");
    expect(shots).toHaveLength(1);
    expect(shots[0].hit).toBe(true);
    expect(events.some((e) => e.type === "hit" && e.target === "bot")).toBe(true);
    expect(m.bot.health).toBe(100 - WEAPON.damage);
    // Releasing the key: no further shots.
    for (let i = 0; i < 60; i++) {
      expect(step(m, IDLE, SIM_DT).filter((e) => e.type === "shot" && e.by === "player")).toHaveLength(0);
    }
  });

  it("AC-18: the match ends with a win or a loss, and movement and fire are then ignored", () => {
    const m = started();
    faceToFace(m);
    m.bot.health = WEAPON.damage;
    const events = step(m, { ...IDLE, fire: true }, SIM_DT);
    expect(m.phase).toBe("won");
    expect(events.some((e) => e.type === "win")).toBe(true);
    const before = snapshot(m);
    expect(step(m, { forward: 1, turn: 1, fire: true, reload: true }, SIM_DT)).toEqual([]);
    expect(snapshot(m)).toBe(before);

    const lost = started();
    lost.player.health = 0;
    const lostEvents = step(lost, IDLE, SIM_DT);
    expect(lost.phase).toBe("lost");
    expect(lostEvents.some((e) => e.type === "lose")).toBe(true);
  });

  it("AC-19: restart from the result screen resets health, ammo, positions and pickups", () => {
    const m = started();
    faceToFace(m);
    m.bot.health = WEAPON.damage;
    m.player.health = 40;
    m.player.weapon.ammo = 2;
    // Taken and far from respawning, so only the restart itself can bring them back.
    for (const p of m.pickups) Object.assign(p, { active: false, timer: PICKUP.respawn });
    step(m, { ...IDLE, fire: true }, SIM_DT);
    expect(m.phase).toBe("won");
    handleAction(m, "confirm");
    expect(m.phase).toBe("playing");
    expect(m.player.health).toBe(PLAYER.maxHealth);
    expect(m.bot.health).toBe(100);
    expect(m.player.weapon.ammo).toBe(WEAPON.magazine);
    expect({ x: m.player.x, z: m.player.z, yaw: m.player.yaw }).toEqual(m.arena.playerSpawn);
    expect({ x: m.bot.x, z: m.bot.z }).toEqual({ x: m.arena.botSpawn.x, z: m.arena.botSpawn.z });
    expect(m.pickups.every((p) => p.active)).toBe(true);
  });

  it("AC-20: pause freezes the simulation; Esc/P or Enter resumes; focus loss pauses", () => {
    const m = started();
    step(m, { ...IDLE, forward: 1, fire: true }, SIM_DT); // something in flight: cooldown and time running
    handleAction(m, "pause");
    expect(m.phase).toBe("paused");
    const before = snapshot(m);
    for (let i = 0; i < 120; i++) expect(step(m, { forward: 1, turn: 1, fire: true, reload: true }, SIM_DT)).toEqual([]);
    expect(snapshot(m)).toBe(before);
    handleAction(m, "pause");
    expect(m.phase).toBe("playing");
    handleAction(m, "pause");
    handleAction(m, "confirm");
    expect(m.phase).toBe("playing");
    pause(m); // what the page does on blur or visibilitychange
    expect(m.phase).toBe("paused");
    // Pausing outside a running match does nothing.
    const fresh = createMatch({ seed: 2 });
    pause(fresh);
    handleAction(fresh, "pause");
    expect(fresh.phase).toBe("start");
  });
});

describe("collision edge cases", () => {
  it("AC-6: being pushed by the bot never leaves the player inside cover", () => {
    const m = started();
    // Player pressed against the south face of the central pillar, bot overlapping from the south.
    Object.assign(m.player, { x: 0, z: 2 + PLAYER.radius, yaw: 0 });
    Object.assign(m.bot, { x: 0, z: 2 + PLAYER.radius + 0.4, yaw: 0 });
    for (let i = 0; i < 30; i++) {
      step(m, { ...IDLE, forward: 1 }, SIM_DT);
      expect(m.player.z).toBeGreaterThanOrEqual(2 + PLAYER.radius - 1e-6);
    }
  });
});

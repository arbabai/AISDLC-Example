import { describe, it, expect } from "vitest";
import { BOT, HURT_FLASH_MIN_INTERVAL, SIM_DT } from "../src/game/constants.js";
import { createArena } from "../src/game/arena.js";
import { createMatch, handleAction, step } from "../src/game/match.js";
import { distance, normalizeAngle, relativeBearing, yawTowards } from "../src/game/geometry.js";

const IDLE = { forward: 0, turn: 0, fire: false, reload: false };

function started(arena) {
  const m = createMatch({ seed: 7, arena });
  handleAction(m, "confirm");
  m.player.health = Infinity; // keep the player alive so the bot can be observed for longer
  return m;
}

function botShots(events) {
  return events.filter((e) => e.type === "shot" && e.by === "bot");
}

/** Steps while forcing the bot to stay where it is ("held still"). */
function stepHeld(m, seconds, pose) {
  const events = [];
  for (let i = 0; i < Math.round(seconds / SIM_DT); i++) {
    Object.assign(m.bot, pose);
    events.push(...step(m, IDLE, SIM_DT));
  }
  return events;
}

describe("bot behaviour", () => {
  it("AC-13: with cover blocking line of sight, the bot never detects or shoots the player", () => {
    const m = started();
    Object.assign(m.player, { x: 0, z: 6, yaw: 0 });
    const pose = { x: 0, z: -6, yaw: Math.PI }; // facing the player, but the central pillar is between them
    const events = stepHeld(m, 10, pose);
    expect(m.bot.state).not.toBe("chase");
    expect(botShots(events)).toHaveLength(0);
  });

  it("AC-14: detection starts a chase; no fire before the reaction delay, then no faster than the fire interval; not detected outside the view cone", () => {
    const m = started();
    Object.assign(m.player, { x: -15, z: 8, yaw: Math.PI });
    Object.assign(m.bot, { x: -15, z: -2, yaw: Math.PI }); // facing south towards the player, clear lane
    const shotTimes = [];
    let chaseAt = null;
    for (let i = 0; i < 4 / SIM_DT; i++) {
      const events = step(m, IDLE, SIM_DT);
      if (chaseAt === null && m.bot.state === "chase") chaseAt = m.time;
      for (const s of botShots(events)) shotTimes.push(m.time);
    }
    expect(chaseAt).not.toBeNull();
    expect(chaseAt).toBeLessThanOrEqual(2 * SIM_DT);
    expect(shotTimes.length).toBeGreaterThan(3);
    expect(shotTimes[0] - chaseAt).toBeGreaterThanOrEqual(BOT.reactionDelay - SIM_DT - 1e-9);
    for (let i = 1; i < shotTimes.length; i++) {
      expect(shotTimes[i] - shotTimes[i - 1]).toBeGreaterThanOrEqual(BOT.fireInterval - 1e-6);
    }

    // Behind the bot (outside the 120° cone): never detected while the bot holds still.
    const m2 = started();
    Object.assign(m2.player, { x: -15, z: 8 });
    const behind = { x: -15, z: -2, yaw: 0 }; // facing north, away from the player
    const events2 = stepHeld(m2, 3, behind);
    expect(m2.bot.state).toBe("patrol");
    expect(botShots(events2)).toHaveLength(0);

    // Just inside the cone edge (55° off-axis): detected.
    const m3 = started();
    const bot3 = { x: -15, z: -12, yaw: Math.PI }; // west lane: no cover between it and the player
    const angle = Math.PI + (55 * Math.PI) / 180;
    Object.assign(m3.player, { x: bot3.x - Math.sin(angle) * 6, z: bot3.z - Math.cos(angle) * 6 });
    stepHeld(m3, 0.1, bot3);
    expect(m3.bot.state).toBe("chase");

    // Just outside the cone edge (65° off-axis), with a clear line of sight: not detected.
    const m4 = started();
    const outside = Math.PI + (65 * Math.PI) / 180;
    Object.assign(m4.player, { x: bot3.x - Math.sin(outside) * 6, z: bot3.z - Math.cos(outside) * 6 });
    const events4 = stepHeld(m4, 2, bot3);
    expect(m4.bot.state).toBe("patrol");
    expect(botShots(events4)).toHaveLength(0);
  });

  it("AC-15: after losing sight the bot goes to the last known position, searches, then patrols within the search duration", () => {
    const arena = createArena({ withCover: false, withPickups: false });
    // One long wall across the arena with a gap at the east end.
    arena.boxes.push({ minX: -18, maxX: 10, minZ: 0, maxZ: 1, kind: "cover", height: 3 });
    const m = started(arena);
    const seenAt = { x: -10, z: -3 };
    Object.assign(m.player, seenAt);
    Object.assign(m.bot, { x: -10, z: -12, yaw: Math.PI });
    step(m, IDLE, SIM_DT);
    expect(m.bot.state).toBe("chase");

    Object.assign(m.player, { x: -10, z: 10 }); // hidden behind the wall
    let t = 0;
    while (m.bot.state === "chase" && t < 1) {
      step(m, IDLE, SIM_DT);
      t += SIM_DT;
    }
    expect(m.bot.state).toBe("search");
    expect(distance(m.bot.lastKnown, seenAt)).toBeLessThan(0.3);

    t = 0;
    while (distance(m.bot, seenAt) > 1.2 && t < 6) {
      step(m, IDLE, SIM_DT);
      t += SIM_DT;
    }
    expect(distance(m.bot, seenAt)).toBeLessThanOrEqual(1.2);
    const arrivedAt = m.time;
    while (m.bot.state === "search" && m.time - arrivedAt < BOT.searchDuration + 1) step(m, IDLE, SIM_DT);
    expect(m.bot.state).toBe("patrol");
    expect(m.time - arrivedAt).toBeLessThanOrEqual(BOT.searchDuration + 0.1);
  });

  it("AC-40: a bot that makes no progress towards its patrol target picks a new one", () => {
    const m = started();
    Object.assign(m.player, { x: -15, z: 16 }); // out of the way and out of sight
    Object.assign(m.bot, { x: 0, z: -2.7, yaw: Math.PI });
    m.bot.target = { x: 0, z: 6 }; // straight through the central pillar
    m.bot.bestDistance = Infinity;
    m.bot.stuckTimer = 0;
    let t = 0;
    while (m.bot.target.z === 6 && m.bot.target.x === 0 && t < BOT.stuckTimeout + 0.5) {
      step(m, IDLE, SIM_DT);
      t += SIM_DT;
    }
    expect(m.bot.target).not.toEqual({ x: 0, z: 6 });
    expect(t).toBeGreaterThanOrEqual(BOT.stuckTimeout - 0.1);
    expect(t).toBeLessThanOrEqual(BOT.stuckTimeout + 0.2);
  });
});

describe("combat between player and bot", () => {
  function closeQuarters(m, botOffset) {
    Object.assign(m.player, { x: -15, z: 10, yaw: 0 });
    Object.assign(m.bot, { x: -15 + botOffset.x, z: 10 + botOffset.z, state: "chase", reactionTimer: 0, fireCooldown: 0 });
    m.bot.lastKnown = { x: m.player.x, z: m.player.z };
  }

  it("AC-25: hurt events carry the direction to the bot, and the vignette flashes at most 3 times per second", () => {
    const m = started();
    closeQuarters(m, { x: -2, z: 0 }); // bot on the player's left
    const flashes = [];
    let hurts = 0;
    const botPose = { x: m.bot.x, z: m.bot.z };
    for (let i = 0; i < 5 / SIM_DT; i++) {
      Object.assign(m.player, { x: -15, z: 10, yaw: 0 });
      Object.assign(m.bot, botPose); // both held still so the expected bearing is fixed
      for (const e of step(m, IDLE, SIM_DT)) {
        if (e.type !== "hurt") continue;
        hurts++;
        expect(e.bearing).toBeCloseTo(relativeBearing(m.player, m.player.yaw, m.bot), 5);
        expect(e.bearing).toBeGreaterThan(0); // positive = to the left
        if (e.flash) flashes.push(m.time);
      }
    }
    expect(hurts).toBeGreaterThan(5);
    for (let i = 1; i < flashes.length; i++) {
      expect(flashes[i] - flashes[i - 1]).toBeGreaterThanOrEqual(HURT_FLASH_MIN_INTERVAL - 1e-6);
    }
    for (const t0 of flashes) expect(flashes.filter((t) => t >= t0 && t < t0 + 1).length).toBeLessThanOrEqual(3);
  });

  it("AC-35: when both sides take lethal damage in the same step, the player loses", () => {
    const m = started();
    closeQuarters(m, { x: 0, z: -1.6 }); // bot straight ahead, close enough that its shot cannot miss
    m.player.health = 10;
    m.bot.health = 10;
    m.player.yaw = yawTowards(m.player, m.bot);
    const events = step(m, { ...IDLE, fire: true }, SIM_DT);
    expect(m.player.health).toBe(0);
    expect(m.bot.health).toBe(0);
    expect(m.phase).toBe("lost");
    expect(events.some((e) => e.type === "lose")).toBe(true);
    expect(events.some((e) => e.type === "win")).toBe(false);
  });
});

describe("bot reaction to being shot (spec v1.1, D-6)", () => {
  it("AC-42: a bot shot from behind turns and searches, and holds fire until it detects the player and reacts", () => {
    const m = started();
    Object.assign(m.player, { x: -15, z: 10 });
    Object.assign(m.bot, { x: -15, z: 2, yaw: 0, state: "patrol" }); // facing north, away from the player
    m.bot.target = { x: -15, z: -14 }; // walking away
    m.player.yaw = yawTowards(m.player, m.bot);
    const events = step(m, { ...IDLE, fire: true }, SIM_DT);
    expect(events.some((e) => e.type === "hit" && e.target === "bot")).toBe(true);
    // It reacts at once: it switches to searching the shooter's position and turns to face them.
    expect(m.bot.state).toBe("search");
    expect(distance(m.bot.lastKnown, m.player)).toBeLessThan(0.5);
    expect(Math.abs(normalizeAngle(m.bot.yaw - yawTowards(m.bot, m.player)))).toBeLessThan(0.05);
    // It may not fire before detecting the player and waiting out the reaction delay.
    let firstShot = null;
    let detectedAt = null;
    for (let i = 0; i < 3 / SIM_DT && firstShot === null; i++) {
      for (const e of step(m, IDLE, SIM_DT)) if (e.type === "shot" && e.by === "bot") firstShot = m.time;
      if (detectedAt === null && m.bot.state === "chase") detectedAt = m.time;
    }
    expect(detectedAt).not.toBeNull();
    expect(firstShot).not.toBeNull();
    expect(firstShot - detectedAt).toBeGreaterThanOrEqual(BOT.reactionDelay - 2 * SIM_DT);

    // Without being shot, the same bot keeps walking away and never notices the player.
    const calm = started();
    Object.assign(calm.player, { x: -15, z: 10 });
    Object.assign(calm.bot, { x: -15, z: 2, yaw: 0, state: "patrol" });
    calm.bot.target = { x: -15, z: -14 };
    for (let i = 0; i < 30; i++) step(calm, IDLE, SIM_DT);
    expect(calm.bot.state).toBe("patrol");
  });
});

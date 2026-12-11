import { describe, it, expect } from "vitest";
import { BOT, PICKUP, PLAYER, SIM_DT } from "../src/game/constants.js";
import { createMatch, handleAction, step } from "../src/game/match.js";
import { distance } from "../src/game/geometry.js";

const IDLE = { forward: 0, turn: 0, fire: false, reload: false };

function started() {
  const m = createMatch({ seed: 3 });
  handleAction(m, "confirm");
  // Park the bot out of the way, facing a wall, unless a test moves it.
  Object.assign(m.bot, { x: 15, z: -15, yaw: 0 });
  return m;
}

const hold = (m, seconds, pose) => {
  const events = [];
  for (let i = 0; i < Math.round(seconds / SIM_DT); i++) {
    if (pose) Object.assign(m.bot, pose);
    events.push(...step(m, IDLE, SIM_DT));
  }
  return events;
};

describe("health pickups", () => {
  it("AC-21: touching a pickup heals (capped at max), hides it, and it respawns after the delay; the bot can collect too", () => {
    const m = started();
    const pickup = m.pickups[0];
    m.player.health = 50;
    Object.assign(m.player, { x: pickup.x, z: pickup.z + 0.5 });
    const events = step(m, IDLE, SIM_DT);
    expect(m.player.health).toBe(50 + PICKUP.heal);
    expect(pickup.active).toBe(false);
    expect(events.some((e) => e.type === "pickup" && e.by === "player")).toBe(true);

    // Cap: 80 + 35 → 100. Wait for the respawn first; it must not come back early.
    m.player.health = 80;
    hold(m, PICKUP.respawn - 0.2, { x: 15, z: -15, yaw: 0 });
    expect(pickup.active).toBe(false);
    expect(m.player.health).toBe(80); // standing on the spot while it is away gives nothing
    hold(m, 0.3, { x: 15, z: -15, yaw: 0 });
    expect(m.player.health).toBe(PLAYER.maxHealth);
    expect(pickup.active).toBe(false); // collected again the moment it reappeared

    // The bot collects as well.
    const m2 = started();
    const p2 = m2.pickups[1];
    m2.bot.health = 30;
    const pose = { x: p2.x, z: p2.z + 0.3, yaw: 0 };
    const botEvents = hold(m2, SIM_DT, pose);
    expect(m2.bot.health).toBe(30 + PICKUP.heal);
    expect(p2.active).toBe(false);
    expect(botEvents.some((e) => e.type === "pickup" && e.by === "bot")).toBe(true);
  });

  it("AC-22: at full health a pickup leaves health at 100 (and stays available)", () => {
    const m = started();
    const pickup = m.pickups[0];
    Object.assign(m.player, { x: pickup.x, z: pickup.z });
    step(m, IDLE, SIM_DT);
    expect(m.player.health).toBe(PLAYER.maxHealth);
    expect(pickup.active).toBe(true);
  });

  it("AC-41: when both touch a pickup in the same step, only the player gets it", () => {
    const m = started();
    const pickup = m.pickups[0];
    m.player.health = 40;
    m.bot.health = 40;
    Object.assign(m.player, { x: pickup.x, z: pickup.z + 0.6 });
    const pose = { x: pickup.x, z: pickup.z - 0.6, yaw: 0 }; // facing away from the player
    hold(m, SIM_DT, pose);
    expect(m.player.health).toBe(40 + PICKUP.heal);
    expect(m.bot.health).toBe(40);
    expect(pickup.active).toBe(false);
  });

  it("FR-15: a hurt bot that is not engaging heads for a visible pickup", () => {
    const m = started();
    const pickup = m.pickups[1]; // (15, 0)
    Object.assign(m.player, { x: 12, z: -16 }); // behind the bot, outside its view cone
    Object.assign(m.bot, { x: 15, z: -8, yaw: Math.PI, health: BOT.lowHealth - 10 });
    const start = distance(m.bot, pickup);
    hold(m, 1);
    expect(m.bot.state).toBe("patrol");
    expect(m.bot.target).toBe(pickup);
    expect(distance(m.bot, pickup)).toBeLessThan(start - 2);
  });
});

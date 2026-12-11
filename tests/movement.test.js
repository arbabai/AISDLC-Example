import { describe, it, expect } from "vitest";
import { PLAYER } from "../src/game/constants.js";
import { createArena } from "../src/game/arena.js";
import { movePlayer } from "../src/game/player.js";
import { distance } from "../src/game/geometry.js";

const NO_INPUT = { forward: 0, turn: 0, fire: false, reload: false };

// A player in the open middle of the south half, facing north (-Z), nothing in the way for > 8 m.
function openPlayer() {
  return { x: -15, z: 14, yaw: 0, health: 100 };
}

function hold(player, arena, controls, seconds, rate) {
  const dt = 1 / rate;
  for (let i = 0; i < Math.round(seconds * rate); i++) movePlayer(player, { ...NO_INPUT, ...controls }, dt, arena);
}

describe("player movement and collision", () => {
  const arena = createArena();

  it("AC-4: forward/back distance is frame-rate independent", () => {
    for (const forward of [1, -1]) {
      const results = [30, 120].map((rate) => {
        const p = openPlayer();
        if (forward === -1) p.z = 2; // room behind the player as well
        const start = { x: p.x, z: p.z };
        hold(p, arena, { forward }, 1, rate);
        return { moved: distance(start, p), dz: p.z - start.z };
      });
      for (const r of results) {
        expect(r.moved).toBeGreaterThan(PLAYER.moveSpeed * 0.98);
        expect(r.moved).toBeLessThan(PLAYER.moveSpeed * 1.02);
        // facing -Z: forward decreases z, backward increases it
        expect(Math.sign(r.dz)).toBe(-forward);
      }
    }
  });

  it("AC-5: turning is frame-rate independent and does not move the player", () => {
    for (const turn of [1, -1]) {
      for (const rate of [30, 120]) {
        const p = openPlayer();
        hold(p, arena, { turn }, 1, rate);
        expect(p.yaw).toBeCloseTo(turn * PLAYER.turnSpeed, 2);
        expect(Math.abs(p.yaw - turn * PLAYER.turnSpeed)).toBeLessThan(PLAYER.turnSpeed * 0.02);
        expect(p.x).toBe(-15);
        expect(p.z).toBe(14);
      }
    }
  });

  it("AC-6: cannot pass through walls or obstacles, and can slide along them", () => {
    // Walk into every box from each side, and into the outer walls, for 3 s each.
    for (const box of arena.boxes.filter((b) => b.kind === "cover")) {
      const cx = (box.minX + box.maxX) / 2;
      const cz = (box.minZ + box.maxZ) / 2;
      const approaches = [
        { x: cx, z: box.maxZ + 1.2, yaw: 0 }, // from the south, facing north
        { x: cx, z: box.minZ - 1.2, yaw: Math.PI }, // from the north, facing south
        { x: box.maxX + 1.2, z: cz, yaw: Math.PI / 2 }, // from the east, facing west
        { x: box.minX - 1.2, z: cz, yaw: -Math.PI / 2 }, // from the west, facing east
      ];
      for (const a of approaches) {
        const p = { ...a, health: 100 };
        for (let i = 0; i < 180; i++) {
          movePlayer(p, { ...NO_INPUT, forward: 1 }, 1 / 60, arena);
          const overlapX = p.x + PLAYER.radius > box.minX + 1e-6 && p.x - PLAYER.radius < box.maxX - 1e-6;
          const overlapZ = p.z + PLAYER.radius > box.minZ + 1e-6 && p.z - PLAYER.radius < box.maxZ - 1e-6;
          // The circle never penetrates the box (checking the bounding square is stricter near corners,
          // so only test penetration on the axis of approach where the circle is level with the box).
          if (Math.abs(p.x - cx) < 0.01 || Math.abs(p.z - cz) < 0.01) expect(overlapX && overlapZ).toBe(false);
        }
      }
    }
    // Outer walls: run in each direction for 10 s; stay inside the arena.
    for (const yaw of [0, Math.PI / 2, Math.PI, -Math.PI / 2, 0.7, 2.5]) {
      const p = { x: -15, z: 14, yaw, health: 100 };
      hold(p, arena, { forward: 1 }, 10, 60);
      expect(Math.abs(p.x)).toBeLessThanOrEqual(arena.halfSize - PLAYER.radius + 1e-6);
      expect(Math.abs(p.z)).toBeLessThanOrEqual(arena.halfSize - PLAYER.radius + 1e-6);
    }
    // Sliding: walking diagonally into the north wall still moves along it.
    const p = { x: -10, z: -arena.halfSize + PLAYER.radius + 0.01, yaw: Math.PI / 4, health: 100 };
    const x0 = p.x;
    hold(p, arena, { forward: 1 }, 0.5, 60);
    expect(p.x).toBeLessThan(x0 - 1);
  });

  it("AC-36: a single very long step does not tunnel through a wall", () => {
    const cover = arena.boxes.find((b) => b.kind === "cover");
    const cx = (cover.minX + cover.maxX) / 2;
    const p = { x: cx, z: cover.maxZ + 0.6, yaw: 0, health: 100 };
    movePlayer(p, { ...NO_INPUT, forward: 1 }, 1, arena); // 1 s in one step = 6 m, more than the box depth
    expect(p.z).toBeGreaterThanOrEqual(cover.maxZ + PLAYER.radius - 1e-6);
  });
});

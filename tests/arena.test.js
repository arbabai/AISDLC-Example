import { describe, it, expect } from "vitest";
import { BOT, EYE_HEIGHT, PLAYER } from "../src/game/constants.js";
import { createArena } from "../src/game/arena.js";
import { hasLineOfSight, pointInBox } from "../src/game/geometry.js";

describe("arena layout", () => {
  const arena = createArena();
  const cover = arena.boxes.filter((b) => b.kind === "cover");

  it("AC-32: camera at eye height, enclosed by walls, cover blocks line of sight, spawns hidden from each other", () => {
    expect(EYE_HEIGHT).toBeGreaterThan(1.4);
    expect(EYE_HEIGHT).toBeLessThan(1.9);

    // Enclosed: the four walls span the full side on every edge.
    const walls = arena.boxes.filter((b) => b.kind === "wall");
    const h = arena.halfSize;
    const spans = (b) => b.minX <= -h && b.maxX >= h && b.minZ <= -h && b.maxZ >= h;
    expect(walls.some((b) => b.maxZ <= -h + 1e-9 && b.minX <= -h && b.maxX >= h)).toBe(true); // north
    expect(walls.some((b) => b.minZ >= h - 1e-9 && b.minX <= -h && b.maxX >= h)).toBe(true); // south
    expect(walls.some((b) => b.maxX <= -h + 1e-9 && b.minZ <= -h && b.maxZ >= h)).toBe(true); // west
    expect(walls.some((b) => b.minX >= h - 1e-9 && b.minZ <= -h && b.maxZ >= h)).toBe(true); // east
    expect(walls.some(spans)).toBe(false); // no wall covers the play area itself

    // At least 4 cover blocks, each of which blocks line of sight through its middle.
    expect(cover.length).toBeGreaterThanOrEqual(4);
    for (const b of cover) {
      const cz = (b.minZ + b.maxZ) / 2;
      expect(hasLineOfSight({ x: b.minX - 0.5, z: cz }, { x: b.maxX + 0.5, z: cz }, arena.boxes)).toBe(false);
    }

    // Every box blocks shots and sight in full (2D rules), so each must also be drawn taller than
    // the bot and the eye: otherwise the bot would be visible over cover it cannot be shot through.
    for (const b of arena.boxes) {
      expect(b.height).toBeGreaterThan(BOT.height);
      expect(b.height).toBeGreaterThan(EYE_HEIGHT);
    }

    // Spawns are inside the arena, not inside cover, and cannot see each other.
    for (const s of [arena.playerSpawn, arena.botSpawn]) {
      expect(Math.abs(s.x)).toBeLessThan(h - PLAYER.radius);
      expect(Math.abs(s.z)).toBeLessThan(h - PLAYER.radius);
      expect(arena.boxes.some((b) => pointInBox(s, b))).toBe(false);
    }
    expect(hasLineOfSight(arena.playerSpawn, arena.botSpawn, arena.boxes)).toBe(false);

    // Pickups and patrol waypoints are reachable (not inside any box).
    for (const p of [...arena.pickupSpots, ...arena.waypoints]) {
      expect(arena.boxes.some((b) => pointInBox(p, b))).toBe(false);
    }
  });
});

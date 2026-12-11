// The arena floor plan: a closed square with cover blocks, spawn points, pickup spots
// and patrol waypoints. Plain data, shared by the simulation and the renderer.

const HALF = 18;
const WALL_THICKNESS = 1;

function box(cx, cz, sizeX, sizeZ, kind, height) {
  return {
    minX: cx - sizeX / 2,
    maxX: cx + sizeX / 2,
    minZ: cz - sizeZ / 2,
    maxZ: cz + sizeZ / 2,
    kind,
    height,
  };
}

function walls(half) {
  const t = WALL_THICKNESS;
  const span = 2 * half + 2 * t;
  return [
    box(0, -half - t / 2, span, t, "wall", 4), // north
    box(0, half + t / 2, span, t, "wall", 4), // south
    box(-half - t / 2, 0, t, span, "wall", 4), // west
    box(half + t / 2, 0, t, span, "wall", 4), // east
  ];
}

/** The game arena. `withCover: false` gives an empty arena for the balance duels (AC-17). */
export function createArena({ withCover = true, withPickups = true } = {}) {
  const cover = withCover
    ? [
        box(0, 0, 4, 4, "cover", 3), // central pillar: hides the spawns from each other
        box(-8, -8, 3, 3, "cover", 2.4),
        box(8, -8, 3, 3, "cover", 2.4),
        box(-8, 8, 3, 3, "cover", 2.4),
        box(8, 8, 3, 3, "cover", 2.4),
        box(-12, 0, 1.5, 6, "cover", 2.5),
        box(12, 0, 1.5, 6, "cover", 2.5),
        // Every block is taller than the bot: shots and sight are blocked in full (2D rules),
        // so low walls would show a bot that cannot be hit (verification finding BV-1).
        box(0, -9, 6, 1.5, "cover", 2.2),
        box(0, 9, 6, 1.5, "cover", 2.2),
      ]
    : [];
  return {
    halfSize: HALF,
    boxes: [...walls(HALF), ...cover],
    playerSpawn: { x: 0, z: 15, yaw: 0 }, // south side, facing north
    botSpawn: { x: 0, z: -15, yaw: Math.PI }, // north side, facing south
    pickupSpots: withPickups ? [{ x: -15, z: 0 }, { x: 15, z: 0 }] : [],
    waypoints: [
      { x: -14, z: -14 },
      { x: 0, z: -14 },
      { x: 14, z: -14 },
      { x: 14, z: 0 },
      { x: 14, z: 14 },
      { x: 0, z: 14 },
      { x: -14, z: 14 },
      { x: -14, z: 0 },
      { x: -4, z: -4.5 },
      { x: 4, z: 4.5 },
    ],
  };
}

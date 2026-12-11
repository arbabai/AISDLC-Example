// 2D geometry on the floor plan (X/Z). The game has no vertical movement (ADR-0002),
// so collision and shots are solved in 2D and only drawn in 3D.
// Heading convention matches Three.js: yaw 0 faces -Z, positive yaw turns left.

const EPS = 1e-9;

export function forwardFromYaw(yaw) {
  return { x: -Math.sin(yaw), z: -Math.cos(yaw) };
}

/** Yaw that faces from `from` towards `to`. */
export function yawTowards(from, to) {
  return Math.atan2(-(to.x - from.x), -(to.z - from.z));
}

/** Wraps an angle into (-PI, PI]. */
export function normalizeAngle(a) {
  let r = a % (2 * Math.PI);
  if (r <= -Math.PI) r += 2 * Math.PI;
  if (r > Math.PI) r -= 2 * Math.PI;
  return r;
}

export function distance(a, b) {
  return Math.hypot(b.x - a.x, b.z - a.z);
}

/**
 * Bearing of `target` relative to where the viewer faces: 0 = straight ahead,
 * positive = to the left, ±PI = behind. Used for the damage-direction indicator.
 */
export function relativeBearing(viewer, viewerYaw, target) {
  return normalizeAngle(yawTowards(viewer, target) - viewerYaw);
}

export function pointInBox(p, box) {
  return p.x > box.minX && p.x < box.maxX && p.z > box.minZ && p.z < box.maxZ;
}

/** Pushes a circle at `pos` out of `box`. Mutates `pos`. Returns true if it moved. */
export function pushCircleOutOfBox(pos, radius, box) {
  const qx = Math.min(Math.max(pos.x, box.minX), box.maxX);
  const qz = Math.min(Math.max(pos.z, box.minZ), box.maxZ);
  const dx = pos.x - qx;
  const dz = pos.z - qz;
  const d = Math.hypot(dx, dz);
  if (d >= radius) return false;
  if (d > EPS) {
    pos.x = qx + (dx / d) * radius;
    pos.z = qz + (dz / d) * radius;
    return true;
  }
  // Centre is inside the box: leave through the nearest face.
  const exits = [
    { d: pos.x - box.minX, x: box.minX - radius, z: pos.z },
    { d: box.maxX - pos.x, x: box.maxX + radius, z: pos.z },
    { d: pos.z - box.minZ, x: pos.x, z: box.minZ - radius },
    { d: box.maxZ - pos.z, x: pos.x, z: box.maxZ + radius },
  ];
  const best = exits.reduce((a, b) => (b.d < a.d ? b : a));
  pos.x = best.x;
  pos.z = best.z;
  return true;
}

/**
 * Moves a circle by (dx, dz) through the boxes, in sub-steps short enough that it cannot
 * tunnel through thin geometry however long the frame (AC-36). Mutates `entity`.
 */
export function moveCircle(entity, dx, dz, radius, boxes) {
  const length = Math.hypot(dx, dz);
  const steps = Math.max(1, Math.ceil(length / (radius * 0.5)));
  for (let i = 0; i < steps; i++) {
    entity.x += dx / steps;
    entity.z += dz / steps;
    // Two passes settle corners where two boxes meet.
    for (let pass = 0; pass < 2; pass++) {
      for (const box of boxes) pushCircleOutOfBox(entity, radius, box);
    }
  }
}

/** Pushes a circle out of every box it overlaps. Mutates `entity`. */
export function resolveBoxes(entity, radius, boxes) {
  for (let pass = 0; pass < 2; pass++) {
    for (const box of boxes) pushCircleOutOfBox(entity, radius, box);
  }
}

/** Pushes circle `a` out of circle `b` (b does not move). Mutates `a`. */
export function separateCircles(a, ra, b, rb) {
  const dx = a.x - b.x;
  const dz = a.z - b.z;
  const d = Math.hypot(dx, dz);
  const min = ra + rb;
  if (d >= min) return;
  if (d < EPS) {
    a.x = b.x + min; // exactly on top of each other: pick a side
    return;
  }
  a.x = b.x + (dx / d) * min;
  a.z = b.z + (dz / d) * min;
}

/** Distance along a unit ray to an axis-aligned box, or Infinity. Slab method. */
export function rayBox(origin, dir, box) {
  let tMin = 0;
  let tMax = Infinity;
  for (const [o, d, lo, hi] of [
    [origin.x, dir.x, box.minX, box.maxX],
    [origin.z, dir.z, box.minZ, box.maxZ],
  ]) {
    if (Math.abs(d) < EPS) {
      if (o < lo || o > hi) return Infinity;
    } else {
      let t1 = (lo - o) / d;
      let t2 = (hi - o) / d;
      if (t1 > t2) [t1, t2] = [t2, t1];
      tMin = Math.max(tMin, t1);
      tMax = Math.min(tMax, t2);
      if (tMin > tMax) return Infinity;
    }
  }
  return tMin;
}

/** Distance along a unit ray to a circle, or Infinity. A ray starting inside hits at 0. */
export function rayCircle(origin, dir, center, radius) {
  const ox = origin.x - center.x;
  const oz = origin.z - center.z;
  const b = ox * dir.x + oz * dir.z;
  const c = ox * ox + oz * oz - radius * radius;
  if (c <= 0) return 0;
  const disc = b * b - c;
  if (disc < 0 || b > 0) return Infinity;
  return -b - Math.sqrt(disc);
}

/** Nearest box hit along a ray, or Infinity. */
export function rayBoxes(origin, dir, boxes) {
  let best = Infinity;
  for (const box of boxes) best = Math.min(best, rayBox(origin, dir, box));
  return best;
}

/** True if nothing in `boxes` blocks the straight line from a to b. */
export function hasLineOfSight(a, b, boxes) {
  const len = distance(a, b);
  if (len < EPS) return true;
  const dir = { x: (b.x - a.x) / len, z: (b.z - a.z) / len };
  return rayBoxes(a, dir, boxes) >= len;
}

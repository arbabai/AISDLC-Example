// The computer opponent (FR-8, FR-9). A small state machine:
//   patrol  - walk between waypoints (or to a health pickup when hurt and nobody is in sight)
//   chase   - the player is visible: face them, keep a fighting distance, strafe, shoot
//   search  - sight was lost: go to the last known position, look around, then patrol
// It is beatable by design: imperfect aim, a reaction delay after each (re)sighting and a
// limited fire rate. All randomness uses the match's seeded RNG.

import { BOT, PLAYER } from "./constants.js";
import { castShot } from "./weapon.js";
import { distance, hasLineOfSight, moveCircle, normalizeAngle, yawTowards } from "./geometry.js";

const ARRIVE_DISTANCE = 1;
const LOOK_AROUND_SPEED = 1.6;
const PROGRESS_EPS = 0.05;

export function createBot(spawn) {
  return {
    x: spawn.x,
    z: spawn.z,
    yaw: spawn.yaw,
    health: BOT.maxHealth,
    state: "patrol",
    target: null,
    waypointIndex: -1,
    lastKnown: null,
    reactionTimer: 0,
    fireCooldown: 0,
    searchTimer: 0,
    strafeDir: 1,
    strafeTimer: 0,
    bestDistance: Infinity,
    stuckTimer: 0,
  };
}

export function canSeePlayer(bot, player, boxes) {
  return hasLineOfSight(bot, player, boxes);
}

export function inFieldOfView(bot, player) {
  return Math.abs(normalizeAngle(yawTowards(bot, player) - bot.yaw)) <= BOT.fieldOfView / 2;
}

/** The bot has seen the player: start (or restart) a chase, including the reaction delay. */
export function engage(bot, player) {
  bot.state = "chase";
  bot.reactionTimer = BOT.reactionDelay;
  bot.lastKnown = { x: player.x, z: player.z };
}

/** The bot was shot while not chasing: it turns to investigate where the shot came from. */
export function alert(bot, player) {
  if (bot.state === "chase") return;
  startSearch(bot, { x: player.x, z: player.z });
  bot.yaw = yawTowards(bot, player);
}

function startSearch(bot, where) {
  bot.state = "search";
  bot.lastKnown = where;
  setTarget(bot, where);
  bot.searchTimer = BOT.searchDuration;
}

function setTarget(bot, target) {
  bot.target = target;
  bot.bestDistance = Infinity;
  bot.stuckTimer = 0;
}

function pickWaypoint(bot, arena, rng) {
  const n = arena.waypoints.length;
  let i = rng.int(n);
  if (i === bot.waypointIndex) i = (i + 1 + rng.int(n - 1)) % n;
  bot.waypointIndex = i;
  setTarget(bot, arena.waypoints[i]);
}

/** Walks towards bot.target. Returns the distance left. Tracks progress for stuck detection (AC-40). */
function walkToTarget(bot, dt, boxes) {
  const d = distance(bot, bot.target);
  if (d > 1e-6) {
    const stepLen = Math.min(d, BOT.moveSpeed * dt);
    moveCircle(bot, ((bot.target.x - bot.x) / d) * stepLen, ((bot.target.z - bot.z) / d) * stepLen, BOT.radius, boxes);
    bot.yaw = turnTowards(bot.yaw, yawTowards(bot, bot.target), BOT.turnSpeed * dt);
  }
  const left = distance(bot, bot.target);
  if (left < bot.bestDistance - PROGRESS_EPS) {
    bot.bestDistance = left;
    bot.stuckTimer = 0;
  } else {
    bot.stuckTimer += dt;
  }
  return left;
}

function turnTowards(current, desired, maxStep) {
  const diff = normalizeAngle(desired - current);
  return normalizeAngle(current + Math.max(-maxStep, Math.min(maxStep, diff)));
}

function nearestVisiblePickup(bot, match) {
  let best = null;
  for (const p of match.pickups) {
    if (!p.active || !hasLineOfSight(bot, p, match.arena.boxes)) continue;
    if (!best || distance(bot, p) < distance(bot, best)) best = p;
  }
  return best;
}

function patrol(bot, match, dt) {
  const { arena, rng } = match;
  if (bot.health < BOT.lowHealth) {
    const pickup = nearestVisiblePickup(bot, match);
    if (pickup && bot.target !== pickup) setTarget(bot, pickup);
  }
  if (!bot.target || (bot.target.active === false)) pickWaypoint(bot, arena, rng);
  const left = walkToTarget(bot, dt, arena.boxes);
  if (left < ARRIVE_DISTANCE || bot.stuckTimer >= BOT.stuckTimeout) pickWaypoint(bot, arena, rng);
}

function search(bot, match, dt) {
  const arrived = distance(bot, bot.target) < ARRIVE_DISTANCE || bot.stuckTimer >= BOT.stuckTimeout;
  if (!arrived) {
    walkToTarget(bot, dt, match.arena.boxes);
    return;
  }
  // At the last known position: look around until the search time runs out.
  bot.yaw = normalizeAngle(bot.yaw + LOOK_AROUND_SPEED * dt);
  bot.searchTimer -= dt;
  if (bot.searchTimer <= 0) {
    bot.state = "patrol";
    bot.target = null;
  }
}

function chase(bot, match, dt, events) {
  const { player, arena, rng } = match;
  bot.lastKnown = { x: player.x, z: player.z };
  bot.yaw = yawTowards(bot, player);

  // Keep a fighting distance and strafe sideways, changing direction now and then.
  const d = distance(bot, player);
  const toward = { x: (player.x - bot.x) / d, z: (player.z - bot.z) / d };
  const side = { x: -toward.z, z: toward.x };
  const radial = d > BOT.preferredRange.max ? 1 : d < BOT.preferredRange.min ? -1 : 0;
  bot.strafeTimer -= dt;
  if (bot.strafeTimer <= 0) {
    bot.strafeDir = rng.next() < 0.5 ? -1 : 1;
    bot.strafeTimer = rng.range(0.8, 1.8);
  }
  const before = { x: bot.x, z: bot.z };
  const vx = toward.x * radial * BOT.moveSpeed + side.x * bot.strafeDir * BOT.strafeSpeed;
  const vz = toward.z * radial * BOT.moveSpeed + side.z * bot.strafeDir * BOT.strafeSpeed;
  moveCircle(bot, vx * dt, vz * dt, BOT.radius, arena.boxes);
  // Blocked sideways by a wall or cover: strafe the other way.
  if (distance(before, bot) < 0.3 * Math.hypot(vx, vz) * dt) bot.strafeDir = -bot.strafeDir;

  bot.reactionTimer -= dt;
  if (bot.reactionTimer <= 0 && bot.fireCooldown <= 1e-6) {
    const aim = yawTowards(bot, player) + rng.range(-BOT.aimSpread, BOT.aimSpread);
    const shot = castShot(bot, aim, arena.boxes, { pos: player, radius: PLAYER.radius });
    events.push({ type: "shot", by: "bot", from: { x: bot.x, z: bot.z }, to: shot.end, hit: shot.hit });
    bot.fireCooldown = BOT.fireInterval;
  }
}

/** Advances the bot by one step. Bot shots are reported as `shot` events; the match applies damage. */
export function updateBot(match, dt, events) {
  const { bot, player, arena } = match;
  bot.fireCooldown = Math.max(0, bot.fireCooldown - dt);

  const visible = canSeePlayer(bot, player, arena.boxes);
  if (bot.state === "chase") {
    if (!visible) startSearch(bot, bot.lastKnown);
  } else if (visible && inFieldOfView(bot, player)) {
    engage(bot, player);
  }

  if (bot.state === "chase") chase(bot, match, dt, events);
  else if (bot.state === "search") search(bot, match, dt);
  else patrol(bot, match, dt);
}

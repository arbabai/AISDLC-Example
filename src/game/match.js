// The match: one player, one bot, one arena. `step()` is the only function that advances
// game time (fixed timestep, ADR-0002); it returns the events of that step
// (shot, hit, hurt, pickup, reload, reloaded, win, lose) for the renderer, HUD and audio.

import { BOT, HURT_FLASH_MIN_INTERVAL, PLAYER, WEAPON } from "./constants.js";
import { createArena } from "./arena.js";
import { createRng } from "./rng.js";
import { alert, createBot, updateBot } from "./bot.js";
import { relativeBearing, resolveBoxes, separateCircles } from "./geometry.js";
import { movePlayer } from "./player.js";
import { updatePickups } from "./pickups.js";
import { applyDamage, castShot, createWeapon, requestReload, tryFire, updateWeapon } from "./weapon.js";

function freshState(seed, arena) {
  const { playerSpawn } = arena;
  return {
    phase: "start",
    time: 0,
    seed,
    rng: createRng(seed),
    arena,
    player: {
      x: playerSpawn.x,
      z: playerSpawn.z,
      yaw: playerSpawn.yaw,
      health: PLAYER.maxHealth,
      weapon: createWeapon(),
      lastFlashTime: -Infinity,
    },
    bot: createBot(arena.botSpawn),
    pickups: arena.pickupSpots.map((p) => ({ x: p.x, z: p.z, active: true, timer: 0 })),
  };
}

export function createMatch({ seed = 1, arena = createArena() } = {}) {
  return freshState(seed, arena);
}

/** Resets everything for a new match and starts it straight away (FR-10, AC-19). */
export function restart(match, seed = match.seed + 1) {
  Object.assign(match, freshState(seed, match.arena));
  match.phase = "playing";
}

/** Pauses a running match; used for Esc/P and for focus or visibility loss (FR-12). */
export function pause(match) {
  if (match.phase === "playing") match.phase = "paused";
}

/**
 * Applies a menu action from the keyboard:
 * - "confirm" (Enter or the Start button): start, resume or restart
 * - "pause" (Esc or P): toggle pause during a match
 */
export function handleAction(match, action) {
  if (action === "confirm") {
    if (match.phase === "start" || match.phase === "paused") match.phase = "playing";
    else if (match.phase === "won" || match.phase === "lost") restart(match);
  } else if (action === "pause") {
    if (match.phase === "playing") match.phase = "paused";
    else if (match.phase === "paused") match.phase = "playing";
  }
}

/** Applies a bot hit to the player, with a rate-limited vignette flash (NFR-5, AC-25). */
function hurtPlayer(match, events) {
  const { player, bot } = match;
  applyDamage(player, BOT.damage);
  const flash = match.time - player.lastFlashTime >= HURT_FLASH_MIN_INTERVAL - 1e-9;
  if (flash) player.lastFlashTime = match.time;
  events.push({ type: "hurt", amount: BOT.damage, bearing: relativeBearing(player, player.yaw, bot), flash });
}

/**
 * Advances a running match by `dt` seconds. `controls` is
 * { forward: -1|0|1, turn: -1|0|1, fire: boolean, reload: boolean }.
 * Does nothing unless the match is playing (AC-2, AC-18, AC-20).
 */
export function step(match, controls, dt) {
  if (match.phase !== "playing") return [];
  const events = [];
  const { player, bot, arena } = match;
  match.time += dt;

  movePlayer(player, controls, dt, arena);
  separateCircles(player, PLAYER.radius, bot, BOT.radius);
  resolveBoxes(player, PLAYER.radius, arena.boxes); // a push from the bot must not end inside cover

  const botEventsFrom = events.length;
  updateBot(match, dt, events);
  separateCircles(bot, BOT.radius, player, PLAYER.radius);
  resolveBoxes(bot, BOT.radius, arena.boxes);
  for (const e of events.slice(botEventsFrom)) {
    if (e.type === "shot" && e.by === "bot" && e.hit) hurtPlayer(match, events);
  }
  updatePickups(match, dt, events);

  updateWeapon(player.weapon, dt, events);
  if (controls.reload) requestReload(player.weapon, events);
  if (controls.fire && tryFire(player.weapon, events)) {
    const shot = castShot(player, player.yaw, arena.boxes, { pos: bot, radius: BOT.hitRadius });
    events.push({ type: "shot", by: "player", from: { x: player.x, z: player.z }, to: shot.end, hit: shot.hit });
    if (shot.hit) {
      applyDamage(bot, WEAPON.damage);
      alert(bot, player);
      events.push({ type: "hit", target: "bot" });
    }
  }

  // Deaths are resolved after both sides have acted, so simultaneous deaths are possible;
  // in that case the player loses (spec D-2, AC-35).
  if (player.health <= 0) {
    match.phase = "lost";
    events.push({ type: "lose" });
  } else if (bot.health <= 0) {
    match.phase = "won";
    events.push({ type: "win" });
  }
  return events;
}

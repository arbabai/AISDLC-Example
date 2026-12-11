// HUD and overlay screens (FR-11, FR-12, FR-13, FR-14). Plain DOM: numbers, bars, the
// crosshair, hit marker, damage-direction indicator, hurt vignette and the start, pause
// and result screens. Result text is also announced in a live region (NFR-5).

import { BOT, PLAYER, WEAPON } from "../game/constants.js";
import { createFlashLimiter } from "./flash-limit.js";

const $ = (id) => document.getElementById(id);

/** Restarts a CSS animation by removing and re-adding its class. */
function retrigger(el, className) {
  el.classList.remove(className);
  void el.offsetWidth; // force a reflow so the animation runs again
  el.classList.add(className);
}

export function createHud() {
  const el = {
    hud: $("hud"),
    start: $("start-screen"),
    pause: $("pause-screen"),
    result: $("result-screen"),
    resultTitle: $("result-title"),
    resultDetail: $("result-detail"),
    playerBar: $("player-bar"),
    playerHp: $("player-hp"),
    botBar: $("bot-bar"),
    botHp: $("bot-hp"),
    ammo: $("ammo"),
    ammoMax: $("ammo-max"),
    reload: $("reload-state"),
    mute: $("mute-state"),
    hitmarker: $("hitmarker"),
    indicator: $("damage-indicator"),
    vignette: $("vignette"),
    announcer: $("announcer"),
    noWebgl: $("nowebgl-screen"),
  };
  el.ammoMax.textContent = `/ ${WEAPON.magazine}`;
  let phase = null;
  let indicatorTimer = 0;
  const hitmarkerLimit = createFlashLimiter(); // at most 3 per second (NFR-5)
  const last = {};

  function setText(key, node, value) {
    if (last[key] === value) return;
    last[key] = value;
    node.textContent = value;
  }

  function setBar(key, node, value, max) {
    const ratio = Math.max(0, Math.min(1, value / max));
    if (last[key] === ratio) return;
    last[key] = ratio;
    node.style.transform = `scaleX(${ratio})`;
    node.classList.toggle("low", ratio <= 0.3);
  }

  function showPhase(match) {
    el.start.hidden = match.phase !== "start";
    el.pause.hidden = match.phase !== "paused";
    el.result.hidden = match.phase !== "won" && match.phase !== "lost";
    el.hud.hidden = match.phase === "start";
    // Hide the mouse pointer while playing so it never covers the crosshair.
    document.body.classList.toggle("playing", match.phase === "playing");
    if (match.phase === "won" || match.phase === "lost") {
      const won = match.phase === "won";
      el.resultTitle.textContent = won ? "You win" : "You lose";
      el.resultTitle.className = won ? "win" : "lose";
      el.resultDetail.textContent = won
        ? `Bot destroyed with ${Math.ceil(match.player.health)} health left.`
        : `The bot survived with ${Math.ceil(match.bot.health)} health.`;
      el.announcer.textContent = `${el.resultTitle.textContent}. ${el.resultDetail.textContent} Press Enter to play again.`;
      document.getElementById("restart-button").focus({ preventScroll: true });
    } else if (match.phase === "paused") {
      el.announcer.textContent = "Paused. Press Escape, P or Enter to resume.";
    } else if (match.phase === "playing") {
      el.announcer.textContent = "";
      el.vignette.classList.remove("low");
    }
  }

  return {
    showNoWebgl() {
      el.start.hidden = true;
      el.noWebgl.hidden = false;
    },

    setMuted(muted) {
      el.mute.textContent = muted ? "off" : "on";
    },

    onEvent(e, time) {
      if (e.type === "hit" && e.target === "bot" && hitmarkerLimit.allow(time)) retrigger(el.hitmarker, "show");
      if (e.type === "hurt") {
        if (e.flash) retrigger(el.vignette, "flash");
        // The indicator points at the bot; positive bearing means "to the left",
        // which is an anticlockwise (negative) CSS rotation.
        el.indicator.style.transform = `translate(-50%, -50%) rotate(${-e.bearing}rad)`;
        el.indicator.classList.add("show");
        indicatorTimer = 0.25;
      }
    },

    update(match, dt) {
      if (match.phase !== phase) {
        phase = match.phase;
        showPhase(match);
      }
      const { player, bot } = match;
      setText("php", el.playerHp, String(Math.ceil(player.health)));
      setBar("pbar", el.playerBar, player.health, PLAYER.maxHealth);
      setText("bhp", el.botHp, String(Math.ceil(bot.health)));
      setBar("bbar", el.botBar, bot.health, BOT.maxHealth);
      setText("ammo", el.ammo, String(player.weapon.ammo));
      const reloading = player.weapon.reloadTimer > 0;
      if (last.reloading !== reloading) {
        last.reloading = reloading;
        el.reload.hidden = !reloading;
      }
      el.vignette.classList.toggle("low", match.phase === "playing" && player.health <= 30);
      if (indicatorTimer > 0) {
        indicatorTimer -= dt;
        if (indicatorTimer <= 0) el.indicator.classList.remove("show");
      }
    },
  };
}

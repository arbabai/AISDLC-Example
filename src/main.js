// Entry point: wires the pure game simulation to the keyboard, the 3D view and the HUD.
// The simulation runs in fixed steps (ADR-0002); rendering interpolates between steps.

import { MAX_FRAME_TIME, SIM_DT } from "./game/constants.js";
import { createMatch, handleAction, pause, step } from "./game/match.js";
import { consumeLatches, createInput, onKeyDown, onKeyUp, readControls, releaseAll, takeActions } from "./input.js";
import { createView, webglAvailable } from "./render/scene.js";
import { createEffects } from "./render/effects.js";
import { createHud } from "./ui/hud.js";
import { createSfx, soundForEvent } from "./audio/sfx.js";

function pose(match) {
  const { player, bot } = match;
  return { px: player.x, pz: player.z, pyaw: player.yaw, bx: bot.x, bz: bot.z, byaw: bot.yaw };
}

function start() {
  const hud = createHud();
  // Seed from the clock so every match in the browser plays differently;
  // tests use fixed seeds instead.
  const match = createMatch({ seed: Date.now() % 2147483647 });

  let view;
  try {
    if (!webglAvailable()) throw new Error("WebGL is not available");
    view = createView(document.getElementById("view"), match.arena);
  } catch (error) {
    console.error(error);
    hud.showNoWebgl();
    return;
  }
  const effects = createEffects(view.scene);
  const input = createInput();
  const sfx = createSfx();

  window.addEventListener("keydown", (e) => {
    sfx.unlock(); // browsers allow audio only after a user gesture
    onKeyDown(input, e);
  });
  window.addEventListener("pointerdown", () => sfx.unlock());
  window.addEventListener("keyup", (e) => onKeyUp(input, e));
  const loseFocus = () => {
    releaseAll(input);
    pause(match);
  };
  window.addEventListener("blur", loseFocus);
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) loseFocus();
  });
  const confirm = () => input.actions.push("confirm");
  document.getElementById("start-button").addEventListener("click", confirm);
  document.getElementById("restart-button").addEventListener("click", confirm);

  let prev = pose(match);
  let accumulator = 0;
  let last = performance.now();

  function dispatch(events) {
    for (const e of events) {
      view.onEvent(e);
      effects.onEvent(e);
      hud.onEvent(e);
      const sound = soundForEvent(e);
      if (sound) sfx.play(sound);
    }
  }

  function applyActions() {
    for (const action of takeActions(input)) {
      if (action === "mute") {
        hud.setMuted(sfx.toggleMute());
        continue;
      }
      const before = match.phase;
      handleAction(match, action);
      if (match.phase !== before) {
        // Presses made on a menu screen must not leak into the match as a shot or reload.
        consumeLatches(input);
        if (before === "won" || before === "lost") prev = pose(match);
      }
    }
  }

  function frame(now) {
    const dt = Math.min((now - last) / 1000, MAX_FRAME_TIME);
    last = now;
    applyActions();

    if (match.phase === "playing") {
      accumulator += dt;
      while (accumulator >= SIM_DT && match.phase === "playing") {
        prev = pose(match);
        dispatch(step(match, readControls(input), SIM_DT));
        consumeLatches(input);
        accumulator -= SIM_DT;
      }
    } else {
      accumulator = 0;
    }

    const alpha = match.phase === "playing" ? accumulator / SIM_DT : 1;
    effects.update(dt);
    view.render(match, prev, alpha, dt, now / 1000);
    hud.update(match, dt);
  }

  view.renderer.setAnimationLoop(frame);
}

start();

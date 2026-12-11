// Entry point: wires the pure game simulation to the keyboard, the 3D view and the HUD.
// The simulation runs in fixed steps (ADR-0002); rendering interpolates between steps.

import { MAX_FRAME_TIME, SIM_DT } from "./game/constants.js";
import { createMatch, handleAction, pause, step } from "./game/match.js";
import { consumeLatches, createInput, onKeyDown, onKeyUp, readControls, releaseAll, takeActions } from "./input.js";
import { createView, webglAvailable } from "./render/scene.js";
import { createEffects } from "./render/effects.js";
import { createHud } from "./ui/hud.js";
import { createFlashDirector } from "./ui/flash-limit.js";
import { createSfx, soundForEvent } from "./audio/sfx.js";
import { createFrameMonitor } from "./perf.js";

// Turn shadows off if a typical window of frames is slower than the p95 budget (NFR-1).
const P95_BUDGET_MS = 25;
const WARM_UP_S = 5;

function pose(match) {
  const { player, bot } = match;
  return { px: player.x, pz: player.z, pyaw: player.yaw, bx: bot.x, bz: bot.z, byaw: bot.yaw };
}

function start() {
  const hud = createHud();
  // One gate for every flashing effect, so the whole screen flashes at most 3 times a second (NFR-5).
  const flashes = createFlashDirector();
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

  // Performance: `?perf` in the URL shows a live readout for the AC-27 manual check.
  const showPerf = new URLSearchParams(location.search).has("perf");
  const perfPanel = document.getElementById("perf");
  perfPanel.hidden = !showPerf;
  const window60s = createFrameMonitor(3600); // about 60 s of frames, for the readout
  const recent = createFrameMonitor(180); // about 3 s, for the shadow fallback
  let playingTime = 0;
  let shadowsOn = true;
  let perfRefresh = 0;

  function trackPerformance(frameMs, dt) {
    if (match.phase !== "playing") return;
    playingTime += dt;
    if (playingTime < WARM_UP_S) return;
    window60s.push(frameMs);
    recent.push(frameMs);
    const r = recent.stats();
    if (shadowsOn && r.count >= 180 && r.p95Ms > P95_BUDGET_MS) {
      shadowsOn = false;
      view.setShadows(false);
      console.info(`Shadows turned off to keep the game smooth (p95 frame time ${r.p95Ms.toFixed(1)} ms).`);
    }
    perfRefresh -= dt;
    if (showPerf && perfRefresh <= 0) {
      perfRefresh = 0.5;
      const s = window60s.stats();
      perfPanel.textContent =
        `avg ${s.avgFps.toFixed(1)} fps  (last ${(s.count / Math.max(1, s.avgFps)).toFixed(0)} s)\n` +
        `p95 ${s.p95Ms.toFixed(1)} ms   shadows ${shadowsOn ? "on" : "off"}\n` +
        `${innerWidth}×${innerHeight} @${devicePixelRatio}x`;
    }
  }

  function dispatch(events) {
    for (const e of events) {
      const flash = flashes.decide(e, match.time);
      view.onEvent(e, flash);
      effects.onEvent(e);
      hud.onEvent(e, flash);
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
    const frameMs = now - last;
    const dt = Math.min(frameMs / 1000, MAX_FRAME_TIME);
    last = now;
    trackPerformance(frameMs, dt);
    applyActions();

    if (match.phase === "playing") {
      accumulator += dt;
      while (accumulator >= SIM_DT && match.phase === "playing") {
        prev = pose(match);
        dispatch(step(match, readControls(input), SIM_DT));
        view.addStride(Math.hypot(match.player.x - prev.px, match.player.z - prev.pz));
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

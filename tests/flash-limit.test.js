import { describe, it, expect } from "vitest";
import { HURT_FLASH_MIN_INTERVAL } from "../src/game/constants.js";
import { SIM_DT } from "../src/game/constants.js";
import { createDuel } from "../src/game/duel.js";
import { yawTowards } from "../src/game/geometry.js";
import { step } from "../src/game/match.js";
import { createFlashDirector, createFlashLimiter, isFlashEvent } from "../src/ui/flash-limit.js";

describe("flash rate limit for visual effects (NFR-5)", () => {
  it("NFR-5: an effect triggered 5 times per second flashes at most 3 times in any second", () => {
    const limiter = createFlashLimiter();
    const shown = [];
    for (let t = 0; t < 5; t += 0.2) if (limiter.allow(t)) shown.push(t);
    expect(shown.length).toBeGreaterThan(5); // still gives regular feedback
    for (let i = 1; i < shown.length; i++) {
      expect(shown[i] - shown[i - 1]).toBeGreaterThanOrEqual(HURT_FLASH_MIN_INTERVAL - 1e-9);
    }
    for (const t0 of shown) expect(shown.filter((t) => t >= t0 && t < t0 + 1).length).toBeLessThanOrEqual(3);
  });

  it("allows the first flash immediately and again after the interval", () => {
    const limiter = createFlashLimiter(0.5);
    expect(limiter.allow(10)).toBe(true);
    expect(limiter.allow(10.2)).toBe(false);
    expect(limiter.allow(10.5)).toBe(true);
  });
});

describe("flash limiter across a restart (finding IR2-1)", () => {
  it("FR-14: after a restart resets match time to 0, the first flash is allowed straight away", () => {
    const limiter = createFlashLimiter();
    expect(limiter.allow(90)).toBe(true); // last flash of a long first match
    expect(limiter.allow(0)).toBe(true); // first shot of the next match: time went back to 0
    expect(limiter.allow(0.2)).toBe(false); // and the 3-per-second limit applies again from there
    expect(limiter.allow(0.34)).toBe(true);
  });
});

describe("combined flash limit across all effects (IR2-2, NFR-5, AC-43)", () => {
  // Events from the real game step: the player fires at the maximum rate while the bot fights back.
  function flashMomentsInDuel(director, seed) {
    const m = createDuel(seed);
    const moments = [];
    let flashingEvents = 0;
    while (m.phase === "playing" && m.time < 30) {
      m.player.yaw = yawTowards(m.player, m.bot);
      for (const e of step(m, { forward: 0, turn: 0, fire: true, reload: false }, SIM_DT)) {
        if (isFlashEvent(e)) flashingEvents++;
        if (director.decide(e, m.time) && moments.at(-1) !== m.time) moments.push(m.time);
      }
    }
    return { moments, flashingEvents };
  }

  function expectAtMostThreePerSecond(moments) {
    for (const t0 of moments) expect(moments.filter((t) => t >= t0 && t < t0 + 1).length).toBeLessThanOrEqual(3);
  }

  it("AC-43: muzzle flashes, bot hit flash, hit marker and vignette together flash at most 3 times in any second", () => {
    for (const seed of [1, 2, 3]) {
      const { moments, flashingEvents } = flashMomentsInDuel(createFlashDirector(), seed);
      expect(flashingEvents).toBeGreaterThan(moments.length * 1.5); // the raw events would flash far more often
      expect(moments.length).toBeGreaterThan(3); // but feedback is still given regularly
      expectAtMostThreePerSecond(moments);
    }
  });

  it("AC-43: effects triggered in the same instant count as one flash", () => {
    const director = createFlashDirector();
    expect(director.decide({ type: "shot", by: "player", hit: true }, 5)).toBe(true);
    expect(director.decide({ type: "hit", target: "bot" }, 5)).toBe(true); // same step as the shot
    expect(director.decide({ type: "shot", by: "bot" }, 5.1)).toBe(false); // too soon after
  });

  it("AC-43: tracers, recoil and sounds are not flashes; a hurt event without a vignette flash is not a flash", () => {
    const director = createFlashDirector();
    expect(director.decide({ type: "reload", by: "player" }, 1)).toBe(false);
    expect(director.decide({ type: "hurt", bearing: 0, flash: false }, 1)).toBe(false);
    expect(director.decide({ type: "hurt", bearing: 0, flash: true }, 1)).toBe(true);
  });

  it("AC-43: the limit still holds, and feedback returns at once, across a restart", () => {
    const director = createFlashDirector();
    const first = flashMomentsInDuel(director, 4);
    expect(first.moments.length).toBeGreaterThan(0);
    const second = flashMomentsInDuel(director, 5); // a new match: time starts again at 0
    expect(second.moments[0]).toBeLessThan(1);
    expectAtMostThreePerSecond(second.moments);
  });
});

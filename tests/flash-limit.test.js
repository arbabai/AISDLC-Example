import { describe, it, expect } from "vitest";
import { HURT_FLASH_MIN_INTERVAL } from "../src/game/constants.js";
import { createFlashLimiter } from "../src/ui/flash-limit.js";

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

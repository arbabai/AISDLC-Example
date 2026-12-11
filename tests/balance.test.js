import { describe, it, expect } from "vitest";
import { botFirstShotHits, runDuel } from "../src/game/duel.js";

// Both scenarios run the real match step() with the real constants (G3 refinement):
// duel.js only sets up positions and supplies the player's input each step.

describe("game balance (seeded simulations of the real game step)", () => {
  it("AC-16: the bot hits 25–65% of its shots at 12 m, deterministically for the same seeds", () => {
    const seeds = Array.from({ length: 200 }, (_, i) => i + 1);
    const hits = seeds.map((s) => botFirstShotHits(s));
    const rate = hits.filter(Boolean).length / hits.length;
    expect(rate).toBeGreaterThanOrEqual(0.25);
    expect(rate).toBeLessThanOrEqual(0.65);
    expect(seeds.map((s) => botFirstShotHits(s))).toEqual(hits);
  });

  it("AC-17: over 100 seeded duels the player wins 60–95% and keeps ≤ 70 health on average when winning", () => {
    const results = Array.from({ length: 100 }, (_, i) => runDuel(i + 1));
    const wins = results.filter((r) => r.winner === "player");
    const winRate = wins.length / results.length;
    const meanHealth = wins.reduce((sum, r) => sum + r.playerHealth, 0) / Math.max(1, wins.length);
    // Every duel must end; the bot can win some.
    expect(results.every((r) => r.winner !== "none")).toBe(true);
    expect(winRate).toBeGreaterThanOrEqual(0.6);
    expect(winRate).toBeLessThanOrEqual(0.95);
    expect(meanHealth).toBeLessThanOrEqual(70);
  });
});

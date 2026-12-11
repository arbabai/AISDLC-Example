import { describe, it, expect } from "vitest";
import { createFrameMonitor, frameStats } from "../src/perf.js";

describe("frame-time readout used for the performance check", () => {
  it("AC-27 (tooling): computes the average fps and the 95th-percentile frame time", () => {
    const times = Array.from({ length: 100 }, (_, i) => (i < 95 ? 16 : 40));
    const s = frameStats(times);
    expect(s.count).toBe(100);
    expect(s.avgFps).toBeCloseTo(1000 / ((95 * 16 + 5 * 40) / 100), 5);
    expect(s.p95Ms).toBe(16);
    // One isolated slow frame does not move the 95th percentile (spec D-4).
    expect(frameStats([...Array(99).fill(16), 300]).p95Ms).toBe(16);
    expect(frameStats([])).toEqual({ count: 0, avgFps: 0, p95Ms: 0 });
  });

  it("keeps only the most recent frames", () => {
    const monitor = createFrameMonitor(3);
    for (const t of [100, 100, 10, 10, 10]) monitor.push(t);
    expect(monitor.stats().count).toBe(3);
    expect(monitor.stats().avgFps).toBeCloseTo(100, 5);
  });
});

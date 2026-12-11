// Frame-time statistics: the average frame rate and the 95th-percentile frame time
// (NFR-1, AC-27, spec D-4). Used by the optional `?perf` readout and by the automatic
// shadow fallback on slow machines.

export function frameStats(frameTimesMs) {
  const count = frameTimesMs.length;
  if (count === 0) return { count: 0, avgFps: 0, p95Ms: 0 };
  const total = frameTimesMs.reduce((a, b) => a + b, 0);
  const sorted = [...frameTimesMs].sort((a, b) => a - b);
  const p95Ms = sorted[Math.max(0, Math.ceil(0.95 * count) - 1)];
  return { count, avgFps: (1000 * count) / total, p95Ms };
}

/** A rolling window of the most recent `capacity` frame times. */
export function createFrameMonitor(capacity = 600) {
  const times = [];
  return {
    push(ms) {
      times.push(ms);
      if (times.length > capacity) times.shift();
    },
    stats: () => frameStats(times),
    clear: () => (times.length = 0),
  };
}

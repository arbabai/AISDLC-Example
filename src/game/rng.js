// Small seeded pseudo-random generator (mulberry32). All game randomness goes through it,
// so seeded simulations and tests are repeatable (NFR-9, AC-16, AC-17).

export function createRng(seed) {
  let state = seed >>> 0;
  const next = () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  return {
    /** Uniform in [0, 1). */
    next,
    /** Uniform in [min, max). */
    range: (min, max) => min + (max - min) * next(),
    /** Integer in [0, n). */
    int: (n) => Math.floor(next() * n),
  };
}

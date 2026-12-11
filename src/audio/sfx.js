// Sound effects synthesised with the Web Audio API: no audio files (FR-16, NFR-7).
// Browsers only allow audio after a user gesture, so the context is created on the first
// key press or click (unlock). If audio is unavailable or fails, every call becomes a
// silent no-op and the game carries on (AC-39).

const MASTER_VOLUME = 0.45;

/** Schedules a tone whose pitch glides from `from` to `to` Hz and fades out. */
function tone(ctx, out, { type = "sine", from, to = from, start = 0, duration, volume = 0.3 }) {
  const t0 = ctx.currentTime + start;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(from, t0);
  osc.frequency.exponentialRampToValueAtTime(Math.max(1, to), t0 + duration);
  gain.gain.setValueAtTime(volume, t0);
  gain.gain.exponentialRampToValueAtTime(0.0001, t0 + duration);
  osc.connect(gain);
  gain.connect(out);
  osc.start(t0);
  osc.stop(t0 + duration + 0.02);
}

/** Schedules a filtered noise burst (gunshots, clicks). */
function noise(ctx, out, buffer, { start = 0, duration, volume = 0.3, cutoff = 2000 }) {
  const t0 = ctx.currentTime + start;
  const src = ctx.createBufferSource();
  src.buffer = buffer;
  const filter = ctx.createBiquadFilter();
  filter.type = "lowpass";
  filter.frequency.setValueAtTime(cutoff, t0);
  const gain = ctx.createGain();
  gain.gain.setValueAtTime(volume, t0);
  gain.gain.exponentialRampToValueAtTime(0.0001, t0 + duration);
  src.connect(filter);
  filter.connect(gain);
  gain.connect(out);
  src.start(t0);
  src.stop(t0 + duration + 0.02);
}

const SOUNDS = {
  shot: (ctx, out, n) => {
    noise(ctx, out, n, { duration: 0.09, volume: 0.5, cutoff: 3500 });
    tone(ctx, out, { type: "square", from: 420, to: 70, duration: 0.08, volume: 0.12 });
  },
  botShot: (ctx, out, n) => {
    noise(ctx, out, n, { duration: 0.12, volume: 0.28, cutoff: 1400 });
    tone(ctx, out, { type: "sawtooth", from: 260, to: 60, duration: 0.11, volume: 0.07 });
  },
  hit: (ctx, out) => {
    tone(ctx, out, { from: 1250, to: 1700, duration: 0.07, volume: 0.22 });
  },
  hurt: (ctx, out, n) => {
    tone(ctx, out, { type: "sawtooth", from: 180, to: 55, duration: 0.2, volume: 0.22 });
    noise(ctx, out, n, { duration: 0.12, volume: 0.15, cutoff: 800 });
  },
  pickup: (ctx, out) => {
    tone(ctx, out, { type: "triangle", from: 660, duration: 0.1, volume: 0.25 });
    tone(ctx, out, { type: "triangle", from: 990, start: 0.08, duration: 0.16, volume: 0.25 });
  },
  reload: (ctx, out, n) => {
    noise(ctx, out, n, { duration: 0.04, volume: 0.3, cutoff: 5000 });
    tone(ctx, out, { type: "square", from: 300, to: 200, start: 0.05, duration: 0.05, volume: 0.06 });
  },
  reloaded: (ctx, out, n) => {
    noise(ctx, out, n, { duration: 0.05, volume: 0.35, cutoff: 6000 });
    tone(ctx, out, { type: "square", from: 520, to: 640, start: 0.03, duration: 0.05, volume: 0.07 });
  },
  win: (ctx, out) => {
    [523, 659, 784, 1047].forEach((f, i) =>
      tone(ctx, out, { type: "triangle", from: f, start: i * 0.11, duration: 0.22, volume: 0.25 }),
    );
  },
  lose: (ctx, out) => {
    [392, 330, 262, 196].forEach((f, i) =>
      tone(ctx, out, { type: "sawtooth", from: f, to: f * 0.97, start: i * 0.14, duration: 0.26, volume: 0.12 }),
    );
  },
};

export const SOUND_NAMES = Object.keys(SOUNDS);

export function createSfx({ AudioContextImpl = globalThis.AudioContext ?? globalThis.webkitAudioContext } = {}) {
  let ctx = null;
  let master = null;
  let noiseBuffer = null;
  let failed = false;
  let muted = false;

  function ensureContext() {
    if (ctx || failed) return ctx;
    if (!AudioContextImpl) {
      failed = true;
      return null;
    }
    try {
      ctx = new AudioContextImpl();
      master = ctx.createGain();
      master.gain.value = muted ? 0 : MASTER_VOLUME;
      master.connect(ctx.destination);
      const length = Math.floor(ctx.sampleRate * 0.25);
      noiseBuffer = ctx.createBuffer(1, length, ctx.sampleRate);
      const data = noiseBuffer.getChannelData(0);
      for (let i = 0; i < length; i++) data[i] = Math.random() * 2 - 1;
    } catch (error) {
      console.warn("Sound is unavailable; continuing without it.", error);
      failed = true;
      ctx = null;
    }
    return ctx;
  }

  return {
    /** Call from a key press or click so the browser allows audio. */
    unlock() {
      const c = ensureContext();
      if (c && typeof c.resume === "function") c.resume().catch(() => {});
    },

    /** Plays a named sound. Returns false when muted, unavailable or unknown. */
    play(name) {
      const sound = SOUNDS[name];
      if (muted || !sound) return false;
      const c = ensureContext();
      if (!c) return false;
      try {
        sound(c, master, noiseBuffer);
        return true;
      } catch (error) {
        console.warn(`Sound "${name}" failed.`, error);
        return false;
      }
    },

    /** Toggles mute (M). Returns the new muted state. */
    toggleMute() {
      muted = !muted;
      if (master) master.gain.value = muted ? 0 : MASTER_VOLUME;
      return muted;
    },

    get muted() {
      return muted;
    },
  };
}

/** Maps simulation events to sounds. */
export function soundForEvent(e) {
  switch (e.type) {
    case "shot":
      return e.by === "player" ? "shot" : "botShot";
    case "hit":
      return "hit";
    case "hurt":
      return "hurt";
    case "pickup":
      return e.by === "player" ? "pickup" : null;
    case "reload":
      return "reload";
    case "reloaded":
      return "reloaded";
    case "win":
      return "win";
    case "lose":
      return "lose";
    default:
      return null;
  }
}

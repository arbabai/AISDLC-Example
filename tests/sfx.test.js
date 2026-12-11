import { describe, it, expect } from "vitest";
import { SOUND_NAMES, createSfx, soundForEvent } from "../src/audio/sfx.js";

/** A minimal stand-in for the Web Audio API that records what was created. */
function fakeAudioContext() {
  const log = { oscillators: 0, sources: 0, contexts: 0, resumed: 0 };
  const param = () => ({
    value: 0,
    setValueAtTime() {},
    linearRampToValueAtTime() {},
    exponentialRampToValueAtTime() {},
  });
  const node = () => ({ connect() {}, disconnect() {} });
  class FakeContext {
    constructor() {
      log.contexts++;
      this.currentTime = 0;
      this.sampleRate = 44100;
      this.destination = node();
    }
    resume() {
      log.resumed++;
      return Promise.resolve();
    }
    createGain() {
      return { ...node(), gain: param() };
    }
    createOscillator() {
      log.oscillators++;
      return { ...node(), type: "sine", frequency: param(), start() {}, stop() {} };
    }
    createBiquadFilter() {
      return { ...node(), type: "lowpass", frequency: param(), Q: param() };
    }
    createBuffer(channels, length) {
      const data = new Float32Array(length);
      return { getChannelData: () => data };
    }
    createBufferSource() {
      log.sources++;
      return { ...node(), buffer: null, start() {}, stop() {} };
    }
  }
  return { FakeContext, log };
}

describe("sound effects", () => {
  it("AC-23: every game sound plays; M mutes all sound and unmutes again", () => {
    const { FakeContext, log } = fakeAudioContext();
    const sfx = createSfx({ AudioContextImpl: FakeContext });
    sfx.unlock();
    expect(log.contexts).toBe(1);
    for (const name of ["shot", "hit", "hurt", "pickup", "reload", "win", "lose"]) {
      expect(SOUND_NAMES).toContain(name);
      expect(sfx.play(name)).toBe(true);
    }
    const made = log.oscillators + log.sources;
    expect(made).toBeGreaterThan(0);

    expect(sfx.muted).toBe(false);
    expect(sfx.toggleMute()).toBe(true);
    expect(sfx.muted).toBe(true);
    expect(sfx.play("shot")).toBe(false);
    expect(log.oscillators + log.sources).toBe(made); // nothing new while muted
    expect(sfx.toggleMute()).toBe(false);
    expect(sfx.play("shot")).toBe(true);
  });

  it("AC-39: with no Web Audio support, or when it fails to start, the game runs silently without throwing", () => {
    const none = createSfx({ AudioContextImpl: undefined });
    expect(() => none.unlock()).not.toThrow();
    expect(none.play("shot")).toBe(false);
    expect(() => none.toggleMute()).not.toThrow();

    class Broken {
      constructor() {
        throw new Error("audio blocked");
      }
    }
    const broken = createSfx({ AudioContextImpl: Broken });
    expect(() => broken.unlock()).not.toThrow();
    expect(broken.play("hurt")).toBe(false);

    const { FakeContext } = fakeAudioContext();
    class FailsMidway extends FakeContext {
      createOscillator() {
        throw new Error("device lost");
      }
    }
    const flaky = createSfx({ AudioContextImpl: FailsMidway });
    expect(() => flaky.play("win")).not.toThrow();
    expect(flaky.play("unknown-sound")).toBe(false);
  });
});

describe("game events to sounds", () => {
  it("AC-23: each game event that must make a sound maps to a real sound", () => {
    const cases = [
      [{ type: "shot", by: "player" }, "shot"],
      [{ type: "shot", by: "bot" }, "botShot"],
      [{ type: "hit", target: "bot" }, "hit"],
      [{ type: "hurt", bearing: 0, flash: true }, "hurt"],
      [{ type: "pickup", by: "player" }, "pickup"],
      [{ type: "reload", by: "player" }, "reload"],
      [{ type: "reloaded", by: "player" }, "reloaded"],
      [{ type: "win" }, "win"],
      [{ type: "lose" }, "lose"],
    ];
    for (const [event, sound] of cases) {
      expect(soundForEvent(event)).toBe(sound);
      expect(SOUND_NAMES).toContain(sound);
    }
    expect(soundForEvent({ type: "respawn" })).toBeNull();
  });
});

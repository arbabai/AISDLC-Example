import { describe, it, expect, vi } from "vitest";
import { createMatch, handleAction, step } from "../src/game/match.js";
import { createInput, consumeLatches, onKeyDown, onKeyUp, readControls, releaseAll, takeActions } from "../src/input.js";

function key(code, extra = {}) {
  return { code, repeat: false, preventDefault: vi.fn(), ...extra };
}

describe("keyboard input", () => {
  it("AC-24: arrow keys and Space (and the other game keys) prevent the browser's default action", () => {
    const input = createInput();
    for (const code of ["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", "Space", "Enter", "Escape", "KeyP", "KeyM", "KeyR"]) {
      const down = key(code);
      const up = key(code);
      onKeyDown(input, down);
      onKeyUp(input, up);
      expect(down.preventDefault).toHaveBeenCalled();
      expect(up.preventDefault).toHaveBeenCalled();
    }
    const other = key("KeyA");
    onKeyDown(input, other);
    expect(other.preventDefault).not.toHaveBeenCalled();
  });

  it("maps arrows to move/turn, Space to fire, R to reload, and Enter/Esc/P/M to actions", () => {
    const input = createInput();
    onKeyDown(input, key("ArrowUp"));
    onKeyDown(input, key("ArrowLeft"));
    expect(readControls(input)).toMatchObject({ forward: 1, turn: 1, fire: false, reload: false });
    onKeyDown(input, key("ArrowDown"));
    onKeyDown(input, key("ArrowRight"));
    expect(readControls(input)).toMatchObject({ forward: 0, turn: 0 });
    onKeyUp(input, key("ArrowUp"));
    onKeyUp(input, key("ArrowLeft"));
    expect(readControls(input)).toMatchObject({ forward: -1, turn: -1 });

    // A quick tap of Space between two steps still fires once (latched).
    onKeyDown(input, key("Space"));
    onKeyUp(input, key("Space"));
    expect(readControls(input).fire).toBe(true);
    consumeLatches(input);
    expect(readControls(input).fire).toBe(false);

    onKeyDown(input, key("KeyR"));
    expect(readControls(input).reload).toBe(true);
    consumeLatches(input);
    expect(readControls(input).reload).toBe(false);

    onKeyDown(input, key("Enter"));
    onKeyDown(input, key("Escape"));
    onKeyDown(input, key("KeyP"));
    onKeyDown(input, key("KeyM"));
    onKeyDown(input, key("KeyM", { repeat: true })); // auto-repeat does not toggle again
    expect(takeActions(input)).toEqual(["confirm", "pause", "pause", "mute"]);
    expect(takeActions(input)).toEqual([]);
  });

  it("AC-37: keys held when the game pauses are not stuck after resuming", () => {
    // Case 1: focus is lost while Up is held, so the browser never sends keyup.
    const input = createInput();
    onKeyDown(input, key("ArrowUp"));
    onKeyDown(input, key("Space"));
    releaseAll(input); // what the page does on blur / visibilitychange, together with pause()
    expect(readControls(input)).toMatchObject({ forward: 0, turn: 0, fire: false });

    // Case 2: the key is released while the pause screen is showing.
    const m = createMatch({ seed: 1 });
    handleAction(m, "confirm");
    const input2 = createInput();
    onKeyDown(input2, key("ArrowLeft"));
    onKeyDown(input2, key("Escape"));
    for (const a of takeActions(input2)) handleAction(m, a);
    expect(m.phase).toBe("paused");
    onKeyUp(input2, key("ArrowLeft")); // released during the pause
    onKeyDown(input2, key("Escape"));
    for (const a of takeActions(input2)) handleAction(m, a);
    expect(m.phase).toBe("playing");
    const yaw = m.player.yaw;
    step(m, readControls(input2), 1 / 60);
    expect(readControls(input2).turn).toBe(0);
    expect(m.player.yaw).toBe(yaw);
  });
});

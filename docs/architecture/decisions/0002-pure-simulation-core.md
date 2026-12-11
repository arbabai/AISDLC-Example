# ADR-0002: Pure, fixed-timestep simulation core, separate from rendering

- **Status:** Accepted (G3, 2026-12-11) <!-- Proposed | Accepted | Superseded by ADR-XXXX -->
- **Date:** 2026-12-11
- **Change:** `changes/0001-arena-fps/`
- **Deciders:** Muhammad Arbab, product owner and tech lead (Claude Code proposed)

## Context

The spec needs game rules to be testable without a browser or GPU (NFR-9, AC-33). It needs bot randomness to be seedable (AC-16, AC-17), movement that doesn't depend on the frame rate (AC-4, AC-5), and no tunnelling through walls on long frames (AC-36). It also needs a frozen simulation while paused (AC-20).

## Options considered

| Option | Pros | Cons |
|---|---|---|
| A. **Game state and rules in plain modules with no DOM or Three.js imports, advanced by `step(state, input, dt)` in a fixed 1/60 s timestep. Rendering, HUD and audio only read the state and react to events the step emits** | Fully headless tests. Deterministic with a seeded RNG. A fixed step prevents tunnelling and makes balance tests repeatable. Pause = don't step | Slight duplication: the render layer mirrors the positions in the state |
| B. Logic inside Three.js objects (`mesh.position` as the truth), variable timestep | Less code at first | Tests need Three.js and a fake scene. Frame-rate-dependent behaviour. Hard to seed and replay |
| C. A physics engine (for example cannon-es or Rapier) | Realistic collisions | Extra dependency and size, more complexity than circle-versus-box collision on flat ground needs (D-5) |

## Decision

**Option A.** The world is flat (no vertical movement, spec §6). Walls and obstacles are axis-aligned boxes on the floor plan. Player and bot are circles (2D collision on the X/Z plane, rendered in 3D). Shots are 2D rays against the boxes and the circles. The main loop accumulates real time, clamps it to at most 0.25 s, and runs fixed 1/60 s steps. The step returns a list of events (shot, hit, hurt, pickup, reload, win, lose), which the renderer, HUD and audio consume. The only randomness comes from a small seeded PRNG passed in through the state.

## Consequences

- Easier: every AC that concerns rules (movement, collision, weapon, damage, bot, pickups, match state, balance) can be tested in Node with Vitest, and the balance criteria can be simulated over seeds in milliseconds.
- Harder: the renderer must stay a thin view. Visual effects (tracers, flashes) are driven by events, not by game logic.
- Constraint for later changes: vertical movement or non-box geometry would need this ADR revisited.

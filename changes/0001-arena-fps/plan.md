# Implementation plan — 0001 Browser arena FPS against one computer opponent

> **Stage:** Build (planning) · **Gate:** G3 Plan approved
> **Status:** Approved <!-- Draft | Approved | Superseded -->
> **Spec:** [spec.md](spec.md) (version 1.2) · **Tier:** 2 · **Plan version:** 1.2 (v1.1: traceability updated after the build and verification; v1.2: AC-43 and the shared flash gate, spec v1.2; see `record.md` Deviations D-B7, D-B8, D-B10)
> **Author:** Claude Code (plan mode) · **Approver:** Muhammad Arbab (tech lead / architect role for this workshop)
> **Updated:** 2026-12-11

## 1. Approach

The game is a small static web app. A **pure simulation core** (ADR-0002) holds all game rules as plain JavaScript modules with no DOM or Three.js imports. It covers the arena layout, movement and collision, weapon and ammo, damage, bot AI, pickups and the match state machine. A fixed 1/60 s timestep advances it, and it returns events. A thin **presentation layer** reads that state each animation frame:

- a Three.js renderer for the 3D first-person view and effects
- a DOM HUD and overlays for the start, pause and result screens
- a WebAudio sound module that synthesises effects

A small **input controller** turns keyboard and focus events into game input. Collision is 2D on the floor plan (circles against axis-aligned boxes), because the game has no vertical movement. That keeps collision simple and fully testable.

Visual direction for NFR-8, kept geometric and cheap:
- **Arena:** a dark-blue arena with a grid-lined floor and neon-accented walls and cover blocks.
- **Lighting:** a hemisphere light plus one directional light with soft shadows. Shadows are turned off automatically if the p95 frame time goes over budget.
- **Bot:** a distinct glowing orange bot (a capsule body with a "visor" that faces its aim direction).
- **Shooting:** a weapon model at the bottom-right of the screen with recoil, short-lived tracer lines and a muzzle-flash light.

The stack is plain JS, Three.js, Vite and Vitest (ADR-0001). Participants run **`npm ci`** (a reproducible install from the lockfile) then **`npm start`** (G3 refinement).

## 2. Technology and architecture decisions

| Decision | Options considered | Choice and reason | ADR |
|---|---|---|---|
| Language | Plain JS (ESM), TypeScript | Plain JS: no compile step and easier for workshop readers (D-5) | `docs/architecture/decisions/0001-browser-stack-threejs-vite-vitest.md` |
| 3D rendering | Three.js, raw WebGL2, Babylon.js, Three.js via CDN | Three.js from npm: quick to make good-looking scenes and small once tree-shaken. A CDN breaks NFR-7 | ADR-0001 |
| Dev server and build | Vite, plain static files, webpack | Vite: one `npm start` command and a small production build | ADR-0001 |
| Test runner | Vitest, Node's built-in `node:test`, Jest | Vitest: runs the same ESM modules with no configuration and works well with Vite. (`node:test` was the zero-dependency alternative, but its reporting and matchers are weaker) | ADR-0001 |
| Lint/format | ESLint + Prettier, none | None in this change, to keep dependencies minimal (D-5). The review checks readability. Can be revisited later | ADR-0001 |
| Architecture | Pure simulation core plus a thin view, logic inside Three.js objects, physics engine | Pure core with a fixed timestep and seeded RNG: headless tests, determinism, no tunnelling | `docs/architecture/decisions/0002-pure-simulation-core.md` |
| End-to-end testing | Playwright, manual browser checks | Manual checks recorded at Verify, using the documented check script (§5) and browser automation where available. Playwright would add a large dependency and browser downloads (NFR-6, D-5) | n/a |
| Node version | 20, 22, 24 | Node ≥ 22.12 (Vitest 5 requirement). CI already uses 22 | ADR-0001 |

## 3. Files and components affected

| Path | Change | Purpose |
|---|---|---|
| `package.json`, `package-lock.json` | add | Scripts `start`, `build`, `preview`, `test`, `check:bundle`. Dependencies: `three`. devDependencies: `vite`, `vitest`. `engines.node >=22.12` |
| `vite.config.js` | add | Root `src/`, output `dist/`, relative base (`./`) so the build works from any path, no source maps in the measured output |
| `src/index.html` | add | Page shell: canvas container, HUD and overlay markup, live region |
| `src/styles.css` | add | Full-window layout, HUD panels with contrast ≥ 4.5:1, vignette, overlays |
| `src/main.js` | add | Bootstraps the game: WebGL check, loop with fixed-step accumulator, wiring |
| `src/game/constants.js` | add | All tuning constants (D-1) in one place |
| `src/game/rng.js` | add | Seeded PRNG (mulberry32) |
| `src/game/arena.js` | add | Arena size, wall and cover boxes, spawn points, pickup spots, patrol waypoints |
| `src/game/geometry.js` | add | Vector helpers, circle-versus-box resolution, ray-versus-box and ray-versus-circle, line of sight |
| `src/game/player.js` | add | Movement and turning from input, collision with sub-stepping |
| `src/game/weapon.js` | add | Fire rate, magazine, auto/manual reload, hitscan resolution |
| `src/game/bot.js` | add | Bot state machine: patrol → chase/strafe → search → patrol, plus the reaction delay, aim spread, stuck detection and the low-health pickup seeking |
| `src/game/pickups.js` | add | Health pickups: collect, cap, respawn timer, player-first order |
| `src/game/match.js` | add | `createMatch(seed)`, `step(match, input, dt)` → events. Covers the start, playing, paused, won and lost states, simultaneous-death rule, and hurt-vignette rate limit |
| `src/game/duel.js` | add | Headless duel scenario used by the balance tests (AC-16, AC-17) |
| `src/input.js` | add | Key mapping, preventDefault for game keys, edge-triggered actions, clearing held keys on blur and pause |
| `src/render/scene.js` | add | Three.js renderer, camera, lights, arena meshes, bot mesh, pickups, resize handling |
| `src/render/effects.js` | add | Tracers, muzzle flash, hit sparks, weapon recoil (event-driven) |
| `src/ui/hud.js` | add | HUD values, overlays, hit marker, damage-direction indicator, vignette, live region, `?perf` frame-time readout |
| `src/audio/sfx.js` | add | WebAudio synthesised sounds, mute toggle, safe no-op when audio is unavailable |
| `src/ui/flash-limit.js`, `src/perf.js`, `vitest.config.js`, `src/README.md`, `tests/README.md` | add (v1.1) | Added during build and verification: flash rate limit (NFR-5), frame statistics, Vitest config, folder READMEs (record D-B1, D-B2, D-B8) |
| `tests/*.test.js` | add | Unit and scenario tests named by AC ID (§5) |
| `tests/static.test.js` | add | AC-34: no `eval`, `new Function` or remote `import`, and the direct dependencies match the plan |
| `tests/bundle-check.mjs` | add | AC-29: measures `dist/` (excluding `*.map`) and scans for runtime loads of external URLs |
| `scripts/quality-checks.json` | modify | Register the checks (§5) |
| `.github/workflows/ci.yml` | modify | Add an `npm ci` step before "Run checks" (harness/CI change; approved as part of G3) |
| `README.md` | modify | How to run: prerequisites, `npm ci`, `npm start`, controls (final links are added at Close) |
| `CLAUDE.md` | modify | "Project commands": `npm ci`, start, test, build (a harness change; approved as part of G3) |
| `changes/0001-arena-fps/manual-checks.md` | add | Step-by-step manual check script for AC-1, 23, 26, 27, 28, 30, 31, 38 |

## 4. Work breakdown

Each step ends with `node scripts/run-checks.mjs` passing and a commit `feat(0001): …` (or `test(0001)`, `chore(0001)`, `docs(0001)`).

| Step | Description | Acceptance criteria covered | Done when |
|---|---|---|---|
| 1 | **Scaffold.** Add `package.json`, `vite.config.js`, a placeholder page, Vitest, a first smoke test, `scripts/quality-checks.json` entries and the `npm ci` step in CI | AC-33 (runner) | `npm test` and `npm run build` pass, and `run-checks` passes |
| 2 | **Arena, geometry, movement and collision** | AC-4, AC-5, AC-6, AC-32 (logic), AC-36 | Tests pass |
| 3 | **Weapon and damage**: hitscan, fire rate, magazine, auto/manual reload, health clamp | AC-7 (logic), AC-8, AC-9, AC-10, AC-11, AC-12 | Tests pass |
| 4 | **Match state machine and input controller**: start, pause and resume, focus loss, results, restart, simultaneous death, stuck keys, preventDefault | AC-2, AC-3 (logic), AC-18, AC-19, AC-20, AC-24, AC-35, AC-37 | Tests pass |
| 5 | **Bot AI** with seeded RNG: view cone, line of sight, reaction delay, fire interval, aim spread, search, stuck recovery | AC-13, AC-14, AC-15, AC-16, AC-40 | Tests pass |
| 6 | **Pickups**, including bot pickup seeking and the player-first rule | AC-21, AC-22, AC-41 | Tests pass |
| 7 | **Balance tuning** of the constants against the duel harness | AC-16, AC-17 | Both balance tests pass with the committed constants |
| 8 | **3D presentation**: scene, lighting, materials, bot, pickups, camera, effects, resize, WebGL-unavailable message, main loop | AC-7 (visual), AC-26, AC-32 (visual), AC-38 | The game is playable in the browser, and `run-checks` passes |
| 9 | **HUD, overlays and audio**: health bars with numbers, ammo and reload, crosshair, hint, mute state, hit marker, direction indicator, rate-limited vignette, live region, start, pause and result screens, synthesised sounds | AC-3, AC-23, AC-25, AC-30, AC-39 | Tests pass for the logic parts, and a browser smoke check is done |
| 10 | **Lightweight and safety checks** plus the `?perf` frame-time readout (average fps, p95 frame time) | AC-27 (tooling), AC-29, AC-33, AC-34 | `check:bundle` and the static test pass, and the bundle is under 1 MB |
| 11 | **Run docs**: README run section and controls, `CLAUDE.md` project commands, `manual-checks.md` | AC-1 (docs), NFR-6 | Docs are complete, and `run-checks` passes |

Starting values for the tuning constants (D-1). Step 7 tunes them until AC-16 and AC-17 pass, and records the final values in `record.md`:

| Constant | Start value | | Constant | Start value |
|---|---|---|---|---|
| Arena size | 40 × 40 m, ≥ 6 cover blocks | | Bot move speed | 4.0 m/s |
| Player move / turn speed | 6 m/s / 2.4 rad/s | | Bot view cone / reaction delay | 120° / 0.6 s |
| Player fire interval / damage | 0.2 s / 10 | | Bot fire interval / damage | 0.3 s / 15 |
| Magazine / reload time | 8 / 1.5 s | | Bot aim spread (target hit rate ≈ 45% at 12 m) | tuned |
| Pickup heal / respawn | +35 / 15 s | | Bot search duration / stuck timeout | 4 s / 1.5 s |
| Hurt vignette minimum interval | 0.34 s (≤ 3 per s) | | Bot low-health pickup threshold | 40 |

## 5. Test strategy

**Test levels**

| Level | What it covers | Tooling | Location |
|---|---|---|---|
| Unit | Geometry, movement and collision, weapon, damage, bot decisions, pickups, match state, input mapping, audio safety | Vitest (Node, no DOM or GPU) | `tests/` |
| Scenario / simulation | Seeded bot accuracy and 100-duel balance runs through the real `step()` | Vitest + `src/game/duel.js` | `tests/balance.test.js` |
| Static / build | Source safety scan, dependency list, bundle size and external-URL scan | Vitest + `tests/bundle-check.mjs` after `vite build` | `tests/` |
| Manual / exploratory | Visuals, sound, resize, performance, cross-browser, accessibility contrast, first-time playtest, no-WebGL message | Browser (Chrome, Edge, Firefox), DevTools, the `?perf` readout, and browser automation where available | `changes/0001-arena-fps/manual-checks.md` → results in `verification.md` |

**Acceptance criteria → tests (traceability)**

| AC | Test(s) that prove it | Type |
|---|---|---|
| AC-1 | Manual check M-1 (fresh clone, two commands, network log) | Manual |
| AC-2 | `match.test.js` "AC-2: nothing moves or fires before start" | Automated |
| AC-3 | `match.test.js` "AC-3: start begins match with full health and ammo" + M-2 HUD visual | Automated + Manual |
| AC-4 | `movement.test.js` "AC-4: forward/back distance is frame-rate independent" | Automated |
| AC-5 | `movement.test.js` "AC-5: turning is frame-rate independent and does not move" | Automated |
| AC-6 | `movement.test.js` "AC-6: cannot pass through walls or obstacles" + `match.test.js` "AC-6: being pushed by the bot never leaves the player inside cover" | Automated |
| AC-7 | `weapon.test.js` "AC-7: one press fires one shot…" + `match.test.js` "AC-7: through the real game step…" + M-3 visual | Automated + Manual |
| AC-8 | `weapon.test.js` "AC-8: obstacle blocks the shot" | Automated |
| AC-9 | `weapon.test.js` "AC-9: held fire respects the fire rate" | Automated |
| AC-10 | `weapon.test.js` "AC-10: last round triggers auto reload" | Automated |
| AC-11 | `weapon.test.js` "AC-11: manual reload, no-op when full or reloading" | Automated |
| AC-12 | `weapon.test.js` "AC-12: health clamps at zero" | Automated |
| AC-13 | `bot.test.js` "AC-13: no detection or fire through cover" | Automated |
| AC-14 | `bot.test.js` "AC-14: reaction delay, fire interval, view cone" | Automated |
| AC-15 | `bot.test.js` "AC-15: searches last known position then patrols" | Automated |
| AC-16 | `balance.test.js` "AC-16: bot hit rate 25–65% at 12 m, deterministic" | Automated |
| AC-17 | `balance.test.js` "AC-17: player wins 60–95% and mean remaining health ≤ 70" | Automated |
| AC-18 | `match.test.js` "AC-18: win/lose ends match, input ignored" | Automated |
| AC-19 | `match.test.js` "AC-19: restart resets everything" | Automated |
| AC-20 | `match.test.js` "AC-20: pause freezes the simulation; Esc/P or Enter resumes; focus loss pauses" (blur/visibility wiring in `main.js`: browser check M-8) | Automated + Manual |
| AC-21 | `pickups.test.js` "AC-21: heal, cap, respawn, bot can collect" | Automated |
| AC-22 | `pickups.test.js` "AC-22: full health stays 100" | Automated |
| AC-23 | `sfx.test.js` "AC-23: mute toggles" + M-4 sounds audible | Automated + Manual |
| AC-24 | `input.test.js` "AC-24: game keys prevent default" | Automated |
| AC-25 | `bot.test.js` "AC-25: hurt events carry the direction to the bot, and the vignette flashes at most 3 times per second" + `flash-limit.test.js` (all flashing effects, NFR-5) + M-5 visual | Automated + Manual |
| AC-26 | M-6 resize at three sizes | Manual |
| AC-27 | M-7 `?perf` readout, 60 s after warm-up | Manual |
| AC-28 | M-8 AC-31 script in Chrome, Edge and Firefox | Manual |
| AC-29 | `tests/bundle-check.mjs` (quality check) | Automated |
| AC-30 | M-9 contrast check + inspection of `styles.css` and the live region | Inspection + Manual |
| AC-31 | M-10 product owner playtest at G4 | Manual |
| AC-32 | `arena.test.js` "AC-32: enclosed, ≥ 4 cover blocks, spawns without line of sight, eye height" + M-2 | Automated + Manual |
| AC-33 | The whole `npm test` run in Node with no DOM or GPU (Vitest `environment: node`) | Automated |
| AC-34 | `static.test.js` "AC-34: no eval, new Function or remote import; dependencies as planned" | Automated |
| AC-35 | `bot.test.js` "AC-35: when both sides take lethal damage in the same step, the player loses" | Automated |
| AC-36 | `movement.test.js` "AC-36: long frame does not tunnel" | Automated |
| AC-37 | `input.test.js` "AC-37: keys released while paused are not stuck" | Automated |
| AC-38 | M-11 WebGL disabled; message shown | Manual |
| AC-39 | `sfx.test.js` "AC-39: no audio context, no throw" | Automated |
| AC-40 | `bot.test.js` "AC-40: stuck bot picks new target" | Automated |
| AC-41 | `pickups.test.js` "AC-41: player wins a simultaneous pickup" | Automated |
| AC-42 | `bot.test.js` "AC-42: a bot shot from behind turns and searches, and holds fire until it detects the player and reacts" (added with spec v1.1) | Automated |
| AC-43 | `flash-limit.test.js` "AC-43: …" (four tests, real `step()` events through the shared flash gate, including a restart) + M-3 visual | Automated + Manual |

**Quality checks to register** in `scripts/quality-checks.json` (they run in the Stop hook and in CI):

```json
[
  { "name": "unit tests", "command": "npm test" },
  { "name": "production build", "command": "npm run build" },
  { "name": "bundle size and external URL check", "command": "npm run check:bundle" }
]
```

## 6. Success criteria (definition of done for this change)

- [ ] All acceptance criteria have passing evidence in `verification.md`
- [ ] `node scripts/run-checks.mjs` passes
- [ ] Independent review completed; all Must-fix findings resolved
- [ ] Global context updated (see `sdlc-close`)
- [ ] A participant can go from a fresh clone to playing with `npm ci` and `npm start`
- [ ] The balance and seeded simulations drive the real `step()` game logic, with no separate re-implementation (G3 refinement)
- [ ] `verification.md` clearly separates automated test results, browser verification, manual checks and outstanding verification (G3 refinement)
- [ ] The product owner's playtest (AC-31) confirms the game is enjoyable, engaging, and challenging but beatable

## 7. Risks and mitigations

| Risk | Likelihood | Impact | Mitigation |
|---|---|---|---|
| The bot feels unfair or too easy despite passing AC-16 and AC-17 | Med | High | Tuning constants in one file. The product owner playtests at G4. Reaction delay and cover-based line of sight favour a careful player |
| Shadows or effects miss the p95 budget on integrated GPUs | Med | Med | Modest shadow map size, capped pixel ratio (≤ 2), shadows turned off automatically if p95 > 25 ms, pooled tracer objects |
| Three.js bundle near 1 MB | Low | Med | Import only the classes used (tree-shaking). `check:bundle` fails early in step 1 and step 10 |
| Keyboard-only aiming feels hard | Med | Med | A generous bot hit radius, a slight vertical tolerance (shots are 2D), a turn speed tuned at playtest |
| Browser autoplay policy blocks audio | High | Low | Audio is created on the first Start key or click. A failure falls back to silence (AC-39) |
| Node version too old on participant machines | Med | Med | `engines` field and README prerequisite (Node 22.12+). Clear error from npm |
| Fixed-step spiral on slow machines | Low | Med | Accumulator clamped to 0.25 s per frame. Focus loss pauses |

## 8. Rollback

This is the first product. Nothing is in production and nothing is deployed. Rollback means reverting the `feat(0001)` commits on `workshop-delivery`, or checking out the `checkpoint-plan` tag. `main` and `workshop-start` are never touched.

## 9. Not being built

- No Playwright or other browser-automation test suite. The manual checks are scripted instead.
- No linter or formatter configuration.
- No deployment, hosting configuration or service worker.
- No settings menu, saved settings, difficulty levels, extra weapons or levels, mouse look or touch controls (spec §6, D-5).
- No physics engine, model loaders or asset pipeline. All geometry is built in code.

---

## Gate G3 — Plan approved

- [x] Every Must requirement and acceptance criterion is mapped to a step and a test
- [x] Technology choices are justified (and recorded as ADRs where significant)
- [x] Quality checks are defined

**Decision:** Approved
**By:** Muhammad Arbab, tech lead / product owner · **Date:** 2026-12-11
**Notes:** ADR-0001, ADR-0002, the stack, approach, test strategy, work breakdown and harness changes (quality-checks.json, the CI `npm ci` step, CLAUDE.md project commands) are approved. Refinements: `npm ci` is the recommended install command. Seeded and balance simulations must exercise the real game logic. Give attention to visual quality, smoothness and responsive controls for a live conference demo. `verification.md` separates automated, browser, manual and outstanding verification. No scope expansion and no unnecessary dependencies.

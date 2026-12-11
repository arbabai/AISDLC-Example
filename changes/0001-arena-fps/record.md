# Delivery record — 0001 Browser arena FPS against one computer opponent

> The running log for this change: decisions, deviations, progress and handover notes.
> Append entries; do not rewrite history. Newest entries go at the bottom of each section.

## Status

| Field | Value |
|---|---|
| Current stage | Verify |
| Next action | Product owner: playtest and manual checks, then gameplay feedback and the G4 decision |
| Waiting on | Product owner (G4) |
| Branch | workshop-delivery |
| Last updated | 2026-12-11 |

## Gate history

| Gate | Decision | By | Date | Commit |
|---|---|---|---|---|
| G1 Intent accepted | Accepted, Tier 2 | Muhammad Arbab (product owner) | 2026-12-11 | `docs(0001): accept intent` |
| G2 Spec approved | Approved v1.0 (with performance-measure refinement) | Muhammad Arbab (product owner) | 2026-12-11 | `docs(0001): approve specification` |
| G3 Plan approved | Approved (with refinements) | Muhammad Arbab (tech lead / product owner) | 2026-12-11 | `docs(0001): approve implementation plan` |
| G4 Verification accepted | | | | |
| G5 Release approved | | | | |

## Decisions log

| Date | Decision | Reason | Decided by |
|---|---|---|---|
| 2026-12-11 | Classified as Tier 2 | First product, first release, new stack (governance escalators) | Claude (proposed; human confirms at G1) |
| 2026-12-11 | Tier 2 confirmed; intent accepted with R-1 to R-12 | G1 | Muhammad Arbab (product owner) |
| 2026-12-11 | Tag `checkpoint-intent` approved | Workshop checkpoint | Muhammad Arbab |
| 2026-12-11 | Spec interview: start screen, pause (Esc/P), health pickups, ammo and reload in scope (extends intent §5) | Answer to spec Q-1 | Muhammad Arbab (product owner) |
| 2026-12-11 | Spec interview: bot patrols, then chases and strafes on line of sight, shoots with imperfect aim, reaction delay and fire-rate limit | Answer to spec Q-2 | Muhammad Arbab (product owner) |
| 2026-12-11 | Spec interview: instant-hit shots with tracer, muzzle flash, hit marker, hurt effect and direction indicator | Answer to spec Q-3 | Muhammad Arbab (product owner) |
| 2026-12-11 | Spec v0.2 reviewed by independent-reviewer (2 Must, 14 Should, 6 Nit); all resolved in v0.3 | Tier 2 spec review | Claude (resolutions pending G2) |
| 2026-12-11 | Spec approved as v1.0. Q-4, Q-5 and D-1 to D-3 approved. NFR-1 and AC-27 changed to a p95 frame-time measure (D-4). No further scope expansion (D-5) | G2 | Muhammad Arbab (product owner) |
| 2026-12-11 | Tag `checkpoint-spec` approved | Workshop checkpoint | Muhammad Arbab |
| 2026-12-11 | Plan approved. ADR-0001 and ADR-0002 Accepted. Harness changes approved (quality-checks.json, CI npm ci, CLAUDE.md commands). Refinements: npm ci as the install command; balance simulations use the real game logic; focus on visuals, smoothness and controls for a live demo; verification.md separates evidence types; no scope or dependency growth | G3 | Muhammad Arbab |
| 2026-12-11 | Tag `checkpoint-plan` approved | Workshop checkpoint | Muhammad Arbab |
| 2026-12-11 | Balance tuning (step 7, within D-1): bot aimSpread 0.083 → 0.09. Other plan start values kept. Final: player move 6 m/s, turn 2.4 rad/s, fire 0.2 s, damage 10, magazine 8, reload 1.5 s; bot move 4 m/s, strafe 3 m/s, view cone 120°, reaction 0.6 s, fire 0.3 s, damage 15, aim spread ±0.09 rad, hit radius 0.8 m, search 4 s, stuck 1.5 s, low health 40; pickup +35, respawn 15 s | Sweep of 6 configs: centred AC-16 (hit 0.51 at 12 m) while AC-17 holds (win 0.90, mean health on win 39.2). Slightly kinder to a human keyboard aimer | Claude (within approved D-1 tuning; product owner playtest decides at G4) |
| 2026-12-11 | Tag `checkpoint-build` approved and created on 32bc3c3 | Workshop checkpoint | Muhammad Arbab |
| 2026-12-11 | Build deviations D-B4 (bot alerted when shot) and D-B5 (pickup not used at full health) accepted. Spec bumped to v1.1: FR-8, FR-15 and AC-22 updated; AC-42 added; spec §10 D-6 and D-7 | Traceability for the accepted behaviour | Muhammad Arbab (product owner) |
| 2026-12-11 | Correction to the step 7 tuning row: the arena is 36 × 36 m, not the plan's 40 × 40 m start value (kept smaller for faster encounters). An earlier edit put this into the step 7 row itself; it was moved here to keep the log append-only (finding IR2-4) | Reviewer findings IR-9 and IR2-4 | Claude (record correction) |
| 2026-12-11 | Independent verification results accepted (G4 itself still open, pending the playtest) | Product owner review of verification.md | Muhammad Arbab (product owner) |
| 2026-12-11 | IR2-2: proposed flash limits applied, and the combined visual effects must respect the accessibility requirement → spec D-8, AC-43, shared flash gate (D-B10) | Accessibility (NFR-5) | Muhammad Arbab (product owner) |
| 2026-12-11 | D-B9 taller cover acceptable, subject to the playtest → spec D-9 | BV-1 fix | Muhammad Arbab (product owner) |
| 2026-12-11 | Defer Firefox verification (KI-1) and TD-1, TD-2; record as known outstanding items | Not available on the build machine / low impact | Muhammad Arbab (product owner) |
| 2026-12-11 | Accept the five Nits (VF-6, VF-10, VF2-1, VF3-3, IR2-6), provided none materially affects gameplay, accessibility or workshop readiness (assessed in verification.md §C) | Minor | Muhammad Arbab (product owner) |
| 2026-12-11 | Reject BV-2 as a defect (the arrow is the automation overlay; computed cursor is none) | Not a defect | Muhammad Arbab (product owner) |

## Implementation log

| Date | Plan step | What was done | Checks run (result) | Commit |
|---|---|---|---|---|
| 2026-12-11 | 1 Scaffold | package.json (three 0.187.0; vite 8.4.2 and vitest 5.1.2 as dev), vite/vitest configs, smoke test, bundle check, quality checks, CI npm ci | run-checks: 4/4 PASS | 745c495 |
| 2026-12-11 | 2 Arena, geometry, movement | constants, geometry (collision, rays, LOS), arena layout, player movement. Tests AC-4, 5, 6, 32, 36 red, then green | run-checks: 4/4 PASS (6 tests) | 1b13581 |
| 2026-12-11 | 3 Weapon and damage | weapon.js: fire rate, magazine, auto/manual reload, instant-hit castShot, damage clamp. Tests AC-7 (logic), 8, 9, 10, 11, 12 red, then green | run-checks: 4/4 PASS (12 tests) | 92673ce |
| 2026-12-11 | 4 Match flow and input | match.js (start, playing, paused, won and lost states; restart; deaths resolved after both act), input.js (held keys, latches, actions, preventDefault, releaseAll), rng.js, bot stub. Tests AC-2, 3, 7 (through step), 18, 19, 20, 24, 37 red, then green | run-checks: 4/4 PASS (21 tests) | f209664 |
| 2026-12-11 | 5 Bot AI | bot.js (patrol, chase and strafe, search; view cone and line of sight; reaction delay; fire interval; aim spread; stuck recovery; alert when shot), hurt handling with rate-limited flash, circle separation, duel.js harness on the real step(). Tests AC-13, 14, 15, 16, 17, 25 (logic), 35, 40. Two test-setup errors fixed during red/green (AC-14 cone-edge position was behind cover; AC-25 bot not held still); assertions unchanged | run-checks: 4/4 PASS (29 tests). Balance: AC-16 hit rate 0.58; AC-17 win rate 0.87, mean health on win 34.0 | 2f492c3 |
| 2026-12-11 | 6 Pickups | pickups.js (heal capped at max, not consumed at full health, respawn timer, player-first order), wired into step(). Tests AC-21, 22, 41 and the FR-15 bot pickup-seeking test. One setup fix: the FR-15 test player was visible to the bot | run-checks: 4/4 PASS (33 tests) | 886b688 |
| 2026-12-11 | 7 Balance tuning | Swept the bot spread, interval and damage on the real step(). Chose aimSpread 0.09 | Balance tests: AC-16 hit 0.51; AC-17 win 0.90, health on win 39.2. run-checks: 4/4 PASS (33 tests) | 9fc46eb |
| 2026-12-11 | 8 3D presentation | index.html, styles.css, render/scene.js (arena, bot, pickups, weapon, lights, shadows, interpolation, resize, WebGL check), render/effects.js (pooled tracers and sparks), ui/hud.js (overlays, HUD values, hit marker, direction indicator, vignette, live region; brought forward from step 9), main.js fixed-step loop. Browser check in Chrome via automation: start screen, start, move, fire (5 shots in 0.9 s), bot visible and shoots back, auto reload, Esc pause and Enter resume, no console errors. Visual fixes after the first screenshot: brighter materials, toneMapped:false on neon, smaller weapon, hidden cursor. Vite chunk warning threshold raised to 800 kB (bundle 560 KiB; AC-29 enforces 1 MB) | run-checks: 4/4 PASS (33 tests); bundle 560.0 KiB | 5603d7c |
| 2026-12-11 | 9 HUD, overlays and audio | audio/sfx.js: Web Audio synthesised shot, bot shot, hit, hurt, pickup, reload, reloaded, win and lose sounds; mute toggle; silent fallback. Wired into main.js (unlock on first key or click, M toggles, HUD shows state). HUD and overlays landed in step 8. Tests AC-23 (toggle) and AC-39 red, then green. Browser: M toggles the HUD on → off → on, no console errors. Audibility is a manual check | run-checks: 4/4 PASS (35 tests) | e8ddf82 |
| 2026-12-11 | 10 Lightweight and safety checks | tests/static.test.js (AC-34: green at first run because the code already complied; kept as a regression guard), src/perf.js and its tests (average fps, p95), the ?perf readout and automatic shadow fallback (p95 > 25 ms after a 5 s warm-up). Bundle check already registered in step 1 (AC-29) | run-checks: 4/4 PASS (38 tests). Browser ?perf indication (not the formal AC-27 check): 60.0 fps average, p95 17.0 ms, 1536×826 @1.25x, shadows on | 64a83a6 |
| 2026-12-11 | 11 Run docs | README 'Play the game' section (npm ci, npm start, controls, commands, ?perf), checkpoint statuses updated; CLAUDE.md Project commands; src/README.md and tests/README.md; changes/0001-arena-fps/manual-checks.md (M-1 to M-11) | run-checks: 4/4 PASS (38 tests) | ec40f0d |
| 2026-12-11 | Build complete | Clean `npm ci` from the lockfile, then the full checks. The first `npm ci` failed with EPERM because the Vite dev server started for browser checks held a lock on the Rolldown native binary on Windows; after stopping that process it succeeded | `npm ci`: 0 vulnerabilities. run-checks: 4/4 PASS (harness, 38 tests in 12 files, build, bundle 560 KiB) | ec40f0d |
| 2026-12-11 | Post-build traceability | Spec v1.1, plan traceability row for AC-42, new AC-42 test. It passed at first run because the behaviour already existed; verified as meaningful by temporarily removing `alert(bot, player)` in match.js (test failed), then restoring it | `npx vitest run`: 39/39 PASS; mutation run: AC-42 FAIL as expected | c426554, 1ef1dcd, df11601 |
| 2026-12-11 | Verify remediation | Tests first for BV-1 (arena heights), IR-8 (push into cover) and IR-2 (flash limiter): red, then green. Strengthened tests for VF-2, VF-3/IR-4, IR-5, IR-6 and VF-7 (green against the existing code; they close mutation gaps A and T). IR-3 checked from a path with spaces: old script exit 1 'dist/ not found', new script exit 0. BV-2 checked in Chrome: computed cursor is 'none' on body and on the canvas under the crosshair (the arrow in screenshots is the automation overlay). Visual check of the taller cover (Claude, not independent). Stale Vitest cache from the verifier's mutation run cleared (VF-9) | run-checks: 4/4 PASS; vitest 13 files / 43 tests PASS | c426554, 1ef1dcd, df11601 |
| 2026-12-11 | Verify remediation 2 | IR2-1 (flash limiters not reset by a restart): red test 'FR-14: after a restart…', then fix in flash-limit.js (a clock going backwards starts afresh), green. VF2-3: bot model height derived from BOT.height. IR2-3: manual check M-3 extended (held fire, bot muzzle, after restart). IR2-4: the step 7 row restored and the correction added as a new row; status updated. IR2-5: src/README lists flash-limit.js. VF2-2: plan rows for AC-6, AC-7, AC-20 | run-checks: 4/4 PASS; vitest 13 files / 44 tests PASS | 05acdf7 |
| 2026-12-11 | Verification recorded | verification.md written: reviewer A1 (c88b3ab), A2 (7bdb397); verifier at c88b3ab, 7bdb397, 0ada93b; browser verification (c88b3ab); manual checks not yet run; proposed dispositions for the product owner. Proposed deferrals added to known-issues.md as pending G4 | Final verifier at 0ada93b: run-checks 4/4 PASS, 44/44 tests PASS, bundle 565.1 KiB | d3373cc |
| 2026-12-11 | Product owner decisions on verification (D-B10) | AC-43 tests written first and seen failing for the right reason (createFlashDirector missing: 4 failed), then the shared flash gate implemented and wired into scene and HUD: green. Claude's own mutation check (gate removed): 3 AC-43 tests fail; restored. Spec v1.2 (D-8, D-9, AC-43), plan v1.2, M-3 updated, known issues deferred, verification.md §C dispositions recorded | run-checks: 4/4 PASS; vitest 13 files / 48 tests PASS | see the next commit |

## Deviations from the approved spec or plan

None to the approved spec's scope. These implementation details differ from or go beyond the plan's text, and are listed for the G4 review:

| # | Deviation | Reason | Impact |
|---|---|---|---|
| D-B1 | Added `vitest.config.js` (not in the plan file list) | Vite's root is `src/` while tests live in `tests/`. Vitest gives a separate config priority (checked in the Vitest 5 docs) | Build config only |
| D-B2 | Added `src/perf.js` and `tests/perf.test.js` (not in the plan file list) | Keeps the `?perf` readout and the shadow fallback statistics pure and testable | Tooling for AC-27, no gameplay change |
| D-B3 | HUD and overlays (`src/ui/hud.js`) were built in step 8 instead of step 9 | Needed for a playable browser check in step 8 | Order only |
| D-B4 | When shot while not chasing, the bot turns and searches towards the shooter (`alert` in `bot.js`) | Without it the bot ignores being shot from behind, which feels broken. It's a detail of FR-8 behaviour, not a new feature | **Accepted** by the product owner on 2026-12-11. Spec v1.1 (FR-8, AC-42, D-6) |
| D-B5 | A pickup is not used up by someone at full health | AC-22 only requires health to stay at 100; leaving the pickup available is the common convention | **Accepted** by the product owner on 2026-12-11. Spec v1.1 (FR-15, AC-22, D-7) |
| D-B7 | Spec v1.0 → v1.1 after the build: FR-8, FR-15 and AC-22 reworded; AC-42 added (test in `tests/bot.test.js`; a mutation check, with the `alert` call removed, makes it fail); plan §5 traceability row added | Product owner accepted D-B4 and D-B5 | Agreed by Muhammad Arbab, 2026-12-11 |
| D-B8 | Added `src/README.md`, `tests/README.md` (docs) and, during verification, `src/ui/flash-limit.js` with `tests/flash-limit.test.js` (NFR-5 fix for IR-2). Plan bumped to v1.1 to list them, point at spec v1.1 and correct the AC-25/AC-35 test locations (VF-8) | Reviewer findings IR-10, IR-11; verifier VF-8 | No scope change |
| D-B10 | Shared flash gate (`createFlashDirector`): one gate for all flashing effects so the screen as a whole flashes at most 3 times per second, replacing the per-effect limiters. Spec bumped to v1.2 (D-8 flashes, D-9 cover height, new AC-43) and plan to v1.2 | Product owner decision on IR2-2, 2026-12-11 | Accepted (spec D-8). Some muzzle flashes and hit markers are skipped while the player is being hit; tracers, sparks, recoil, sound and health bars still show every shot. Playtest to confirm feedback feels sufficient |
| D-B9 | Verification fix BV-1: all cover blocks raised to ≥ 2.2 m (the two low walls were 1.4 m and the corner blocks 2 m, below the 2 m bot). Cover now hides what it blocks. The low walls no longer allow looking over them; balance tests unaffected (open arena) | Browser verifier BV-1 | Gameplay: sightlines in the arena change slightly. Accepted by the product owner 2026-12-11 (spec D-9), subject to the playtest |
| D-B6 | Vite `chunkSizeWarningLimit: 800` and dev port 5173 | Silences a warning for the expected single Three.js bundle. AC-29's 1 MB check remains the binding budget | None |

## Continuation note

Verification complete on 2026-12-11 and waiting at G4. Gates G1–G3 passed; tags `checkpoint-intent`, `checkpoint-spec`, `checkpoint-plan`, `checkpoint-build` exist. `/sdlc-verify` ran the reviewer twice and the verifier three times (final at 0ada93b: 4/4 checks, 44/44 tests) plus one browser-verification run; all fixes are committed (c426554 to 0ada93b). See `verification.md` for the four groups (automated, browser, manual, outstanding). Next: the product owner playtests and runs manual checks M-1 to M-11, decides IR2-2 (FR-14/NFR-5 reading), D-B9 (taller cover) and the proposed dispositions, then gives the G4 decision. After G4: fill the G4 block, commit `test(0001): record verification`, ask about a `checkpoint-verify` tag, then the human runs `/sdlc-close 0001`. Gotchas: on Windows, stop any Vite server before `npm ci` (EPERM lock on the Rolldown binary); kill orphaned `node vite.js` processes after stopping a background server.

## Release notes

<Completed at close: user-facing summary of what changed, for CHANGELOG.md.>

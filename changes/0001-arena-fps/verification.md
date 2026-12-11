# Verification — 0001 Neon Arena (3D arena shooter)

> **Stage:** Test · **Gate:** G4 Verification accepted
> **Status:** Findings dispositioned (2026-12-11); G4 open pending the product owner's playtest and acceptance decision
> **Reviewed revision:** `c88b3ab` (first pass) → `7bdb397` (re-verification 1) → `0ada93b` (final re-verification)
> **Spec:** [spec.md](spec.md) v1.2 · **Plan:** [plan.md](plan.md) v1.2 · **Manual checks:** [manual-checks.md](manual-checks.md)

Every finding carries an **evidence type**:

- **Executed:** a command was actually run and its output observed.
- **Inspection:** found by reading code or artifacts, without running anything.
- **Inferred:** a reasoned conclusion that has not been directly observed.
- **Manual check needed:** cannot be verified by the agent; a human must check.

Never present an Inspection or Inferred finding as if it were Executed.

**How to read this file.** The results are kept in four separate groups, as the product owner asked at G3:

| Group | Where | What it means |
|---|---|---|
| 1. Automated results | §B | Tests, build and bundle checks run by the independent `verifier` (Executed) |
| 2. Browser verification | §B2 | A real Chrome driven by an independent browser-verification agent (Executed, browser automation). Not a human check |
| 3. Manual checks | §B3 | Checks only a person can do (M-1 to M-11). None has been recorded yet |
| 4. Outstanding verification | §D | Everything not yet verified, including performance (AC-27) and browser compatibility (AC-28) |

## A. Independent review (`independent-reviewer` subagent, fresh context, read-only)

### A1. First review

**Run:** 2026-12-11 · **Revision:** `c88b3ab` · **Files not read:** none reported as relevant

| ID | Severity | Area | Finding | Evidence type | Location |
|---|---|---|---|---|---|
| IR-1 | Must-fix | Spec (FR-14) | The bot has no muzzle flash; FR-14 asks for one "when anyone fires" | Inspection | `src/render/scene.js` `onEvent`, `buildBot` |
| IR-2 | Must-fix | Spec (NFR-5) | Player muzzle flash and light, white bot hit flash and hit marker can flash about 5 times per second (fire interval 0.2 s), above the NFR-5 limit of 3 | Inspection | `src/render/scene.js`, `src/ui/hud.js` |
| IR-3 | Should-fix | Tests / tooling | `bundle-check.mjs` builds the `dist/` path by hand, so it breaks from folders with spaces or non-ASCII names, and hides the real error | Inspection | `tests/bundle-check.mjs` |
| IR-4 | Should-fix | Tests | AC-42 test does not assert the bot's state is `search` or that it turns towards the shooter | Inspection | `tests/bot.test.js` |
| IR-5 | Should-fix | Tests | AC-14 has no case just outside the view cone | Inspection | `tests/bot.test.js` |
| IR-6 | Should-fix | Tests | `soundForEvent` (event → sound mapping) is untested | Inspection | `src/audio/sfx.js` |
| IR-7 | Should-fix | Correctness | View bob is advanced per rendered frame, so it depends on refresh rate and keeps moving while paused | Inspection | `src/render/scene.js` `render` |
| IR-8 | Nit | Correctness | `separateCircles` can push the player or bot into a box | Inspection | `src/game/match.js`, `src/game/geometry.js` |
| IR-9 | Nit | Traceability | Final arena size (36 × 36 m vs plan's 40 × 40 m) not recorded | Inspection | `record.md` |
| IR-10 | Nit | Docs | Stale record Status; README checkpoint row; plan changed after G3 without a version bump, still cites spec v1.0 | Inspection | `record.md`, `plan.md`, `README.md` |
| IR-11 | Nit | Scope | `src/README.md` and `tests/README.md` rewritten but not in the Deviations table | Inspection | `record.md` |

**Scope check:** no unapproved functional scope found. No security or dependency issues found.

### A2. Re-review after remediation 1

**Run:** 2026-12-11 · **Revision:** `7bdb397` · **Files not read:** files without remediation changes (`bot.js`, `weapon.js`, `pickups.js`, `input.js`, `duel.js`, `perf.js`, `index.html`, several unchanged tests, configs)

Resolved: IR-1, IR-3 to IR-8, BV-1 (code and tests); IR-9 to IR-11 mostly. IR-2 partly (see IR2-1, IR2-2).

| ID | Severity | Area | Finding | Evidence type | Location |
|---|---|---|---|---|---|
| IR2-1 | Must-fix | Correctness (regression from the IR-2 fix) | Flash limiters live for the whole page but are fed match time, which restarts at 0. After a restart, muzzle flashes, bot flash and hit marker are suppressed for as long as the previous match lasted | Inspection | `src/ui/flash-limit.js`, `scene.js`, `hud.js`, `main.js` |
| IR2-2 | Should-fix | Spec interpretation | FR-14 and NFR-5 conflict at 5 shots per second. The fix drops about 2 of 5 muzzle flashes and hit markers, and treats tracers and sparks as continuous feedback, not "flashes". Nobody has approved this reading | Inspection | `scene.js`, `effects.js`, `spec.md` FR-14, NFR-5 |
| IR2-3 | Should-fix | Tests | The limiter is tested alone; nothing checks its wiring into scene and HUD, or restart. No manual step for held fire or the bot muzzle flash | Inspection | `tests/flash-limit.test.js`, `manual-checks.md` |
| IR2-4 | Should-fix | Process | Record Status stale; the step 7 Decisions row was edited after the fact (append-only log); a "see commit" placeholder | Inspection (a, c); Inferred (b) | `record.md` |
| IR2-5 | Nit | Docs | `src/README.md` misses `flash-limit.js`; D-B9 listed before D-B6; finding IDs cited before `verification.md` existed | Inspection | `src/README.md`, `record.md` |
| IR2-6 | Nit | Correctness (minor) | Camera bob changes once per simulation step and is not interpolated between frames | Inferred | `scene.js` |

**Scope check:** none found. D-B8 and D-B9 record the remediation changes; D-B9 (taller cover) changes sightlines and needs the product owner's acknowledgement.

## B. Verification (`verifier` subagent, fresh context, no edits) — automated results

### B1. Final run

**Run:** 2026-12-11 · **Revision:** `0ada93b` (working tree clean)

**Commands executed**

| Command | Exit code | Result summary (as printed) |
|---|---|---|
| `node scripts/run-checks.mjs` | 0 | `PASS harness validation`, `PASS unit tests`, `PASS production build`, `PASS bundle size and external URL check`, `All 4 check(s) passed.` |
| `npx vitest run --reporter=verbose` | 0 | `Test Files  13 passed (13)` / `Tests  44 passed (44)` |
| `npm run check:bundle` | 0 | `565.1 KiB in 3 file(s); limit 1024 KiB` / `AC-29: PASS (size under limit, no external runtime loads)` |
| In-memory mutant: old `allow()` (no reset when time goes back) | 1 | `Tests 1 failed \| 2 passed (3)`: `FR-14: after a restart resets match time to 0…` fails as expected |
| `git status --short` after mutants | 0 | empty (no files or caches left modified) |

**Earlier runs (same verifier role, fresh context each time):**

| Revision | Result |
|---|---|
| `c88b3ab` | run-checks 4/4; 39/39 tests; bundle 564.3 KiB; dependencies pinned exactly; **26 of 28 mutants caught** (survivors: restart not resetting pickups → VF-2; `alert` not turning the bot → VF-3); balance tests confirmed to drive the real `step()`; headless Chrome 158 and Edge 158 loaded the start screen; Chrome with `--disable-webgl` showed the "3D graphics are not available" message |
| `7bdb397` | run-checks 4/4; 43/43 tests; bundle 565.0 KiB; **all 14 targeted mutants caught** (M1–M11 incl. the two earlier survivors, which were shown to survive the *old* tests); old vs new bundle-check path code compared on a folder name with spaces and "ä" |

**Acceptance criteria traceability** (final state, `0ada93b`)

| AC | Test or check | Evidence type | Result |
|---|---|---|---|
| AC-1 | M-1. No external loads in the build: `check:bundle` | Manual check needed (part Executed) | Not verified (fresh-clone, two-command start) |
| AC-2 | `match.test.js` "AC-2" | Executed | Pass |
| AC-3 | `match.test.js` "AC-3" + M-2 | Executed + Manual check needed | Logic Pass; visual: browser automation Pass (§B2), manual not recorded |
| AC-4, AC-5 | `movement.test.js` | Executed | Pass |
| AC-6 | `movement.test.js` "AC-6", `match.test.js` "AC-6: being pushed by the bot…" | Executed | Pass |
| AC-7 | `weapon.test.js`, `match.test.js` "AC-7…" + M-3 | Executed + Manual check needed | Logic Pass; visual: browser automation Pass for one shot (§B2); held-fire and restart steps of M-3 not recorded |
| AC-8 to AC-12 | `weapon.test.js` | Executed | Pass |
| AC-13 to AC-15 | `bot.test.js` | Executed | Pass |
| AC-16 | `balance.test.js` (seeds 1–200, real `step()`) | Executed | Pass |
| AC-17 | `balance.test.js` (seeds 1–100, real `step()`) | Executed | Pass (automated balance only; gameplay judgement is AC-31) |
| AC-18, AC-19 | `match.test.js` | Executed | Pass |
| AC-20 | `match.test.js` "AC-20"; blur/visibility wiring in `main.js` | Executed + Manual check needed | Logic Pass; browser automation Pass (§B2) |
| AC-21, AC-22 | `pickups.test.js` | Executed | Pass (not observed in a browser) |
| AC-23 | `sfx.test.js` (mute, every event maps to a sound) + M-4 | Executed + Manual check needed | Logic Pass; **audible sound not verified** |
| AC-24 | `input.test.js` | Executed | Pass |
| AC-25 | `bot.test.js` "AC-25", `flash-limit.test.js` + M-5 | Executed + Manual check needed | Logic Pass; vignette and arc seen in browser automation (§B2) |
| AC-26 | M-6 | Manual check needed | **Not verified** (automation window was throttled, resize invalid) |
| AC-27 | M-7. Only `perf.test.js` (frame-stat tooling) Executed | Manual check needed | **Not verified — performance not passed** |
| AC-28 | M-8 in Chrome, Edge and Firefox | Manual check needed | **Not verified — browser compatibility not passed** (Chrome headed: partial, see §B2; Edge: headless start screen only; Firefox: not installed) |
| AC-29 | `check:bundle` | Executed | Pass (565.1 KiB, no external runtime loads) |
| AC-30 | M-9; contrast measured in §B2 | Executed (browser automation) + Manual check needed | Contrast Pass (all ≥ 4.5:1, lowest 5.29:1); human check not recorded |
| AC-31 | M-10 product owner playtest | Manual check needed | **Not verified** (product owner's playtest is the final judgement, per G2) |
| AC-32 | `arena.test.js` (incl. every box taller than bot and eye) + M-2 | Executed + Manual check needed | Logic Pass; taller cover seen in Chrome (Claude, not independent) |
| AC-33 to AC-37 | `smoke`, `static`, `bot`, `movement`, `input` tests | Executed | Pass |
| AC-38 | M-11 | Executed (headless Chrome `--disable-webgl`, verifier) + Manual check needed | Message shown headless; headed check not recorded |
| AC-39 to AC-42 | `sfx`, `bot`, `pickups` tests | Executed | Pass |
| AC-43 (spec v1.2, added after the final verifier run) | `flash-limit.test.js` "AC-43" ×4 + M-3 | Executed by Claude (builder, not independent) + Manual check needed | Logic Pass (48/48 tests, run-checks 4/4); visual not verified |

**Verifier findings**

| ID | Severity | Evidence type | Finding | Status |
|---|---|---|---|---|
| VF-1 | Must-fix (missing evidence) | — | Manual ACs outstanding | Open → §B3, §D |
| VF-2 | Should-fix | Executed | AC-19 test could not detect a restart that keeps used pickups (mutant survived) | Fixed `c426554`; re-verified Executed |
| VF-3 | Should-fix | Executed | AC-42 turn not asserted (mutant survived) | Fixed `df11601`; re-verified Executed |
| VF-4 | Should-fix | Inspection | `main.js` wiring is Inspection only | Open — covered by manual checks |
| VF-5 | Observation | Executed | Firefox not installed on this machine | Open (AC-28) |
| VF-6 | Nit | Executed | AC-17 insensitive to strafe and reaction delay | Proposed: accept |
| VF-7 | Nit | Inspection | AC-37 case 2 weak | Fixed `df11601`; re-verified Executed |
| VF-8 | Nit | Inspection | Plan cites spec v1.0; wrong test file names | Fixed `7bdb397`, `0ada93b` |
| VF-9 | Observation | Executed | Stale mutated entry in Vitest cache | Cleared; re-verified Executed |
| VF-10 | Observation | Executed | Edge headless "GPU stall due to ReadPixels" console notices | Proposed: accept (headless software rendering) |
| VF2-1 | Nit | Inspection | `input.js` is pause-agnostic; the stuck-key risk is the `main.js` blur wiring, covered only by browser checks | Proposed: accept |
| VF2-2 | Nit | Inspection | Plan rows for AC-6, AC-7, AC-20 incomplete | Fixed `0ada93b` |
| VF2-3 | Nit | Inspection | Bot model sizes not derived from `BOT.height` | Fixed `05acdf7`; re-verified Inspection |
| VF3-1 | Nit | Inspection | `scene.js` repeats the body base height with literals; bob reaches `BOT.height` with zero margin | Proposed: defer |
| VF3-2 | Minor | Inspection | Restart → limiter wiring checked only by manual step M-3(d) | Open — manual check |
| VF3-3 | Nit | Inferred | First flash of a new match can be held back up to ~0.33 s if the previous match ended right after a flash | Proposed: accept (within NFR-5) |

### B2. Browser verification (independent browser-verification agent, Chrome automation)

**Run:** 2026-12-11 · **Revision:** `c88b3ab` · **Browser:** Chrome 158 (headed, driven by automation). The window was off-screen and throttled to about 1 fps, so **performance and resize results from this run are invalid** and are not counted.

**Executed (browser automation), Pass:** start screen and controls shown; network log local only (21 requests, all to localhost); AC-2 start; AC-3 HUD values; AC-24 no page scroll on game keys; AC-7 one shot = one round, bot 100 → 90, hit marker; bot fires back, red vignette and direction arc appear; AC-10, AC-11 reload; AC-20 pause via P, Esc, resume via Enter, pause on blur and on hidden tab; mute toggles HUD state; AC-18 and AC-19 win, lose and restart resets; announcer text on result; contrast of all HUD and overlay text ≥ 4.5:1 (lowest "You lose" 5.29:1); no console errors.

**Not tested in the browser:** AC-21/22 pickups, AC-37, audible sound, AC-26, AC-27, AC-38 headed, Edge, Firefox.

| ID | Severity | Finding | Evidence type | Status |
|---|---|---|---|---|
| BV-1 | Should-fix (arguably Must-fix) | The low walls (1.4 m) were below eye height and the bot (≈2 m) showed over them, but shots at it were silently blocked | Executed (browser automation) | Fixed `c426554` (all cover ≥ 2.2 m, test added); re-verified Executed (test + mutant M7) and Inspection (model height) |
| BV-2 | Nit | Mouse cursor visible during play | Executed (browser automation) | Not a defect: computed `cursor: none` on body and canvas, checked in Chrome by Claude (not independent); the arrow is the automation overlay |
| BV-3 | Nit | HUD hint does not mention P for pause | Executed (browser automation) | Fixed `1ef1dcd` |

**Visual critique (subjective, for the playtest):** coherent neon palette and a distinct bot; the arena looks somewhat samey (all cover the same blue, flat black sky); the weapon is boxy; the bot felt aggressive; keyboard-only aiming takes practice.

**Side effect reported by the agent:** while restoring its own window it brought the product owner's Microsoft Edge window to the front (title also contained "Neon Arena"). Nothing else changed.

**Checks by Claude (the builder, therefore not independent):** during the build and after remediation, Chrome showed 60 fps and p95 17 ms at 1536×826 @1.25× in `?perf` (not 1920×1080, not 60 s, so it does **not** satisfy AC-27); taller cover rendered correctly; cursor hidden; HUD hint shows Esc/P.

### B3. Manual checks (human)

None recorded yet. The scripts are in [manual-checks.md](manual-checks.md).

| Check | ACs | Result |
|---|---|---|
| M-1 fresh clone, two commands, network log | AC-1 | Not run |
| M-2 HUD and arena view | AC-3, AC-32 | Not run |
| M-3 shot, held fire, bot muzzle flash, after restart | AC-7, FR-14, NFR-5 | Not run |
| M-4 sounds and mute | AC-23 | Not run |
| M-5 vignette and direction arc | AC-25 | Not run |
| M-6 resize at three sizes | AC-26 | Not run |
| M-7 `?perf` at 1920×1080 for 60 s | AC-27 | Not run |
| M-8 Chrome, Edge, Firefox | AC-28 | Not run |
| M-9 contrast and announcer | AC-30 | Not run (automation contrast Pass, §B2) |
| M-10 product owner playtest | AC-31 | Not run |
| M-11 WebGL disabled | AC-38 | Not run (headless Pass, §B1) |

## C. Disposition and remediation

The human decides the disposition of each finding. Claude proposes. The product owner accepted the verification results and decided the open dispositions on 2026-12-11 (rows marked "Product owner 2026-12-11"). Rows marked **Fixed** were remediated under the product owner's instruction of 2026-12-11 to "resolve confirmed defects and rerun the affected tests"; the product owner still confirms them at G4.

| Finding | Disposition | Decided by | Fix commit | Re-verified (Executed?) |
|---|---|---|---|---|
| BV-1 | Fix (D-B9: cover ≥ 2.2 m, sightlines change) | Product owner instruction; acknowledgement of D-B9 pending at G4 | `c426554` | Yes (test, mutant M7) |
| IR-1 | Fix | Product owner instruction | `1ef1dcd` | Inspection (rendering) + manual M-3(c) pending |
| IR-2 | Fix | Product owner instruction | `1ef1dcd`, `05acdf7` | Yes (limiter tests) + manual M-3(b) pending |
| IR-3 | Fix | Product owner instruction | `df11601` | Yes |
| IR-4 / VF-3 | Fix | Product owner instruction | `df11601` | Yes (mutants M2, M3) |
| IR-5 | Fix | Product owner instruction | `df11601` | Yes (M4, M4b) |
| IR-6 | Fix | Product owner instruction | `df11601` | Yes (M5, M5b) |
| IR-7 | Fix | Product owner instruction | `1ef1dcd` | Inspection |
| IR-8 | Fix | Product owner instruction | `c426554` | Yes (M6) |
| IR-9, IR-10, IR-11, VF-8, VF2-2 | Fix (docs) | Product owner instruction | `7bdb397`, `0ada93b` | Inspection |
| VF-2 | Fix | Product owner instruction | `c426554` | Yes (M1) |
| VF-7 | Fix | Product owner instruction | `df11601` | Yes (M8, M9, M9b) |
| VF-9 | Fix (cache cleared) | Product owner instruction | n/a | Yes |
| BV-3 | Fix | Product owner instruction | `1ef1dcd` | Inspection + Claude browser check |
| IR2-1 | Fix | Product owner instruction | `05acdf7` | Yes (mutant) + manual M-3(d) pending |
| IR2-3 | Fix (manual M-3 extended) | Product owner instruction | `0ada93b` | n/a |
| IR2-4, IR2-5 | Fix (docs) | Product owner instruction | `0ada93b`, `05acdf7` | Inspection |
| VF2-3 | Fix | Product owner instruction | `05acdf7` | Inspection |
| IR2-2 | Fix: proposed limits applied **and** combined across effects — one shared flash gate, all flashing effects together ≤ 3 per second (spec D-8, AC-43, D-B10) | Product owner 2026-12-11 | see `record.md` D-B10 | Executed by Claude (AC-43 tests red → green; gate-removal mutant fails 3 tests); independent re-check not run |
| VF-1 | Open: closed only by the manual checks M-1 to M-11 | Product owner playtest pending | — | — |
| VF-4, VF3-2 | Defer to backlog (TD-2 in `known-issues.md`); manual checks still apply | Product owner 2026-12-11 | — | — |
| VF-5 | Defer to backlog: Firefox verification outstanding (KI-1). AC-28 stays **not verified** | Product owner 2026-12-11 | — | — |
| VF-6, VF-10, VF2-1, VF3-3, IR2-6 | Accept risk, on condition that none materially affects gameplay, accessibility or workshop readiness (assessment below) | Product owner 2026-12-11 | — | — |
| VF3-1 | Defer to backlog (TD-1 in `known-issues.md`) | Product owner 2026-12-11 | — | — |
| BV-2 | Reject: not a defect (automation overlay; computed cursor is none) | Product owner 2026-12-11 | — | — |
| BV-1 / D-B9 | Taller cover accepted (spec D-9), subject to the playtest | Product owner 2026-12-11 | `c426554` | Yes |

**Assessment of the five accepted Nits against the product owner's condition** (Claude's assessment; Inspection unless stated):

| Nit | Gameplay | Accessibility | Workshop readiness | Material? |
|---|---|---|---|---|
| VF-6 AC-17 not sensitive to bot strafe and reaction delay | None: test-quality gap only; the game behaviour is unchanged | None | None | No |
| VF-10 Edge "GPU stall ReadPixels" notices | Seen only in headless Edge with software rendering (Executed by the verifier); no gameplay effect observed | None | Could appear in a DevTools console; harmless. Headed Edge (M-8) not yet checked | No, pending M-8 |
| VF2-1 `input.js` doesn't know about pause | None: key release always clears the key, which is the safe behaviour | None | None | No |
| VF3-3 first flash of a new match can wait up to 0.33 s | Barely noticeable; tracer, recoil and sound still show at once | Positive: it keeps the 3-per-second limit | None | No |
| IR2-6 camera bob not interpolated between frames | Bob amplitude 3.5 cm; may be faintly visible on 120 Hz+ displays | None | None | No, to confirm in the playtest |

**Effect of D-8 to note for the playtest:** because all flashes now share one gate, some muzzle flashes and hit markers are skipped while the player is also being hit (the hurt vignette takes a flash slot). Tracers, sparks, recoil, sound and the health bars still show every shot. Executed by Claude: AC-43 tests over seeds 1–5 of real duels. Whether the feedback still feels sufficient is for the playtest (M-3, M-10).

## D. Residual risk and outstanding verification

- **Performance (AC-27): not verified.** No valid 1920×1080, 60 s measurement exists. Run M-7 on the demo machine; the game drops shadows automatically if p95 > 25 ms.
- **Browser compatibility (AC-28): not verified.** Chrome headed partly exercised by automation; Edge only headless start screen; Firefox not installed.
- **Audible sound (AC-23), resize (AC-26), fresh-clone start (AC-1), headed WebGL fallback (AC-38): not verified.**
- **Gameplay experience (AC-31):** automated balance passes (win rate ~90%, mean health on a win ~39), but the product owner's playtest is the final judgement. The taller cover (D-B9) changes sightlines slightly.
- **Shared flash gate (D-B10)** was tested and mutation-checked by Claude, the builder; it has **not** been re-checked by the independent verifier.
- **Rendering-only fixes** (IR-1 bot muzzle flash, IR-7 bob, the flash-gate wiring) are verified by inspection and tests of their logic, not yet seen by a human.

---

## Gate G4 — Verification accepted

- [ ] Every acceptance criterion is Pass (Executed) or explicitly accepted as a Manual check
- [ ] No open Must-fix findings
- [ ] Deferred findings are recorded in `docs/state/known-issues.md`

**Decision:** <Accepted | Rework required>
**By:** <name, role> · **Date:** <YYYY-MM-DD>

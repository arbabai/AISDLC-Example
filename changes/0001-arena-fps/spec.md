# Specification — 0001 Browser arena FPS against one computer opponent

> **Stage:** Design · **Gate:** G2 Specification approved
> **Status:** Approved <!-- Draft | In review | Approved | Superseded -->
> **Intent:** [intent.md](intent.md) · **Tier:** 2
> **Author:** Claude Code with Muhammad Arbab · **Approver:** Muhammad Arbab (product owner)
> **Version:** 1.2 · **Updated:** 2026-12-11 (v1.1: D-6 and D-7 accepted at build review; v1.2: D-8 and D-9 accepted during verification, AC-43 added; see `record.md` Deviations D-B9, D-B10)

## 1. Summary

A single web page hosts a 3D first-person shooter. The player fights one computer-controlled bot in an enclosed arena, using only the keyboard: arrow keys to move and turn, and Space to shoot. Each side has one life. The first to reach zero health loses, and the match can be restarted at once. The game must look good, run smoothly, be easy for workshop participants to start, and stay lightweight (intent §3, R-1 to R-12).

The start screen, pause, ammo and reload, and health pickups **extend intent §5 "In scope"**. The product owner chose them in the spec interview (§10 Q-1 to Q-3, logged in `record.md`).

## 2. Users and key scenarios

1. **First play.** A participant starts the game with the documented commands and opens the page. A start screen shows the title and the controls. They press Enter (or click Start) and the match begins.
2. **Fighting.** The player moves around the arena using cover and shoots the bot when it's in front of them. Hits show a marker, and the bot's health goes down. The bot patrols, spots the player, chases them and shoots back. When the player is hit, a red vignette appears, health goes down, and an indicator shows which way the hit came from.
3. **Resources.** The player fires the last round and the weapon reloads automatically, or the player presses R earlier. A player low on health runs over a health pack.
4. **Pause.** The player presses Esc or P, or switches tabs. The game freezes and shows the controls. The player resumes with Esc, P or Enter.
5. **Result.** One side reaches zero health. A result screen says "You win" or "You lose" and offers a restart with Enter, which begins a fresh match.

## 3. Functional requirements

| ID | Requirement | Priority |
|---|---|---|
| FR-1 | The game is served as a static web page and runs entirely in the browser, with no server-side logic, account or plugin. | Must |
| FR-2 | The page renders a 3D first-person view (camera at the player's eye height) of an arena that is fully enclosed by walls and contains cover obstacles that block movement and line of sight. The player and the bot spawn on opposite sides, with no line of sight between them. | Must |
| FR-3 | Up/Down arrows move the player forward/back along the facing direction. Left/Right arrows rotate the view. Movement and rotation don't depend on the frame rate. | Must |
| FR-4 | The player can't move through walls or obstacles and can't leave the arena. | Must |
| FR-5 | Space fires the weapon along the crosshair (instant hit; the first obstacle or bot along the ray takes it). Holding Space fires repeatedly at a fixed maximum fire rate. | Must |
| FR-6 | The weapon has a limited magazine. A reload **starts automatically when the last round is fired**, and pressing R starts a reload early. The player can't fire while reloading or with an empty magazine. R does nothing when the magazine is full or a reload is already running. | Must |
| FR-7 | The player and the bot each have health (max 100). A hit reduces the target's health, and health never goes below 0. | Must |
| FR-8 | One bot opponent patrols the arena. It **detects** the player when the player is inside the bot's 120° field of view and not blocked by an obstacle (no range limit inside the arena). Once it has detected the player, it chases and strafes and shoots at the player. When line of sight is lost, it goes to the player's last known position, searches for a fixed search duration, then returns to patrolling. If it's shot while not chasing, it turns towards the shooter and searches the shooter's position (D-6). | Must |
| FR-9 | The bot is beatable: its aim is imperfect, it waits a reaction delay before its first shot after detection, and its fire rate is limited. There is one fixed difficulty level. | Must |
| FR-10 | When either side's health reaches 0, the match ends and a result screen shows win or lose. Enter restarts with full health, a full magazine, the spawn positions and all pickups available. | Must |
| FR-11 | A start screen shows the title and the controls. The match doesn't start (nothing moves or shoots) until the player starts it. | Must |
| FR-12 | Esc or P toggles pause. The game also pauses automatically when the page loses focus or visibility. While paused, the simulation is frozen and the controls are shown. | Must |
| FR-13 | During a match, the HUD shows the player's health, the bot's health, ammo (magazine count and a reload state), a crosshair, a short control hint and the mute state. | Must |
| FR-14 | Combat feedback (flashes rate-limited by NFR-5 and D-8): a muzzle flash and tracer when anyone fires, a hit marker when the player hits the bot, a red vignette when the player is hurt, and a direction indicator pointing towards the bot when it hits the player. | Must |
| FR-15 | Health pickups sit at fixed places in the arena. Touching one restores health (capped at max) and hides it, and it reappears after a respawn delay. The player and the bot can both collect them. The bot heads for a visible pickup only when its health is low and it isn't currently engaging the player; otherwise it collects them only in passing. Someone already at full health doesn't use up a pickup (D-7). | Must |
| FR-16 | Simple sound effects are generated in the browser (no audio files): shot, hit, hurt, pickup, reload, win and lose. M toggles mute. | Must |
| FR-17 | While the game page has focus, arrow keys and Space don't scroll or otherwise affect the page. | Must |
| FR-18 | If the browser can't render 3D, the page shows a clear explanatory message instead of a blank screen. | Must |

## 4. Non-functional requirements

| ID | Category | Requirement |
|---|---|---|
| NFR-1 | Performance | At 1920×1080 in current desktop Chrome on a typical laptop (integrated graphics), after 5 s warm-up: the average frame rate over 60 s is ≥ 55 fps (or ≥ 95% of the display's refresh rate if that is lower), and the 95th-percentile frame time is ≤ 25 ms. Isolated slow frames (for example a garbage-collection pause or tab switch) don't fail the criterion on their own. |
| NFR-2 | Compatibility | Works in current desktop Chrome, Edge and Firefox. Desktop only; mobile and touch aren't targets. |
| NFR-3 | Responsiveness | The view and HUD fill the browser window and adapt when it's resized, with no distortion and no scrollbars. HUD text stays readable from 1280×720 to 2560×1440. |
| NFR-4 | Usability | Controls are shown on the start screen, on the pause screen and in the HUD hint. A first-time player needs no outside instructions. |
| NFR-5 | Accessibility | Fully keyboard-operable. HUD and overlay text sits on a solid or semi-opaque backing panel, with text contrast ≥ 4.5:1 against that panel. Health is shown as a number as well as a bar. Win/lose results are also announced in text that screen readers can read. No effect flashes more than 3 times per second; this applies to all flashing effects together, as defined in D-8. |
| NFR-6 | Setup | On a common developer machine, the game can be run with at most two documented commands. The plan names the prerequisites, and the README documents them. |
| NFR-7 | Lightweight | No backend and no external network requests at runtime (no CDNs, fonts or analytics). The files served to the browser for the game total under 1 MB, excluding source maps. |
| NFR-8 | Visual quality | The arena is visually engaging despite geometric shapes: a coherent colour palette, lighting with shading (and shadows where performance allows), and a bot that is clearly distinct from the scenery. |
| NFR-9 | Testability | The game rules (movement and collision, firing and ammo, damage, bot decisions, pickups, match state) can be tested automatically without a browser or GPU. Bot randomness can be seeded so tests are repeatable. |
| NFR-10 | Security | No secrets, personal data, stored user data or external services. No `eval`, `new Function` or dynamic remote code loading. Runtime and development dependencies are limited to those named in the approved plan. |

## 5. Acceptance criteria

Tests reference these IDs (for example a test named `AC-5: ...`). "Manual" means a documented hands-on check in the browser, recorded by the verifier or the human. Numeric tuning constants (speeds, damage, rates, delays) are defined in the plan (D-1). The ACs below are written in terms of those constants.

| ID | Given | When | Then | Covers |
|---|---|---|---|---|
| AC-1 | A fresh clone with the plan's prerequisites installed | The participant runs the documented commands (at most two) and opens the page | The start screen appears with the title and controls, and the browser's network log shows no request to any host other than the local one (Manual) | FR-1, FR-11, NFR-6, NFR-7 |
| AC-2 | The start screen is shown | 5 s of time pass without input | Neither the player nor the bot moves, and no shots are fired | FR-11 |
| AC-3 | The start screen is shown | The player presses Enter (or clicks Start) | The match begins. The HUD shows player health 100, bot health 100, a full magazine, the crosshair, the control hint and the mute state | FR-11, FR-13 |
| AC-4 | A running match, player facing its initial direction with nothing in the way | Up is held for 1 s of simulated time, at both 30 and 120 updates per second | Forward distance = move speed × 1 s (±2%) at both rates. Down moves backward the same way | FR-3 |
| AC-5 | A running match | Left (or Right) is held for 1 s, at both 30 and 120 updates per second | The view turns left (or right) by turn speed × 1 s (±2%) at both rates, and the position doesn't change | FR-3 |
| AC-6 | The player next to a wall or obstacle | Up is held towards it | The player stops at the surface and never overlaps it or leaves the arena. Sliding along the surface is allowed | FR-4 |
| AC-7 | The bot directly on the crosshair with nothing in between | Space is pressed once | Exactly one shot is fired, the bot loses exactly the player's damage amount, and a hit marker, muzzle flash and tracer are produced (logic event + Manual visual) | FR-5, FR-7, FR-14 |
| AC-8 | An obstacle between the player and the bot on the crosshair | Space is pressed | The shot stops at the obstacle and the bot's health doesn't change | FR-5 |
| AC-9 | A running match with a full magazine | Space is held for 2 s of simulated time | Shots fired = min(⌊2 s × fire rate⌋ + 1, magazine size), ±1 | FR-5, FR-6 |
| AC-10 | One round left in the magazine | Space is pressed | That round fires and a reload starts automatically. Space during the reload fires nothing. After the reload time the magazine is full | FR-6 |
| AC-11 | A partly used magazine | R is pressed | A reload starts, and the HUD shows the reload state until it finishes. After the reload time the magazine is full. Pressing R with a full magazine, or during a reload, changes nothing | FR-6, FR-13 |
| AC-12 | Any health value | Damage larger than the remaining health is applied | Health becomes exactly 0 | FR-7 |
| AC-13 | The bot and the player both held still, with an obstacle blocking line of sight | 10 s of simulated time pass | The bot never detects or shoots the player | FR-8 |
| AC-14 | The player inside the bot's field of view with a clear line of sight | Simulated time passes | The bot switches to chasing. It doesn't fire before the reaction delay, then fires at intervals no shorter than its fire interval. A player outside the 120° view cone (e.g. behind the bot) isn't detected | FR-8, FR-9 |
| AC-15 | A chasing bot loses line of sight | Simulated time passes with the player kept hidden | The bot moves to the player's last known position, and returns to patrolling within the search duration after reaching it | FR-8 |
| AC-16 | Seeds 1–200, a stationary player in the open 12 m from the bot, the bot in its normal combat (strafing) behaviour | The bot fires 200 shots, one per seed run | Between 25% and 65% of shots hit, and the same seeds always give the same result | FR-9, NFR-9 |
| AC-17 | 100 seeded duels (seeds 1–100), 12 m apart in the open with no cover and no pickups, both aware at the start (the bot's reaction delay applies), reloads included. The player stands still and fires at the maximum rate with perfect aim. The bot uses its normal combat behaviour | Each duel is simulated to the end | The player wins **between 60% and 95%** of the duels, **and** the player's mean remaining health in won duels is **≤ 70** (challenging but beatable) | FR-9 |
| AC-18 | A running match | The bot's health reaches 0 | The match ends and "You win" is shown. "You lose" is shown when the player's health reaches 0. Movement and fire input are ignored on the result screen | FR-10 |
| AC-19 | The result screen is shown | Enter is pressed | A new match starts with both healths at 100, a full magazine, the spawn positions and all pickups available | FR-10 |
| AC-20 | A running match | Esc or P is pressed, or the page is hidden or loses focus | The simulation freezes (no movement, shots or timers advance) and the pause screen shows the controls. Esc, P or Enter resumes | FR-12 |
| AC-21 | Player health below max and a pickup available | The player touches the pickup | Health rises by the pickup amount, capped at 100. The pickup disappears and reappears after the respawn delay. The same applies when the bot touches it | FR-15 |
| AC-22 | The player at full health | The player touches a pickup | Health stays at 100, and the pickup stays available (D-7) | FR-15 |
| AC-23 | A running match | A shot, hit, hurt, pickup, reload or match end happens | The matching sound plays (Manual). M mutes all sound and the HUD shows the muted state, and M again unmutes (state toggle tested in logic) | FR-16, FR-13 |
| AC-24 | The game page has focus | Arrow keys or Space are pressed | The page doesn't scroll (the default action is prevented) | FR-17 |
| AC-25 | A running match | The bot hits the player, including from outside the view | A red vignette and a direction indicator pointing towards the bot are shown (direction tested in logic + Manual). The vignette triggers at most 3 times per second | FR-14, NFR-5 |
| AC-26 | The game is open | The window is resized between 1280×720, 1920×1080 and 2560×1440 | The view and HUD fill the window without distortion or scrollbars, and the HUD text is readable at each size (Manual) | NFR-3 |
| AC-27 | The NFR-1 setup (record the machine, GPU, browser and refresh rate) | A match is played for 60 s after 5 s warm-up, using an in-game frame-time readout or the browser's performance tools | Average ≥ 55 fps (or ≥ 95% of refresh), and 95th-percentile frame time ≤ 25 ms. A single isolated slow frame doesn't fail it (Manual) | NFR-1 |
| AC-28 | Current desktop Chrome, Edge and Firefox | The AC-31 script (start, fight, pause, mute, win or lose, restart) is run in each | It completes in every browser with no errors in the console (Manual) | NFR-2 |
| AC-29 | The files the game serves to the browser (the production output, per the plan) | They are measured and scanned | They total under 1 MB excluding source maps, and contain no runtime loads of absolute external URLs (`fetch`, `import`, `src`, `href`). URL strings in comments or licence text are allowed | NFR-7 |
| AC-30 | The HUD and overlay screens | Contrast and semantics are checked | Text sits on backing panels, with contrast ≥ 4.5:1 against them. Health shows a number. Win/lose text is in a live region that screen readers can read (Inspection + Manual) | NFR-5 |
| AC-31 | A participant who has never played | They play from the start screen with no outside instructions | They can start, fight, pause and restart using only on-screen information. At the G4 playtest, the product owner judges the arena visually engaging and the bot challenging but beatable (Manual) | NFR-4, NFR-8, FR-9 |
| AC-32 | A started match | The arena is inspected | The camera is at eye height (first person). Walls enclose every side (no point outside the bounds is reachable). At least 4 cover obstacles exist and block line of sight. The player and bot spawns have no line of sight to each other (logic test + Manual) | FR-2 |
| AC-33 | The repository | The automated tests run | All game-rule tests run headless in the test runner, with no browser or GPU | NFR-9 |
| AC-34 | The repository | A static check runs over the source and the lockfile | The source has no `eval`, `new Function` or dynamic remote `import`, and the lockfile's direct dependencies are exactly those the plan names | NFR-10 |
| AC-35 | Player and bot health both low enough to die from one hit | Both take lethal damage in the same simulation step | The result is "You lose" (D-2) | FR-10 |
| AC-36 | The player moving at full speed towards a wall | A single very long frame (1 s) is simulated | The time step is clamped or sub-stepped, and the player doesn't pass through the wall | FR-4 |
| AC-37 | An arrow key held when the game pauses and released during the pause | The game resumes | The player isn't moving (no stuck key) | FR-12 |
| AC-38 | A browser with 3D rendering disabled | The page is opened | A clear message explains that 3D rendering isn't available, instead of a blank screen (Manual) | FR-18 |
| AC-39 | Audio unavailable or blocked | A match is played | The game works normally without sound, with no uncaught error (logic test with audio absent) | FR-16 |
| AC-40 | A bot that makes no progress towards its patrol target for the stuck timeout | Simulated time passes | It picks a new patrol target | FR-8 |
| AC-41 | Both the player and the bot overlap the same pickup in one step | The step is processed | Only the player receives it (D-3) | FR-15 |
| AC-42 | A patrolling bot facing away from the player, with clear line of sight between them | The player shoots and hits it | The bot switches to searching the shooter's position and turns towards them. It fires only after it has detected the player and its reaction delay has passed (D-6) | FR-8, FR-9 |
| AC-43 | A running match with the player firing at the maximum rate while the bot fights back, including after a restart | The game events of the real simulation are passed to the flash gate | Muzzle flashes, the bot's hit flash, the hit marker and the hurt vignette, taken together, flash at most 3 times in any one second. Effects in the same instant count as one flash. Tracers, sparks, recoil and sounds still show on every shot. Feedback returns immediately after a restart (D-8; logic test + Manual M-3) | FR-14, NFR-5 |

## 6. Out of scope

- Multiplayer, networking or online play
- Accounts, saved progress (including the mute setting), leaderboards, analytics or telemetry
- Mouse aiming, gamepad, mobile or touch controls
- Multiple levels, weapons or bots, and selectable difficulty levels
- Jumping, crouching or vertical movement
- Public deployment or hosting (local only, intent Q-4)
- External art, model, font or audio assets

## 7. Edge cases and error handling

| Edge case | Required behaviour | AC |
|---|---|---|
| Simultaneous death | The player loses (D-2) | AC-35 |
| Large frame gaps | The time step is clamped or sub-stepped so nothing tunnels. Losing focus pauses the game | AC-36, AC-20 |
| Keys held across pause or the result screen | Ignored. No stuck keys on resume | AC-37, AC-18 |
| R with a full magazine, or during a reload | No-op | AC-11 |
| Pickup touched by both at once | The player gets it (D-3) | AC-41 |
| 3D rendering unavailable | Explanatory message | AC-38 |
| Audio blocked or unavailable | Audio starts on the first Start key or click. If it fails, the game runs silently | AC-39 |
| Bot stuck on geometry | It picks a new patrol target after the stuck timeout | AC-40 |
| Rapid repeated hits | The hurt vignette triggers at most 3 times per second | AC-25 |

## 8. Data, privacy and security considerations

None identified. The game creates no user data, stores nothing, sends nothing and calls no external services. The only input is keyboard events, which are used only as game controls. No secrets are involved. Dependencies are limited to those the approved plan names, pinned through a lockfile (AC-34).

## 9. Dependencies and impacts on existing behaviour

New product, no existing behaviour. This change establishes the first stack (chosen in the plan, with an ADR), the contents of `src/` and `tests/`, the build, test and run commands in `CLAUDE.md` and the README, and the first content of `docs/product/vision.md`, `docs/architecture/overview.md` and `docs/state/current-state.md`.

## 10. Open questions and decisions

| ID | Question or decision | Answer (human) | Date |
|---|---|---|---|
| Q-1 | Which match-flow features? | Start screen with controls, pause (Esc/P), health pickups, ammo and reload (product owner, spec interview) | 2026-12-11 |
| Q-2 | Bot behaviour? | Patrol, then chase and strafe on line of sight, then shoot, with imperfect aim, reaction delay and fire-rate limit (product owner, spec interview) | 2026-12-11 |
| Q-3 | Shot model and feedback? | Instant hit along the crosshair, with tracer, muzzle flash, hit marker, hurt effect and damage-direction indicator (product owner, spec interview) | 2026-12-11 |
| Q-4 | Extra keys beyond the intent's arrows and Space: **R** to reload (plus automatic reload, so arrows and Space alone are enough), **M** to mute, **Esc/P** to pause, **Enter** to start, resume or restart. | Approved by the product owner at G2 (keep the keys and automatic reload) | 2026-12-11 |
| Q-5 | The bot can also use health pickups (FR-15). | Approved by the product owner at G2 | 2026-12-11 |
| D-1 | Tuning constants (speeds, damage, fire rates, magazine size, reload time, pickup amount and respawn delay, reaction delay, search duration, stuck timeout) are set in the plan as named constants. AC-16 and AC-17 are the binding balance criteria. Tuning within those bounds during the build isn't a spec change. The product owner's G4 playtest (AC-31) is the final assessment of how the game plays. | Approved by the product owner at G2 | 2026-12-11 |
| D-2 | If both sides die in the same step, the player loses. | Approved by the product owner at G2 | 2026-12-11 |
| D-3 | If both touch a pickup in the same step, the player gets it. | Approved by the product owner at G2 | 2026-12-11 |
| D-4 | Performance is measured by average fps plus the 95th-percentile frame time, not by the single worst frame (NFR-1, AC-27). | Product owner refinement at G2 | 2026-12-11 |
| D-6 | When the bot is shot while not chasing, it turns and searches towards the shooter (build deviation D-B4). | Accepted by the product owner after the build | 2026-12-11 |
| D-7 | A pickup isn't used up by someone at full health (build deviation D-B5). | Accepted by the product owner after the build | 2026-12-11 |
| D-8 | **Flashes (NFR-5, FR-14, finding IR2-2):** the flashing effects are the muzzle flashes (player and bot, including the muzzle light), the bot's white hit flash, the hit marker and the hurt vignette. Together they flash at most 3 times per second; effects in the same instant count as one flash. Tracers, sparks, recoil and sounds are not flashes and show on every shot, so every shot still has feedback. | Accepted by the product owner during verification, with the instruction that the combined effects must respect the accessibility requirement | 2026-12-11 |
| D-9 | **Cover height (finding BV-1, build deviation D-B9):** every cover block is taller than the bot and the eye height (≥ 2.2 m), so the bot is never visible over cover that blocks shots. | Accepted by the product owner during verification, subject to their playtest | 2026-12-11 |
| D-5 | No further expansion of functional scope. Favour an enjoyable, visually engaging, smooth game without unnecessary engineering complexity. | Product owner direction at G2 | 2026-12-11 |

## 11. Independent spec review (Tier 2; optional for Tier 1)

The `independent-reviewer` subagent reviewed v0.2 on 2026-12-11 (fresh context, read-only, evidence: Inspection or Inferred). It found 2 Must-fix, 14 Should-fix and 6 Nit. All were resolved in v0.3:

| Finding | Severity | Resolution in v0.3 |
|---|---|---|
| SR-1 FR-2 had no AC | Must-fix | Added AC-32. FR-2 now states eye height, full enclosure and spawns without line of sight |
| SR-2 AC-17 not testable (no seeds, distance or conditions; weak OR) | Must-fix | AC-17 now fixes 100 seeds, 12 m, no cover or pickups, reaction delay and reloads, and requires **both** a 60–95% player win rate **and** a mean remaining health ≤ 70 |
| SR-3 AC-16 lacked distance and state | Should-fix | 12 m, bot strafing, seeds 1–200, 25–65% band |
| SR-4 fps not measurable | Should-fix | NFR-1 and AC-27: 1920×1080, 5 s warm-up, average ≥ 55 fps (or ≥ 95% of refresh), no frame over 100 ms |
| SR-5 stack fixed too early | Should-fix | NFR-6, NFR-7, AC-1 and AC-29 rewritten as outcomes. The plan names the prerequisites and the build |
| SR-6 URL scan false failures | Should-fix | AC-29 checks runtime loads only. URLs in comments and licences are allowed |
| SR-7 FR-13/FR-14 partly covered | Should-fix | AC-3 adds crosshair, hint and mute state. AC-7 adds muzzle flash and tracer |
| SR-8 NFR-9/NFR-10 untraced | Should-fix | Added AC-33 (headless rule tests) and AC-34 (static and dependency check) |
| SR-9 reload trigger ambiguous | Should-fix | The reload starts automatically when the last round is fired (FR-6, AC-10) |
| SR-10 AC-4/AC-9 trivially passable | Should-fix | Exact expected distance, and exact expected shot count (±1) |
| SR-11 detection and time bounds | Should-fix | 120° view cone, no range limit (FR-8). AC-13 has fixed positions and 10 s. AC-15 is bounded by the search duration |
| SR-12 edge cases had no ACs | Should-fix | Added AC-35 to AC-41. §7 is now a table that maps each case to its AC |
| SR-13 flashing risk | Should-fix | A red vignette, limited to 3 per second (FR-14, NFR-5, AC-25) |
| SR-14 contrast unmeasurable | Should-fix | Backing panels, with contrast measured against them (NFR-5, AC-30) |
| SR-15 interview answers not logged | Should-fix | Logged in `record.md`. §1 states the scope extension. The product owner confirms at G2 |
| SR-16 AC-28 vague | Should-fix | Runs the AC-31 script in each browser with no console errors |
| SR-17 coordinate and API wording | Nit | "Initial direction", "3D rendering unavailable" |
| SR-18 2560×1440, rotation frame-rate | Nit | AC-26 extended. AC-5 checks rotation at both update rates |
| SR-19 HUD timing, bot pickups, spawns | Nit | "During a match" (FR-13). Bot pickup behaviour stated (FR-15). Spawn with no line of sight (FR-2) |
| SR-20 simultaneous death | Nit | D-2, AC-35 |
| SR-21 dependence on Q-4/Q-5 | Nit | The affected IDs are listed in §10 |
| SR-22 record status | Nit | `record.md` Status updated |

---

## Gate G2 — Specification approved

- [x] Every acceptance criterion is testable and traced to a requirement
- [x] Out-of-scope list agreed
- [x] Open questions resolved or consciously deferred

**Decision:** Approved (v1.0)
**By:** Muhammad Arbab, product owner · **Date:** 2026-12-11
**Notes:** Q-4, Q-5 and D-1 to D-3 approved. Refinement applied before v1.0: NFR-1 and AC-27 now use a 95th-percentile frame time instead of a single-frame limit (D-4). No further scope expansion (D-5). Automated balance ACs kept, with the product owner's playtest as the final assessment.

<!-- After approval, changes to this spec need a new version number and a note in record.md (spec churn is a rework signal). -->

# Intent — 0001 Browser arena FPS against one computer opponent

> **Stage:** Plan · **Gate:** G1 Intent accepted
> **Status:** Accepted <!-- Draft | Accepted | Withdrawn -->
> **Tier:** 2 — see `docs/process/governance.md`
> **Originator:** Muhammad Arbab · **Product owner:** Muhammad Arbab
> **Created:** 2026-12-11

## 1. The intent in the originator's words

> Build a website for a 3D first-person shooter game in an arena against one computer-controlled opponent. Use the arrow keys for movement and the spacebar to shoot. Make it playable directly in the browser.

*(Recorded verbatim. Do not edit. Refinements, assumptions and clarifications go in §1a and in the sections below.)*

## 1a. Refined requirements and clarifications

These come from intake. They refine §1 and do not replace it. Answers to §8 are captured as R-5 to R-8.

| ID | Refinement | Source |
|---|---|---|
| R-1 | The game runs entirely client-side in a modern desktop browser. No install, plugin, account or server-side logic. | Derived from "playable directly in the browser" |
| R-2 | The 3D scene is seen from the player's own eyes (first person), inside a single enclosed arena. | Derived from "3D first-person … in an arena" |
| R-3 | Exactly one computer-controlled opponent (a bot) that moves and shoots back. | Derived from "one computer-controlled opponent" |
| R-4 | Arrow keys move the player. Spacebar fires. | Verbatim controls |
| R-5 | Up/Down arrows move forward/back. Left/Right arrows turn the view. Keyboard only, no mouse aiming. | Q-1 answer |
| R-6 | One life each with a health bar. The first to reach zero health loses. A result screen offers a restart. | Q-2 answer |
| R-7 | Geometric visuals with no external art assets. Simple generated sound effects with a mute option. | Q-3 answer |
| R-8 | Runs locally only. Public deployment is out of scope for this change. | Q-4 answer |
| R-9 | One fixed difficulty level. The opponent is challenging but beatable. | Q-5 answer at G1 |
| R-10 | Visually engaging and responsive (smooth frame rate, adapts to the window size). | Product owner at G1 |
| R-11 | Easy for workshop participants to run with minimal setup. Clear on-screen controls. | Product owner at G1 |
| R-12 | Browser-based and lightweight implementation. | Product owner at G1 |

## 2. Problem and opportunity

There is no product yet. This intent establishes the first product: a small, self-contained game that is easy to try (open a page and play). It also gives the workshop a concrete, demonstrable result of the AI-native SDLC.

## 3. Desired outcome

Someone opens the site in a desktop browser and, within seconds and without instructions beyond what's on screen, plays a complete 1-vs-1 match against a bot. The match can be won or lost, and it can be replayed.

## 4. Users and stakeholders

| Who | Need or interest |
|---|---|
| Player (casual, desktop browser) | Quick, understandable, fun match with keyboard-only controls |
| Product owner (originator) | A working, demonstrable game delivered through the documented lifecycle |
| Workshop participants | Readable artifacts, checkpoints and comparable history |

## 5. Scope

**In scope**
- A web page that hosts the game and explains the controls
- A 3D first-person view inside one arena with walls and some cover
- Player movement with the arrow keys and shooting with the spacebar
- One bot opponent that moves, pursues or evades, and shoots at the player
- Health and damage for both sides, and a win/lose result with a restart option
- Simple generated sound effects with a mute toggle
- Instructions for running it locally

**Out of scope (explicitly not in this change)**
- Multiplayer or any networking
- Accounts, persistence, leaderboards or analytics
- Multiple levels, weapons or opponents
- Mobile or touch controls, and gamepad support
- Public deployment or hosting (Q-4: local only; could become a later change)

## 6. Constraints

- Runs in current desktop versions of Chrome, Edge and Firefox
- Keyboard-only play must work (arrow keys and spacebar), per the intent
- No secrets, no personal data and no external services
- The stack is not chosen yet; it will be decided at the plan stage and recorded in an ADR
- Must follow `.claude/rules/engineering.md` (simplicity, accessibility where it applies, `src/` and `tests/` layout)

## 7. Assumptions

| ID | Assumption | Confidence | How we will confirm it |
|---|---|---|---|
| A-1 | Up/Down arrows move forward and back. Left/Right arrows turn (rotate the view), as in classic keyboard-only FPS games, because the intent gives no other aiming input. | High | Confirmed by Q-1 (R-5) |
| A-2 | A match is a single life each with a health bar, and the first to reach zero health loses. | High | Confirmed by Q-2 (R-6) |
| A-3 | Simple geometric visuals (no external art assets) are acceptable. | High | Confirmed by Q-3 (R-7) |
| A-4 | "Website" means a single static page that serves the game. | High | G1 review |
| A-5 | Desktop only. A phone is not a target. | High | G1 review |

## 8. Open questions

| ID | Question | Owner | Answer (human) |
|---|---|---|---|
| Q-1 | Controls: should Left/Right arrows **turn** the view (A-1) or **strafe** sideways? Is mouse aiming wanted in addition, or keyboard only? | Product owner | Turn the view. Keyboard only, no mouse. (2026-12-11) |
| Q-2 | Match rules: one life each (first to zero health loses), or first to N kills with respawns? | Product owner | One life each with a health bar; the first to zero loses; then a restart. (2026-12-11) |
| Q-3 | Look and feel: are simple geometric shapes and a minimal HUD acceptable, and is sound wanted? | Product owner | Geometric visuals, plus simple generated sound effects that can be muted. (2026-12-11) |
| Q-4 | Hosting: is running locally (a static page plus a local dev server) enough for this change, or should it be deployed publicly (e.g. GitHub Pages)? Deployment is a Tier 2 escalator and a separate approval. | Product owner | Local only. No deployment in this change. (2026-12-11) |
| Q-5 | Bot difficulty: one fixed, fair-but-beatable difficulty, or selectable levels? | Product owner | One fixed difficulty level, challenging but beatable. (G1, 2026-12-11) |

## 9. Success signals

- A first-time player can start and finish a match without help
- The bot is beatable but poses a real threat (the player can both win and lose)
- The game runs smoothly (≈60 fps) on a typical laptop in a current browser

## 10. Tier rationale

**Tier 2.** It is the first product and first release, and it introduces a new technology stack (3D rendering in the browser). Both are listed escalators in `docs/process/governance.md`. No networking, personal data or authentication is involved, so the human security review will be light. Public hosting was ruled out (Q-4), so the deployment escalator does not apply.

---

## Gate G1 — Intent accepted

- [x] Open questions answered or consciously deferred
- [x] Tier agreed

**Decision:** Accepted (Tier 2 approved)
**By:** Muhammad Arbab, product owner · **Date:** 2026-12-11
**Notes:** Refinements R-1 to R-8 accepted. At G1 the product owner added R-9 (one fixed difficulty, challenging but beatable), R-10 (visually engaging, responsive), R-11 (easy to run, clear on-screen controls) and R-12 (browser-based, lightweight). §1 is unchanged.

<!-- Claude records a decision here only when a human has explicitly given it in the conversation. Silence is not approval. -->

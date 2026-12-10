# The delivery lifecycle

> **Provenance.** The stage names (Plan → Design → Build → Test → Deploy → Maintain) and the `intent.md → spec.md → plan.md` artifact chain follow Anthropic's *AI-native SDLC playbook*. The 15 numbered steps, the gate numbers (G1–G5), the skill names and the `record.md` / `verification.md` artifacts are **this project's own conventions**. See `docs/research/anthropic-guidance.md`.

## Overview

```
 Intent ──G1──▶ Spec ──G2──▶ Plan ──G3──▶ Build ──▶ Verify ──G4──▶ Close ──G5──▶ Release
 /sdlc-intake   /sdlc-spec   /sdlc-plan   /sdlc-build  /sdlc-verify   /sdlc-close
   intent.md     spec.md      plan.md      code+tests   verification.md  global docs
   record.md ◀───────────── appended at every stage ──────────────────▶ record.md
```

Every stage **commits an artifact the next stage can read**, so the Git history is the audit trail. This idea comes directly from the playbook. Each gate is a human decision recorded in the artifact itself.

## The 15 steps, mapped to stages, skills and gates

| # | Step | Playbook stage | Skill | Human role | Gate |
|---|---|---|---|---|---|
| 1 | Understand the intent | Plan | `/sdlc-intake` | Originator explains | |
| 2 | Read relevant global context | Plan | `/sdlc-intake` | | |
| 3 | Identify missing information, assumptions, constraints | Plan | `/sdlc-intake` | Originator answers | |
| 4 | Create the feature-specific artifacts (`intent.md`, `record.md`) | Plan | `/sdlc-intake` | Product owner accepts the intent | **G1** |
| 5 | Develop the specification and acceptance criteria | Design | `/sdlc-spec` | Product owner interviewed | |
| 6 | Obtain human approval of the spec | Design | `/sdlc-spec` | Product owner decides | **G2** |
| 7 | Develop the implementation plan and success criteria | Build | `/sdlc-plan` | Architect or engineer shapes decisions | |
| 8 | Obtain approval before implementation | Build | `/sdlc-plan` | Engineer or tech lead decides | **G3** |
| 9 | Implement the approved scope | Build | `/sdlc-build` | Human starts the skill | |
| 10 | Generate and execute tests | Build / Test | `/sdlc-build` | | |
| 11 | Independent review and verification | Test | `/sdlc-verify` | | |
| 12 | Remediate accepted findings and retest | Test | `/sdlc-verify` | Human decides dispositions | **G4** |
| 13 | Record decisions, changes and verification evidence | Test / Deploy | `/sdlc-verify`, `/sdlc-close` | | |
| 14 | Update the relevant global project context | Maintain | `/sdlc-close` | | |
| 15 | Prepare for release or deployment | Deploy | `/sdlc-close` | Release approver decides | **G5** |

The playbook's **Maintain** stage closes the loop: issues found in operation (bugs, monitoring findings, deferred review findings in `docs/state/known-issues.md`) become **new intents**, and the cycle starts again.

## Gates

| Gate | Decision | Typical decider | Recorded in |
|---|---|---|---|
| G1 | The intent is worth pursuing and correctly understood | Product owner | `intent.md` |
| G2 | The spec and acceptance criteria are what we want | Product owner | `spec.md` |
| G3 | The plan is a sound way to build it; code may start | Engineer or tech lead (architect for Tier 2) | `plan.md` |
| G4 | The evidence is sufficient; residual risk is acceptable | Product owner with engineer or QA | `verification.md` |
| G5 | This specific release action may happen | Release approver or code owner | `record.md` |

Gate rules (our conventions):

- Claude records a decision only when a human explicitly gave it. Silence is not approval.
- One approval covers one gate or one outward action (push, PR, merge, tag, deploy).
- Running low on context never justifies skipping a gate. Write the continuation note in `record.md` and stop.
- Which gates apply depends on the tier. See `governance.md`.

## Working across conversations and sessions

Durable state lives **in the repository**, not in chat history:

- `docs/state/current-state.md` holds what the system is now. `record.md` holds where each change is.
- The **SessionStart hook** prints a short summary of the state and the active changes into every new, resumed, cleared or compacted session.
- `/sdlc-status` gives a full summary and recommends the next step.
- Claude Code's own `claude --continue` and `claude --resume` restore a conversation. Prefer a fresh session plus the repository's artifacts when the context has grown long. A clean context that reads `record.md` beats a bloated one.
- Use `/clear` between unrelated tasks, and delegate broad investigation to subagents so the main context stays focused.

## Adding features to an existing product

Each later feature or change request (for example "add a scoreboard", "add difficulty levels" or "add multiplayer support") gets **its own** folder (`changes/0002-...`, `changes/0003-...`) and goes through the same lifecycle at the tier it deserves. All of them share the same global context:

- They **read** `docs/product`, `docs/architecture`, `docs/state` and `.claude/rules` at intake and planning.
- They **write back** to that global context at close, so the next change sees an up-to-date picture.
- A change that contradicts an earlier decision supersedes the relevant ADR explicitly; it does not silently diverge from it.

## Workshop checkpoints (this repository only)

For the workshop, the human tags the delivery branch after each gate so participants can compare states: `checkpoint-intent`, `checkpoint-spec`, `checkpoint-plan`, `checkpoint-build`, `checkpoint-verify`, `workshop-complete`. Claude proposes the tag at the end of the corresponding stage and creates it only with approval. Tags are never moved or deleted. Normal projects use release tags instead.

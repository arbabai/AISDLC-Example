# Human and AI collaboration

> **Provenance.** Anthropic's playbook names human roles and checkpoints (originator, product owner, engineer, tech lead, code owner, release manager and others) and recommends a fresh-context verifier. The mapping of agile roles to Claude Code mechanisms below is **our own design**.

## Design principle: capabilities, not a cast of characters

We do **not** create one agent per role. In Claude Code, each mechanism has a cost and a purpose:

- **Standing instructions** (`CLAUDE.md`, `.claude/rules/`) are always in context and suit behaviour that applies everywhere.
- **Skills** (`.claude/skills/`) are procedures loaded only when needed, and suit stage-specific workflows.
- **Subagents** (`.claude/agents/`) run in a separate, fresh context with restricted tools. They suit work that must be **independent** of the main conversation or kept out of its context.

A role becomes a subagent only when independence or isolation adds real value. That is true for review and verification, and not for writing a spec.

## Role map

| Role | Human accountability (stays human) | AI capability | Mechanism |
|---|---|---|---|
| **Product manager** | Product direction, priorities, success metrics | Drafts intents from conversations; checks fit with the vision | `/sdlc-intake`, `docs/product/vision.md` |
| **Product owner** | Accepts intent (G1), approves spec (G2), accepts verification outcomes (G4), decides finding dispositions | Interviews to elicit requirements; writes testable acceptance criteria | `/sdlc-spec` |
| **Scrum master** | Team working agreements; removing impediments; deciding process changes | Keeps the flow visible: stage, next action, pending decisions; makes sure gates are not skipped | `/sdlc-status`, SessionStart hook, `record.md`, `CLAUDE.md` gate rules |
| **Architect** | Significant technical decisions (ADRs), Tier 2 plan approval | Explores options, proposes alternatives with trade-offs, drafts ADRs | `/sdlc-plan`, built-in `Explore` subagent, `docs/architecture/` |
| **Software engineer** | Approves the plan (G3), starts the build, owns the code | Implements the approved plan tests-first in small commits | `/sdlc-build`, `.claude/rules/engineering.md` |
| **QA engineer** | Test strategy adequacy; manual and exploratory testing; accepting residual risk | Designs the test strategy and AC traceability; writes automated tests | `plan.md` §5, `.claude/rules/testing.md` |
| **Independent reviewer** | Final code-owner review of the pull request | Reviews against intent, spec, ACs and `REVIEW.md` with fresh context, read-only | `independent-reviewer` subagent |
| **Verifier** | Accepting the evidence (G4) | Executes the checks and maps each AC to executed evidence; cannot edit | `verifier` subagent |
| **Release manager** | Approves each release action (G5) | Prepares the release notes, PR and tag proposal | `/sdlc-close` |

## Where human judgment remains essential

- **Deciding what is worth building:** value, priority and ethics. AI can draft intents; it cannot own outcomes.
- **Resolving ambiguity and trade-offs** that the repository cannot answer.
- **Accepting risk:** which findings to fix, accept or defer.
- **Authorising irreversible or outward-facing actions:** release, deploy, publish.
- **Changing the process or the harness itself:** a Tier 2 change, because it changes how every future change is governed.
- **Final accountability.** The playbook keeps human approval at production gates, and routes "anything the organization classes as higher risk" to a tech lead or architect. In this project, the agent prepares releases but never performs one without the human's explicit approval (G5).

---
name: sdlc-plan
description: Produce the implementation plan, test strategy and success criteria for a change with an approved spec, then stop for approval (gate G3) before any code is written. Use after /sdlc-spec, or when the user asks how a change will be built.
argument-hint: "[change number or folder, e.g. 0001]"
---

# Planning: from approved spec to approved plan

Change: $ARGUMENTS. If it is empty, use the active change, or ask.

## Preconditions

- `spec.md` G2 decision is **Approved**. For Tier 1, an approval of spec and plan together is acceptable. Otherwise stop.

## Steps

1. **Explore before deciding.** Read the spec, the architecture overview, the ADRs and `.claude/rules/`. Investigate the existing code read-only; for broad searches, delegate to the built-in `Explore` subagent so the main context stays focused. Do not edit source files in this stage.
2. **Make the technology and architecture decisions** the spec needs. For the first change in a new project, this includes the stack, the build tool and the test framework. Prefer the simplest option that meets the NFRs. Present real alternatives for significant choices and let the human decide. Draft an ADR (`docs/architecture/decisions/NNNN-title.md`, from `0000-adr-template.md`) for each significant, hard-to-reverse decision.
3. Copy `changes/_template/plan.md` into the change folder and fill it:
   - The work breakdown is small steps; each ends with a passing check and a commit.
   - The test strategy maps **every AC to at least one test**. Tests carry the AC ID in their name (for example `AC-2: rejects an empty name`) so the verifier can trace them.
   - List the commands to add to `scripts/quality-checks.json` (unit tests, lint, build). They become the project's single definition of "checks pass", used by the Stop hook and CI.
   - Fill in the success criteria, risks and rollback.
4. Update `record.md`: Current stage = Plan, Next action = "Human to approve plan (G3)".
5. **Stop at gate G3.** Summarise the approach, the key decisions with their alternatives, the steps, the test strategy and the risks. Ask for approval. Make it clear that no code will be written until the human approves and runs `/sdlc-build`.

## When the human responds

- **Approved:** fill the G3 block, set Status: Approved, update the gate history, commit the plan and any ADRs (`docs(NNNN): approve implementation plan`). Then tell the human to run `/sdlc-build NNNN`. Implementation is started by a human on purpose.

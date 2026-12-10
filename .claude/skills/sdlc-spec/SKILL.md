---
name: sdlc-spec
description: Develop the specification and testable acceptance criteria for a change whose intent is accepted, by interviewing the human, then stop for approval (gate G2). Use after /sdlc-intake, or when the user asks to write or revise a spec.
argument-hint: "[change number or folder, e.g. 0001]"
---

# Specification: from accepted intent to approved spec

Change: $ARGUMENTS. If it is empty, use the active change shown by the session context, or ask which one.

## Preconditions

- `changes/<id>/intent.md` exists and its G1 decision is **Accepted**. If not, stop and say what is missing.

## Steps

1. Read `intent.md`, `record.md` and the global context it references. Read `docs/architecture/overview.md` so the spec does not contradict existing decisions.
2. **Interview the human** until you could write the spec without guessing. Ask about user scenarios, edge cases, non-functional needs (performance, accessibility, platforms), data and security, and what is explicitly out of scope. Ask a few focused questions per turn, and offer sensible defaults they can simply accept.
3. Copy `changes/_template/spec.md` into the change folder and fill it:
   - Requirements get IDs (`FR-n`, `NFR-n`).
   - Every acceptance criterion (`AC-n`) is **testable**, written as Given/When/Then, and traces to at least one requirement. Every Must requirement has at least one AC.
   - Record each human answer in §10 with the date.
   - Do not choose a technology stack here unless the intent fixes one. That belongs to the plan.
4. **Tier 2 (optional for Tier 1):** delegate a spec review to the `independent-reviewer` subagent with review type `spec-review` and the change folder path. Summarise its findings in spec §11, resolve them with the human, and record the outcome.
5. Update `record.md`: Current stage = Spec, Next action = "Human to approve spec (G2)".
6. **Stop at gate G2.** Present a compact summary: scenarios, AC list, out-of-scope items and remaining open questions. Ask for approval.

## When the human responds

- **Approved:** fill the G2 block, set Status: Approved and Version 1.0, update the record's gate history, and commit (`docs(NNNN): approve specification`). Then suggest `/sdlc-plan NNNN`. For Tier 1 the human may approve the spec and plan together; in that case continue straight to planning and present both at G3.
- **Changes after approval:** bump the version, note the change and who agreed it in `record.md` under Deviations, and re-confirm with the human.

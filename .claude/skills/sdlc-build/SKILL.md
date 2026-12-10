---
name: sdlc-build
description: Implement an approved plan step by step with tests first, recording progress in record.md. Only a human starts this skill, which marks the move past gate G3.
argument-hint: "[change number or folder, e.g. 0001]"
disable-model-invocation: true
---

# Build: implement the approved scope

Change: $ARGUMENTS. If it is empty, use the active change, or ask.

## Preconditions (check them all; stop if any fails)

- `plan.md` G3 decision is **Approved**, and so is `spec.md` G2 (or both were approved together for Tier 1).
- You are on a working branch, not `main`. Check with `git branch --show-current`; if on `main`, ask the human which branch to use.
- Read `record.md` first. If a continuation note exists, resume from it instead of starting over.

## Rules while building

- **Implement only the approved scope.** If you discover that the spec or plan is wrong or incomplete, stop, explain, and get the human's agreement. Record it under Deviations in `record.md` before continuing.
- **Tests first.** For each plan step, write or extend the tests for its ACs (named with the AC ID), watch them fail for the right reason, then implement until they pass. For bug fixes, commit the failing test before the fix.
- Follow `.claude/rules/`. Do not weaken, skip or delete tests to make checks pass.
- On the first step, register the planned commands in `scripts/quality-checks.json` and add the app's CI job to `.github/workflows/ci.yml` as planned.
- After each step:
  1. Run `node scripts/run-checks.mjs` and confirm it passes.
  2. Commit with a message that names the change and step (`feat(NNNN): step 2 – <what>`).
  3. Append a row to the record's implementation log with the command and its actual result.
- Keep `record.md` Status current. If context runs low or the session must end, **write the continuation note** (done, in progress, next, gotchas) before stopping. Running out of context never justifies skipping a gate or a check.

## When all steps are done

1. Run the full checks once more and record the actual output summary.
2. Update `record.md`: Current stage = Verify, Next action = "Run /sdlc-verify".
3. Tell the human the build is complete and suggest `/sdlc-verify NNNN`. Do not claim the change is verified; that is the next stage's job, done independently.

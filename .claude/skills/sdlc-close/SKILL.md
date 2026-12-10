---
name: sdlc-close
description: Close a verified change. Records decisions and evidence, updates the global project context (current state, known issues, architecture, changelog), and prepares the release for human approval (gate G5). Only a human starts this skill.
argument-hint: "[change number or folder, e.g. 0001]"
disable-model-invocation: true
---

# Close: record, update global context, prepare release

Change: $ARGUMENTS. If it is empty, use the active change, or ask.

## Preconditions

- `verification.md` G4 decision is **Accepted**. If not, stop.

## Steps

1. **Complete the record.** In `record.md`, make sure the decisions log, the deviations, the gate history (with commit SHAs) and the release notes are complete. Set Current stage = Close.
2. **Update the global context** so the next change starts from the truth. Edit only what this change actually affected:
   - `docs/state/current-state.md`: what the system now does, how to run it, current version, and the date.
   - `docs/state/known-issues.md`: add deferred findings and limitations; remove items this change resolved.
   - `docs/architecture/overview.md`: components, data flow and the tech stack, if they changed. Link any new ADRs.
   - `docs/product/vision.md`: only if the product direction itself changed (the first change usually establishes it).
   - `CHANGELOG.md`: add the release notes under a new version or under "Unreleased".
   - `CLAUDE.md` "Project commands" section: build, test and run commands, once a stack exists. Keep CLAUDE.md under 200 lines.
   - `.claude/rules/`: add a rule only if this change revealed a convention Claude must follow and kept getting wrong.
3. Run `node scripts/run-checks.mjs` one final time and record the result.
4. Commit (`docs(NNNN): close change and update project context`).
5. **Prepare the release, and stop at gate G5.** Propose the release action that fits the project: push the branch, open a pull request (`gh pr create`), and/or tag a version. Show exactly what will happen. Do not push, merge, tag or deploy until the human approves that specific action; one approval covers one action.
6. After the human approves and the action succeeds, set the record's Current stage = Done and Next action = "None". Commit and push this as approved.

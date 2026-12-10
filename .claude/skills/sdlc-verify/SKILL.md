---
name: sdlc-verify
description: Independently review and verify a built change using the independent-reviewer and verifier subagents (fresh context, no edits), record the findings with evidence types, triage them with the human, remediate and re-verify (gate G4). Use after /sdlc-build, or when the user asks to review or verify a change.
argument-hint: "[change number or folder, e.g. 0001]"
---

# Verify: independent review, executed evidence, remediation

Change: $ARGUMENTS. If it is empty, use the active change, or ask.

## Steps

1. Make sure all build work is committed (`git status`). Note the commit SHA under review.
2. **Run both subagents in parallel, each with fresh context.** Give each only the change folder path, the SHA and the review type. Do **not** pass along your own opinion of the work, so their judgement is not anchored on yours.
   - `independent-reviewer` with review type `implementation-review`: intent alignment, spec compliance, AC coverage, test quality, correctness, security, scope changes, outstanding issues. Read-only by tool allowlist.
   - `verifier`: executes the checks and maps every AC to executed evidence. It cannot edit files (hook-enforced).
3. Copy `changes/_template/verification.md` into the change folder (if it is not there already) and record both reports **faithfully** in sections A and B. Keep each finding's evidence type exactly as reported. Do not upgrade Inspection or Inferred findings to Executed.
4. **Triage with the human.** Propose a disposition for each finding: Fix, Accept risk, Defer to backlog, or Reject (with a reason). The human decides; record their decision in section C.
5. **Remediate accepted findings.** Fix with tests first, commit (`fix(NNNN): R-n <what>`), and log it in `record.md`.
6. **Re-verify.** Run the `verifier` again on the new SHA (and the reviewer again if the fixes were substantial). Record the re-verification result for each fixed finding.
7. Add deferred findings to `docs/state/known-issues.md` with the change ID.
8. Update `record.md`: Current stage = Verify, Next action = "Human to accept verification (G4)".
9. **Stop at gate G4.** Summarise: ACs passed (Executed), manual checks outstanding, findings fixed, accepted or deferred, and residual risk. Ask the human to accept.

## When the human responds

- **Accepted:** fill the G4 block, update the gate history, and commit (`test(NNNN): record verification`). Suggest `/sdlc-close NNNN`.
- **Rework required:** return to remediation (step 5).

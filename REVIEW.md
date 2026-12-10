# Review criteria

Used by the `independent-reviewer` subagent and by human reviewers of pull requests. A single shared review standard is this project's convention, so that AI and human reviewers judge changes by the same criteria.

## What reviewers check

1. **Intent alignment:** the change achieves the accepted `intent.md` outcome.
2. **Spec compliance:** every Must requirement in `spec.md` is implemented; nothing unrequested was added.
3. **Acceptance criteria:** each AC has a test that would fail if the behaviour were wrong.
4. **Test quality:** meaningful assertions, edge and error cases from the spec, deterministic tests, no weakened or skipped tests.
5. **Correctness:** logic, state handling, boundaries, error paths.
6. **Security:** untrusted input handling, secrets, dependencies, permissions (see `.claude/rules/security.md`).
7. **Scope:** no changes outside the approved plan's file list without a recorded deviation.
8. **Maintainability:** follows `.claude/rules/engineering.md`; documentation updated with behaviour.
9. **Outstanding issues:** TODOs, known limitations and deferred work are recorded in the change's `record.md` or in `docs/state/known-issues.md`.

## Severity

| Severity | Meaning | Merge impact |
|---|---|---|
| **Must-fix** | Breaks an AC, a requirement or security; incorrect behaviour; missing test for a Must requirement; unapproved scope change | Blocks gate G4 until fixed, or until the human explicitly accepts the risk |
| **Should-fix** | Real weakness that does not break an AC: a missing edge-case test, confusing code, minor robustness gap | Fix now or defer to `known-issues.md`; the human decides |
| **Nit** | Optional polish | Never blocks |

## Evidence types

Every finding states how it is known: **Executed** (a command was run and observed), **Inspection** (code read), **Inferred** (reasoned, not observed) or **Manual check needed**.

## Out of scope for review

Pure style preferences that the formatter or linter would handle, and re-litigating decisions already approved at a gate. Raise those as questions, not findings.

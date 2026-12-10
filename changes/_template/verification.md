# Verification — <NNNN> <Change title>

> **Stage:** Test · **Gate:** G4 Verification accepted
> **Status:** In progress <!-- In progress | Findings open | Accepted -->
> **Reviewed revision:** <commit SHA>
> **Spec:** [spec.md](spec.md) v<x.y> · **Plan:** [plan.md](plan.md)

Every finding carries an **evidence type**:

- **Executed:** a command was actually run and its output observed.
- **Inspection:** found by reading code or artifacts, without running anything.
- **Inferred:** a reasoned conclusion that has not been directly observed.
- **Manual check needed:** cannot be verified by the agent; a human must check.

Never present an Inspection or Inferred finding as if it were Executed.

## A. Independent review (`independent-reviewer` subagent, fresh context, read-only)

**Run:** <date> · **Revision:** <SHA> · **Files not read:** <list or "none">

| ID | Severity | Area | Finding | Evidence type | Location |
|---|---|---|---|---|---|
| R-1 | Must-fix / Should-fix / Nit | Intent / Spec / AC / Tests / Correctness / Security / Scope | | Inspection | `path:line` |

**Scope check:** <changes outside the approved plan, or "none found">

## B. Verification (`verifier` subagent, fresh context, no edits)

**Run:** <date> · **Revision:** <SHA>

**Commands executed**

| Command | Exit code | Result summary (as printed) |
|---|---|---|
| | | |

**Acceptance criteria traceability**

| AC | Test or check | Evidence type | Result |
|---|---|---|---|
| AC-1 | | Executed | Pass / Fail / Not verified |

**Not verified and why:** <list>

## C. Disposition and remediation

The human decides the disposition of each finding. Claude proposes.

| Finding | Disposition (Fix / Accept risk / Defer to backlog / Reject) | Decided by | Fix commit | Re-verified (Executed?) |
|---|---|---|---|---|
| R-1 | | | | |

## D. Residual risk

<What remains unverified or accepted, and why that is acceptable.>

---

## Gate G4 — Verification accepted

- [ ] Every acceptance criterion is Pass (Executed) or explicitly accepted as a Manual check
- [ ] No open Must-fix findings
- [ ] Deferred findings are recorded in `docs/state/known-issues.md`

**Decision:** <Accepted | Rework required>
**By:** <name, role> · **Date:** <YYYY-MM-DD>

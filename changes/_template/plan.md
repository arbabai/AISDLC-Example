# Implementation plan — <NNNN> <Change title>

> **Stage:** Build (planning) · **Gate:** G3 Plan approved
> **Status:** Draft <!-- Draft | Approved | Superseded -->
> **Spec:** [spec.md](spec.md) (version <x.y>) · **Tier:** <0 | 1 | 2>
> **Author:** Claude Code (plan mode) · **Approver:** <engineer / tech lead>
> **Updated:** <YYYY-MM-DD>

## 1. Approach

<How the spec will be implemented, in a few paragraphs. Reference architecture decisions (ADRs) where relevant.>

## 2. Technology and architecture decisions

| Decision | Options considered | Choice and reason | ADR |
|---|---|---|---|
| | | | `docs/architecture/decisions/NNNN-...md` or n/a |

## 3. Files and components affected

| Path | Change (add / modify / delete) | Purpose |
|---|---|---|
| | | |

## 4. Work breakdown

Small, independently verifiable steps. Each step ends in a passing check and a commit.

| Step | Description | Acceptance criteria covered | Done when |
|---|---|---|---|
| 1 | | AC-1 | |

## 5. Test strategy

**Test levels**

| Level | What it covers | Tooling | Location |
|---|---|---|---|
| Unit | | | `tests/` |
| Integration / end-to-end | | | |
| Manual / exploratory | Only what cannot reasonably be automated | | |

**Acceptance criteria → tests (traceability)**

| AC | Test(s) that prove it | Type |
|---|---|---|
| AC-1 | | Automated / Manual |

**Quality checks to register** in `scripts/quality-checks.json` (they run in the Stop hook and in CI):

```json
[{ "name": "<e.g. unit tests>", "command": "<e.g. npm test>" }]
```

## 6. Success criteria (definition of done for this change)

- [ ] All acceptance criteria have passing evidence in `verification.md`
- [ ] `node scripts/run-checks.mjs` passes
- [ ] Independent review completed; all Must-fix findings resolved
- [ ] Global context updated (see `sdlc-close`)
- [ ] <change-specific criteria>

## 7. Risks and mitigations

| Risk | Likelihood | Impact | Mitigation |
|---|---|---|---|
| | | | |

## 8. Rollback

<How to undo this change if it fails after release (revert commit, feature flag, previous tag).>

## 9. Not being built

<Anything the reader might expect that this plan deliberately leaves out.>

---

## Gate G3 — Plan approved

- [ ] Every Must requirement and acceptance criterion is mapped to a step and a test
- [ ] Technology choices are justified (and recorded as ADRs where significant)
- [ ] Quality checks are defined

**Decision:** <Approved | Changes requested>
**By:** <name, role> · **Date:** <YYYY-MM-DD>
**Notes:**

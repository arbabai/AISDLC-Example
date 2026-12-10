---
paths:
  - "tests/**"
  - "src/**"
---

# Testing rules

- **Tests trace to acceptance criteria.** Name or describe each acceptance test with its AC ID, for example `AC-3: shows an error when the name is empty`, so the verifier can map evidence to criteria.
- **Red, then green.** Write the test, watch it fail for the expected reason, then implement. For bug fixes, commit the failing test before the fix.
- **Never weaken tests to get green.** Do not delete, skip, loosen or rewrite a test to make it pass unless the approved spec changed. If a test seems wrong, raise it with the human.
- Test behaviour through public interfaces, not implementation details. Cover edge and error cases from spec §7.
- Keep tests deterministic: no real network, clocks or randomness without control (inject or seed them).
- Every test command the plan defines must be registered in `scripts/quality-checks.json`, so the Stop hook, the verifier and CI all run the same checks.

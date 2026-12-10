# tests/

Automated tests. **Empty in the starter state.**

- The test framework is chosen in the first change's plan.
- Acceptance tests carry their acceptance-criterion ID in their name, for example `AC-1: ...`, so the `verifier` subagent can trace evidence back to the spec (see `.claude/rules/testing.md`).
- Every test command is registered in `scripts/quality-checks.json`, so local runs, the Stop hook, the verifier and CI all run the same checks.

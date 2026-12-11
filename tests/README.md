# tests/

Automated tests for Neon Arena, run by `npm test` (Vitest, Node environment: no browser or GPU, AC-33).

- Acceptance tests carry their acceptance-criterion ID in their name, for example `AC-17: ...`, so the `verifier` subagent can trace evidence back to `changes/0001-arena-fps/spec.md`.
- The balance tests (`balance.test.js`) run seeded duels through the real game `step()` (G3 refinement).
- `bundle-check.mjs` runs after `npm run build` (registered as `npm run check:bundle`).
- Every test command is registered in `scripts/quality-checks.json`, so local runs, the Stop hook, the verifier and CI all run the same checks.
- Criteria that need a person or a real browser (visuals, sound, performance, cross-browser) are scripted in `changes/0001-arena-fps/manual-checks.md`.

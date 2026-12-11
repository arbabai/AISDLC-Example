# ADR-0001: Browser stack: plain JavaScript, Three.js, Vite and Vitest

- **Status:** Accepted (G3, 2026-12-11) <!-- Proposed | Accepted | Superseded by ADR-XXXX -->
- **Date:** 2026-12-11
- **Change:** `changes/0001-arena-fps/`
- **Deciders:** Muhammad Arbab, product owner and tech lead (Claude Code proposed)

## Context

The first product is a 3D first-person shooter that runs entirely in the browser (spec FR-1, FR-2). It must be smooth (NFR-1: average ≥ 55 fps, p95 frame time ≤ 25 ms), lightweight (NFR-7: under 1 MB served, no external requests at runtime), easy for workshop participants to start (NFR-6: at most two commands), and testable without a browser or GPU (NFR-9). The product owner asked for minimal engineering complexity (spec D-5). Workshop participants have Node.js available, because the repository's harness already requires it (`scripts/*.mjs`).

## Options considered

| Option | Pros | Cons |
|---|---|---|
| A. **Three.js + Vite + Vitest, plain JavaScript (ES modules)** | Three.js is the most widely used WebGL library, with simple scene, lighting, shadow and camera APIs. Vite gives a one-command dev server and a small, tree-shaken production build. Vitest runs the same ES modules headless with no extra configuration. Plain JS means no compile step to learn | npm dependencies (three, plus vite and vitest for development only). Three.js adds roughly 0.5 MB minified, to be measured against AC-29 |
| B. Raw WebGL2, no dependencies, served as static files | Smallest download; no build | Far more code (shaders, matrices, lighting, shadows) and much more risk to "visually engaging" and to the schedule. Against D-5 |
| C. Babylon.js | Full game engine, physics plugins | Much larger bundle (risks NFR-7). More engine than a single arena needs |
| D. TypeScript instead of plain JS | Type safety | Extra configuration and concepts for workshop readers. The game is small enough for JSDoc comments and tests to keep it correct |
| E. Three.js from a CDN with no build | Zero install | Violates NFR-7 (external request at runtime). No headless test runner without extra tooling |

## Decision

**Option A.** Plain JavaScript ES modules, **three** as the only runtime dependency, **vite** (dev server and production build) and **vitest** (unit tests in Node) as the only development dependencies. Exact versions are pinned by `package-lock.json`. At the plan date the latest releases are three 0.187.x, vite 8.x and vitest 5.x, and vitest needs Node ≥ 22.12, so the documented prerequisite is **Node.js 22 LTS or newer**.

Participants run `npm ci` and `npm start` (NFR-6; `npm ci` gives a reproducible install from the lockfile, G3 refinement). `npm start` serves the game locally via Vite. No linter or formatter is added; the code follows a consistent hand style and the review checks readability (D-5, fewer dependencies). This can be revisited in a later change.

## Consequences

- Easier: fast iteration, a familiar stack, a headless test runner that shares the game modules, and a small production build.
- Harder or riskier: one runtime dependency to keep updated. Three.js's API occasionally changes between releases, which the lockfile pinning mitigates.
- Follow-up: CI must run `npm ci` before the checks. `CLAUDE.md` "Project commands", the README and `docs/state/current-state.md` must document the commands.

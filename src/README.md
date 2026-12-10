# src/

Application source code. **Empty in the starter state.**

The technology stack is chosen deliberately in the first change's implementation plan (`/sdlc-plan`), recorded as an ADR in `docs/architecture/decisions/`, and summarised in `docs/architecture/overview.md`. Build configuration (for example `package.json` or `pyproject.toml`) goes at the repository root, unless that ADR records a different stack-conventional layout.

Code is written only through `/sdlc-build`, after the plan is approved at gate G3, or as a Tier 0 quick change.

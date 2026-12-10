# Engineering standards

These apply to all code in this repository, whatever stack the first approved plan selects.

- **Simplicity first.** Choose the simplest design that meets the approved spec. Add no speculative abstractions, configuration or features "for later".
- **Small, verifiable steps.** Each plan step leaves the system working, with passing checks, and is committed separately with a message naming the change (`feat(0001): ...`).
- **Readable code.** Use clear names, small functions and comments that explain *why*, not *what*. Follow the formatter and linter the plan selects; do not hand-format against them.
- **Dependencies.** Add a dependency only when the plan names it or the human agrees. Prefer well-maintained, widely used packages, and pin versions through the lockfile.
- **Configuration and secrets.** Never hard-code secrets, tokens or personal data. Read them from environment variables, document them in `.env.example` (names only, no values), and keep `.env` gitignored.
- **Errors.** Handle expected failures explicitly and show users helpful messages. Do not swallow exceptions silently.
- **Accessibility and usability.** User interfaces must be keyboard-operable, have sufficient contrast and work at common screen sizes, unless the spec says otherwise.
- **Docs travel with code.** When behaviour, commands or architecture change, update `docs/state/current-state.md`, `docs/architecture/overview.md` or `CLAUDE.md` "Project commands" in the same change.
- **Source layout.** Application code lives in `src/`, tests in `tests/`, and build configuration at the repository root, unless an ADR records a different, stack-conventional layout.

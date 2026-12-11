# Known issues and outstanding work

> Global, living document. Deferred review findings, known limitations and follow-up ideas go here with the change ID that produced them. Items that need delivery become new intents (`/sdlc-intake`), which is the playbook's Maintain → Plan loop.

## Known issues

| ID | Description | Severity | Source (change / finding) | Status |
|---|---|---|---|---|
| KI-1 | Firefox not tested (not installed on the build machine); AC-28 compatibility unverified for Firefox | Medium | 0001 / VF-5 | Deferred (product owner, 2026-12-11) — outstanding |

## Outstanding work and follow-ups

| ID | Description | Suggested tier | Source | Status |
|---|---|---|---|---|
| – | None yet | | | |

## Technical debt

| ID | Description | Impact | Source | Status |
|---|---|---|---|---|
| TD-1 | `src/render/scene.js` repeats the bot body base height with literals; the hover bob reaches `BOT.height` with zero margin. Reuse the constants from `buildBot()` | Low: a future model change could let the bot show over cover again (BV-1) | 0001 / VF3-1 | Deferred (product owner, 2026-12-11) — outstanding |
| TD-2 | Browser wiring in `src/main.js` (blur/visibility pause, flash limiters after restart) has no automated test; covered only by manual checks | Low | 0001 / VF-4, VF3-2 | Deferred (product owner, 2026-12-11) — outstanding |

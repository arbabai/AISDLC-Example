---
name: sdlc-status
description: Summarise where delivery stands. Covers the active changes, their stage, pending human decisions, the last verification evidence and the next action. Use when resuming work in a new conversation or when the user asks what's next.
argument-hint: "[optional change number]"
allowed-tools: Read Grep Glob Bash(git status *) Bash(git log *) Bash(git branch --show-current)
---

# Status: where are we?

Scope: $ARGUMENTS. If it is empty, cover all changes.

1. Read `docs/state/current-state.md` and `docs/state/known-issues.md`.
2. For each `changes/NNNN-*` folder (skip `_template`), read `record.md` (Status table, gate history, continuation note) and the Status line of each artifact.
3. Check `git branch --show-current`, `git status --short` and the last few commits (`git log --oneline -10`).
4. Report concisely:

```
Branch: <name> · Uncommitted changes: <yes/no>
| Change | Tier | Stage | Last gate passed | Waiting on | Next action |
Pending human decisions: <list>
Continuation notes: <key points, if any>
Recommended next step: <one action, with the skill to run>
```

Do not change any files. If the artifacts and git history disagree (for example, a gate is marked approved but nothing was committed), point out the inconsistency instead of guessing.

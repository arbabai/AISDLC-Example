# Proportional governance: change tiers

> **Provenance.** This tier model, its escalators and the gate numbering are **our own practical adaptation**. Anthropic does not prescribe tiers. It is informed by the playbook, which routes "anything the organization classes as higher risk" to a tech lead or architect and makes auto-accept the default only for routine work with a small blast radius and code the tests already cover. It is also informed by Anthropic's description of securing its own SDLC, which reserves strict human review for regulated and critical code. See `docs/research/anthropic-guidance.md`.

The amount of process should match the **risk** of a change, not its size. A one-line change to authentication is riskier than a 200-line UI tweak.

## Tiers

| | **Tier 0: Quick change** | **Tier 1: Standard change** | **Tier 2: High-impact change** |
|---|---|---|---|
| **Examples** | Typo, copy text, docs, comment, formatting, obvious bug fix with clear reproduction, dependency patch | New feature or behaviour change inside the existing architecture, e.g. "add a scoreboard", "add difficulty levels" | A new product or first release, new architecture or stack, anything matching an escalator below, e.g. "add multiplayer support" |
| **Change folder** | None | `changes/NNNN-slug/` | `changes/NNNN-slug/` |
| **Artifacts** | Commit message with the evidence | `intent.md` (short), `spec.md`, `plan.md`, `record.md`, `verification.md` | All five in full, plus ADRs for significant decisions |
| **Human gates** | Human reviews the diff and commit | G1 is light (can be accepted in one line); G2 and G3 may be approved **together**; G4; G5 | G1, G2, G3, G4, G5, each separately |
| **Spec review by subagent** | – | Optional | Required |
| **Verification** | Run the checks; show the output | `independent-reviewer` and `verifier` subagents | Both subagents, plus a human-led security review of the escalator areas |
| **Bug fixes** | Failing test first | Failing test first | Failing test first |

## Escalators: any of these makes a change Tier 2, regardless of size

- Authentication, authorisation, sessions
- Personal data, privacy, payments, or anything regulated
- Networking, multiplayer, real-time synchronisation, external APIs or integrations
- Data migrations or irreversible operations
- Deployment, infrastructure or CI/CD configuration
- **The agent harness itself:** `CLAUDE.md`, `.claude/` (rules, skills, agents, hooks, settings), `REVIEW.md`, `scripts/` checks
- New technology stack or a significant architectural change
- The human says so

**When unsure, choose the higher tier and state the reason.** The human can lower it at G1.

## Rules that apply at every tier

- Checks must pass (`node scripts/run-checks.mjs`) before anything is committed as done.
- Never claim something passes without executed evidence.
- Outward-facing actions (push, PR, merge, tag, release, deploy) need explicit human approval.
- History and checkpoint tags are never rewritten. A hook enforces this.

## What is enforced, and what is guidance

Following the playbook's point that skills and instructions are advisory, while a rule that must always hold needs a hook or a review step:

| Rule | Mechanism | Strength |
|---|---|---|
| No force-push or tag deletion/overwrite | `PreToolUse` hook (`guard-bash.mjs`) plus permission deny rules | Enforced (guard rail, not a sandbox) |
| No reading or editing `.env` and key files | Permission deny rules | Enforced |
| Ask before push, tag, PR, merge, release | Permission `ask` rules | Enforced |
| Reviewer cannot modify anything | Subagent `tools` allowlist (Read, Grep, Glob) | Enforced |
| Verifier cannot modify the implementation | `disallowedTools` plus a subagent-scoped `PreToolUse` hook | Enforced (guard rail) |
| Checks pass before Claude finishes a turn with code changes | `Stop` hook running `scripts/run-checks.mjs` | Enforced |
| Build starts only after G3 | `/sdlc-build` has `disable-model-invocation: true`, so only a human starts it | Partly enforced: Claude could still edit `src/` without the skill. A human review at G4 catches that. |
| Approvals are real, gates are not skipped, tier is right | `CLAUDE.md`, skills, `record.md` audit trail, human review | Guidance plus audit |

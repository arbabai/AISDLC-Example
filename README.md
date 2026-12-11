# AISDLC-Example

**An AI-native SDLC reference project for Claude Code.** You build the delivery environment first, then introduce the product intent.

## About this project

This repository is a practical AI-native SDLC example created for the workshop:

**Reimagining Delivery: Agile Delivery in the Agentic AI Era**
Regional Scrum Gathering Karachi 2026

By **Muhammad Arbab** · [BuildingAgenticAI.com](https://BuildingAgenticAI.com)

It shows how a software project can be set up so that an AI coding agent (Claude Code) takes a product intent through a disciplined delivery lifecycle:

**intent → specification → plan → build → independent verification → release**

Humans decide at each gate. The starter state (tag `workshop-start`) deliberately contains **no application**: only the delivery environment. The product is introduced later as an intent, and its whole journey is preserved in Git so you can inspect every intermediate artifact.

## Play the game: Neon Arena

The product built through this lifecycle is **Neon Arena**, a lightweight 3D first-person arena shooter that runs in the browser. You play against one computer-controlled bot, using only the keyboard.

**Prerequisites:** [Node.js](https://nodejs.org/) **22.12 or later** (check with `node --version`) and a current desktop Chrome, Edge or Firefox.

```bash
npm ci        # reproducible install from package-lock.json (three, vite, vitest)
npm start     # starts a local server and opens http://localhost:5173
```

If the browser does not open by itself, open the URL that `npm start` prints. Press **Enter** (or click **Start**) to play.

| Key | Action |
|---|---|
| <kbd>↑</kbd> <kbd>↓</kbd> | Move forward / back |
| <kbd>←</kbd> <kbd>→</kbd> | Turn left / right |
| <kbd>Space</kbd> | Fire (hold for automatic fire) |
| <kbd>R</kbd> | Reload (also automatic when the magazine is empty) |
| <kbd>Esc</kbd> / <kbd>P</kbd> | Pause and resume (the game also pauses when the tab loses focus) |
| <kbd>M</kbd> | Sound on / off |
| <kbd>Enter</kbd> | Start, resume, or play again |

Each side has 100 health and one life. Use cover, pick up the green crystals to heal, and remember that the bot needs a moment to react when it spots you.

**Other commands:**

| Command | What it does |
|---|---|
| `npm test` | Runs the automated tests (game rules, bot, balance, input, sound, safety) in Node, with no browser needed |
| `npm run build` | Builds the static game into `dist/` |
| `npm run preview` | Serves the built `dist/` locally |
| `npm run check:bundle` | Checks the build is under 1 MB and loads nothing from external hosts |
| `node scripts/run-checks.mjs` | Runs every registered check (harness, tests, build, bundle), the same as CI |

Add `?perf` to the URL (for example `http://localhost:5173/?perf`) to show a frame-rate readout with the average fps and the 95th-percentile frame time.

## Learning objectives

After exploring this repository you should be able to explain and reuse:

| Topic | What to look at |
|---|---|
| **AI-native SDLC:** a lifecycle where agents do much of the work and humans keep the decisions | `docs/process/lifecycle.md` |
| **Agentic engineering:** structuring work so an agent can plan, build and check itself in small, verifiable steps | `.claude/skills/`, `scripts/run-checks.mjs` |
| **Persistent project context:** durable knowledge in the repository instead of in chat history | `CLAUDE.md`, `docs/`, `.claude/rules/` |
| **Specification-driven development:** intent → spec with testable acceptance criteria → plan → code | `changes/_template/` |
| **Agent harnesses:** instructions, skills, subagents, hooks and permissions working together | `docs/process/harness.md`, `.claude/` |
| **Human–agent collaboration:** which roles become instructions, skills or subagents, and what stays human | `docs/process/collaboration.md` |
| **Testing and verification:** executed evidence vs. inspection, and fresh-context independent review | `.claude/agents/`, `REVIEW.md` |
| **Managing features and change requests:** proportional governance by risk tier; one folder per change sharing global context | `docs/process/governance.md`, `changes/` |

## Repository structure

```text
AISDLC-Example/
├── README.md                     You are here
├── CLAUDE.md                     ★ Project instructions; Claude Code loads them in every session
├── REVIEW.md                     ★ Review criteria and severities (AI and human reviewers)
├── CHANGELOG.md                  ↻ Release notes, updated when a change closes
├── LICENSE                       MIT
│
├── .claude/                      ⚙ Agent harness (reusable capabilities)
│   ├── settings.json               Permissions (allow / ask / deny) and hook registration
│   ├── rules/                      Modular instructions
│   │   ├── engineering.md            always loaded
│   │   ├── security.md               always loaded
│   │   ├── testing.md                loaded when working in src/ or tests/
│   │   └── change-artifacts.md       loaded when working in changes/
│   ├── skills/                     Lifecycle procedures, invoked as /sdlc-*
│   │   ├── sdlc-intake/  sdlc-spec/  sdlc-plan/  sdlc-build/
│   │   └── sdlc-verify/  sdlc-close/  sdlc-status/
│   ├── agents/                     Subagents with fresh context
│   │   ├── independent-reviewer.md   read-only review against intent, spec and ACs
│   │   └── verifier.md               runs the checks, maps ACs to executed evidence, cannot edit
│   └── hooks/                      Deterministic guard rails
│       ├── session-context.mjs       injects current state and active changes at session start
│       └── guard-bash.mjs            protects Git history and tags; read-only guard for the verifier
│
├── docs/                         ★ Global project context (shared by all changes)
│   ├── research/anthropic-guidance.md   What Anthropic recommends, with sources, vs. our adaptations
│   ├── process/                    How we deliver (our conventions)
│   │   ├── lifecycle.md              15 steps, stages, gates, sessions, checkpoints
│   │   ├── governance.md             Tier 0/1/2, escalators, enforced vs. guidance
│   │   ├── collaboration.md          Roles → instructions / skills / subagents / humans
│   │   └── harness.md                Every harness component explained; MCP and CI notes
│   ├── product/vision.md           ↻ Product vision (set by the first intent)
│   ├── architecture/               ↻ Architecture overview and ADRs
│   │   ├── overview.md
│   │   └── decisions/0000-adr-template.md
│   └── state/                      ↻ Living state
│       ├── current-state.md          What the system does now
│       └── known-issues.md           Known issues, outstanding work, tech debt
│
├── changes/                      ◆ Feature-specific context: one folder per change
│   └── _template/                  intent · spec · plan · record · verification
│       (later: 0001-<first-intent>/, 0002-<next-feature>/, …)
│
├── src/                          ◆ Application source: Neon Arena (game rules in src/game/, view in src/render/)
├── tests/                        ◆ Automated tests, named by acceptance-criterion ID
├── scripts/                      ⚙ Stack-independent checks
│   ├── run-checks.mjs              Single definition of "checks pass"
│   ├── quality-checks.json         Registered check commands (filled by the first plan)
│   └── validate-harness.mjs        Validates the harness itself and scans for secrets
└── .github/workflows/ci.yml      ⚙ CI runs the same checks
```

**Legend:**

| Mark | Meaning |
|---|---|
| ★ | Global, long-lived context |
| ↻ | Global, updated as the application evolves (at the close of each change) |
| ◆ | Created per feature or during delivery |
| ⚙ | Reusable agent and engineering capabilities |

- **Global files** describe the whole project and are read by every change: `CLAUDE.md`, `REVIEW.md`, `docs/`, `.claude/rules/`.
- **Feature artifacts** belong to one change: `changes/NNNN-slug/{intent,spec,plan,record,verification}.md`. Future requests such as *"add a scoreboard"*, *"add difficulty levels"* or *"add multiplayer support"* each get their own folder, at the tier their risk deserves.
- **Reusable capabilities** live in `.claude/` (skills, subagents, hooks, settings) and `scripts/`. You can copy them into your own projects.
- **Updated as the application evolves:** `docs/state/`, `docs/architecture/`, `docs/product/vision.md`, `CHANGELOG.md`, and the "Project commands" section of `CLAUDE.md`.

## Getting started

### Prerequisites

- [Claude Code](https://code.claude.com/docs/en/overview) (validated with v2.1.341)
- Git
- Node.js on your `PATH`: 18 or later for the hooks and check scripts (dependency-free, on Windows, macOS and Linux), and **22.12 or later** to run and test the game

### 1. Clone and open in Claude Code

```bash
git clone https://github.com/arbabai/AISDLC-Example.git
cd AISDLC-Example
git checkout workshop-start      # the starter state (or stay on main)
claude
```

When Claude Code asks whether to trust the folder, read `.claude/settings.json` first, then accept. Trusting the folder enables the project's permissions and hooks.

### 2. Understand the initial structure

Check the setup with `node scripts/run-checks.mjs`. Inside Claude Code, these commands show what is loaded:

| Command | Shows |
|---|---|
| `/context` | What is loaded into context |
| `/agents` | The two subagents |
| `/hooks` | The registered hooks |
| `/` | The `sdlc-*` skills |

Then ask:

> **Read the project instructions and explain how we will take a new product intent through the AI-native SDLC. Do not start implementation yet.**

### 3. Start a new product intent

Create a working branch, then describe what you want built in your own words:

```bash
git switch -c my-delivery
```

> /sdlc-intake I want to build … (describe the product, who it is for, and why)

Claude classifies the tier, asks clarifying questions, creates `changes/0001-…/` and drafts `intent.md`. Then it **stops for your decision**.

### 4. Follow the lifecycle

| You say or run | Claude does | You decide |
|---|---|---|
| `/sdlc-intake …` | Drafts the intent and asks questions | **G1** Accept the intent |
| `/sdlc-spec 0001` | Interviews you, writes spec and acceptance criteria | **G2** Approve the spec |
| `/sdlc-plan 0001` | Explores, proposes stack and design, plans the tests | **G3** Approve the plan |
| `/sdlc-build 0001` (only you can start it) | Implements tests-first, one commit per step | – |
| `/sdlc-verify 0001` | Runs the independent reviewer and verifier, records evidence | **G4** Accept the verification |
| `/sdlc-close 0001` (only you can start it) | Updates global docs, proposes the release | **G5** Approve the release |

Small changes (Tier 0) skip all of this. Just ask, and Claude fixes, tests and shows evidence. See `docs/process/governance.md`.

### 5. Resume work in a new conversation

Everything needed to resume is in the repository. Start a fresh `claude` session: the SessionStart hook shows the current state and active changes automatically. Then run:

> /sdlc-status

Claude reads the change's `record.md` (including its continuation note) and recommends the next step. You can also reopen a previous conversation with `claude --continue` or `claude --resume`, but a fresh session that reads the artifacts is often better than a long, crowded one.

### 6. Reuse it for your own project

Copy `CLAUDE.md`, `REVIEW.md`, `.claude/`, `docs/process/`, `changes/_template/` and `scripts/` into your repository. Then adapt the tiers, gates and rules to your context.

## Workshop checkpoints

The repository progressively demonstrates the full delivery lifecycle. The starter lives on `main`; the delivery happens on the `workshop-delivery` branch, with a tag after each stage, so you can compare any two states (for example `git diff workshop-start checkpoint-spec`).

| Tag | State | Status |
|---|---|---|
| `workshop-start` | Delivery environment only: harness, templates, research, docs; no product | ✅ **Available** |
| `checkpoint-intent` | First product intent accepted (`intent.md`) | ✅ **Available** |
| `checkpoint-spec` | Specification and acceptance criteria approved (`spec.md`) | ✅ **Available** |
| `checkpoint-plan` | Implementation plan, test strategy and ADRs approved (`plan.md`) | ✅ **Available** |
| `checkpoint-build` | Implementation and tests complete | ⏳ Planned |
| `checkpoint-verify` | Independent review and verification recorded (`verification.md`) | ⏳ Planned |
| `workshop-complete` | Global context updated; completed application | ⏳ Planned |

Checkpoint tags are permanent. They are never moved or deleted, and a hook enforces this.

## References

**Official Anthropic sources** (full list with dates and implications in [`docs/research/anthropic-guidance.md`](docs/research/anthropic-guidance.md)):

- [The AI-native SDLC playbook](https://claude.com/resources/articles/the-ai-native-sdlc-playbook) (Aug 2026)
- [Claude Code best practices](https://code.claude.com/docs/en/best-practices)
- [Memory and CLAUDE.md](https://code.claude.com/docs/en/memory) · [Skills](https://code.claude.com/docs/en/skills) · [Subagents](https://code.claude.com/docs/en/sub-agents) · [Hooks](https://code.claude.com/docs/en/hooks) · [Settings](https://code.claude.com/docs/en/settings) · [Permissions](https://code.claude.com/docs/en/permissions) · [MCP](https://code.claude.com/docs/en/mcp) · [Security](https://code.claude.com/docs/en/security) · [Sessions](https://code.claude.com/docs/en/sessions)
- [Effective harnesses for long-running agents](https://www.anthropic.com/engineering/effective-harnesses-for-long-running-agents)
- [Effective context engineering for AI agents](https://www.anthropic.com/engineering/effective-context-engineering-for-ai-agents)
- [Equipping agents for the real world with Agent Skills](https://www.anthropic.com/engineering/equipping-agents-for-the-real-world-with-agent-skills)
- [Building effective agents](https://www.anthropic.com/engineering/building-effective-agents)

**What comes from Anthropic and what is ours.** The stage model (Plan, Design, Build, Test, Deploy, Maintain), the `intent.md → spec.md → plan.md` artifact chain, short `CLAUDE.md`, skills, fresh-context subagents, hooks for rules that must always hold, and verification by executed checks are Anthropic recommendations.

These are **our own practical adaptations**:

- The folder layout (`docs/`, `changes/NNNN-slug/`)
- The `record.md` and `verification.md` artifacts
- Risk tiers 0/1/2 with escalators
- Gate numbers G1–G5
- Evidence-type labels
- The `REVIEW.md` severity scale
- AC-ID test naming
- The `sdlc-*` skill set
- The role mapping
- The workshop checkpoint tags

Anthropic does not prescribe them. Adapt them freely.

## License

[MIT](LICENSE)

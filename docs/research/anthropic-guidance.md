# Research: Anthropic guidance behind this project

> **Researched:** 2026-12-11 against Claude Code **v2.1.341**.
> **Method:** we read official Anthropic pages directly. Key playbook statements were re-checked against the live page text. Quotes marked ✔ were verified verbatim; everything else is paraphrased.
> **Convention used throughout:** 🅐 = an official Anthropic recommendation · 🅞 = **our own** practical convention or adaptation.
> The Claude Code documentation pages show no publication dates. They change often, so cite them as "accessed 2026-12-11".

## 1. Sources

| # | Source | URL | Date |
|---|---|---|---|
| S1 | **The AI-native SDLC playbook** (Louis Claxton) | https://claude.com/resources/articles/the-ai-native-sdlc-playbook | 2026-08-21 |
| S2 | Best practices for Claude Code (docs) | https://code.claude.com/docs/en/best-practices | accessed 2026-12-11 |
| S3 | Memory and CLAUDE.md (docs) | https://code.claude.com/docs/en/memory | accessed 2026-12-11 |
| S4 | Skills (docs) | https://code.claude.com/docs/en/skills | accessed 2026-12-11 |
| S5 | Subagents (docs) | https://code.claude.com/docs/en/sub-agents | accessed 2026-12-11 |
| S6 | Hooks reference and guide (docs) | https://code.claude.com/docs/en/hooks · https://code.claude.com/docs/en/hooks-guide | accessed 2026-12-11 |
| S7 | Settings and permissions (docs) | https://code.claude.com/docs/en/settings · https://code.claude.com/docs/en/permissions | accessed 2026-12-11 |
| S8 | MCP (docs) | https://code.claude.com/docs/en/mcp | accessed 2026-12-11 |
| S9 | Security (docs) | https://code.claude.com/docs/en/security | accessed 2026-12-11 |
| S10 | Sessions (docs) | https://code.claude.com/docs/en/sessions | accessed 2026-12-11 |
| S11 | Headless mode and GitHub Actions (docs) | https://code.claude.com/docs/en/headless · https://code.claude.com/docs/en/github-actions | accessed 2026-12-11 |
| S12 | Effective harnesses for long-running agents | https://www.anthropic.com/engineering/effective-harnesses-for-long-running-agents | 2025-11-26 |
| S13 | Effective context engineering for AI agents | https://www.anthropic.com/engineering/effective-context-engineering-for-ai-agents | 2025-09-29 |
| S14 | Equipping agents for the real world with Agent Skills | https://www.anthropic.com/engineering/equipping-agents-for-the-real-world-with-agent-skills | 2025-10-16 |
| S15 | Building effective agents | https://www.anthropic.com/engineering/building-effective-agents | 2024-12-19 |
| S16 | How Anthropic secures its AI-native software development lifecycle | https://claude.com/blog/how-anthropic-secures-its-ai-native-software-development-lifecycle | 2026-07-21 |
| S17 | Beyond permission prompts: Claude Code sandboxing | https://www.anthropic.com/engineering/claude-code-sandboxing | 2025-10-20 |
| S18 | How Anthropic teams use Claude Code | https://claude.com/blog/how-anthropic-teams-use-claude-code | 2025-07-24 |

## 2. Official recommendations and what they mean here

### 2.1 The AI-native SDLC (S1)

| 🅐 Recommendation | Implication for this repository |
|---|---|
| Six non-linear stages: **Plan, Design, Build, Test, Deploy, Maintain** ✔ | Our lifecycle maps every step to these stages (`docs/process/lifecycle.md`). |
| The originator brainstorms with Claude and writes the result as **`intent.md`** ✔; the product owner "reviews and corrects the agent-written `intent.md` before it is committed" ✔ | `/sdlc-intake` drafts `intent.md`; gate G1 is the product owner's acceptance. |
| The Design stage produces **`spec.md`**, committed "alongside `intent.md`" ✔ | `/sdlc-spec`; gate G2. |
| Engineers start sessions in **plan mode**; "the approved version is committed as `plan.md`" before code is written ✔ | `/sdlc-plan` explores read-only and writes `plan.md`; gate G3 precedes `/sdlc-build`. |
| "**Every stage commits an artifact the next stage can read.**" ✔ Git history is the audit trail. | Each gate ends with a commit; the change folder holds the chain. |
| CLAUDE.md: "Keep it under a page, because Claude reads all of it at the start of a session" ✔, and changes are reviewed like code ✔ | `CLAUDE.md` is short and points elsewhere; harness changes are Tier 2. |
| "A skill is a control, though an advisory one." "A policy that must always hold needs something deterministic behind the skill." ✔ | Critical rules are hooks or permissions; see the enforcement table in `governance.md`. |
| A **verifier subagent** runs the app and checks behaviour, with its own context window and tool limits | `verifier` subagent. |
| Hooks can block edits to protected paths | `guard-bash.mjs` protects Git history and tags. |
| Auto-accept becomes the default only for routine work with a small blast radius and code the tests already cover | Informs our Tier 0 / Tier 1 distinction. |
| "Anything the organization classes as higher risk goes to a tech lead or architect" ✔ | Informs Tier 2 and the architect's role at G3. |
| Maintain: a breached control "is diagnosed and written back into the loop as a new `intent.md`" ✔ | `known-issues.md` items become new intents. |

### 2.2 Claude Code project configuration (S2–S11)

| 🅐 Recommendation | Implication |
|---|---|
| Project `CLAUDE.md` is loaded at the start of every session; target **under 200 lines**; include what Claude cannot infer (commands, gotchas, decisions); it is context, not enforcement (S2, S3) | `CLAUDE.md` is about 70 lines, holds the lifecycle map, non-negotiables and pointers. |
| Modular **`.claude/rules/*.md`**; rules with `paths:` frontmatter load only when matching files are touched (S3) | Two always-on rules (engineering, security) and two path-scoped rules (testing, change artifacts). |
| Subdirectory `CLAUDE.md` files load lazily; `@path` imports are supported, up to four hops (S3) | Not needed yet. A future `src/` sub-CLAUDE.md can hold stack-specific notes. |
| **Skills** live in `.claude/skills/<name>/SKILL.md` and load on demand. `.claude/commands/` still works but is merged into skills. `disable-model-invocation: true` means only the user can invoke the skill (S4, S14) | Stage procedures are skills. Build and close are user-only, so a human crosses those gates. |
| **Subagents** start with a fresh, isolated context and only their summary returns. A `tools` allowlist is enforced by Claude Code. `tools: Read, Grep, Glob, Bash` can still write files through Bash (S5) | The reviewer gets no Bash, so it is truly read-only. The verifier needs Bash, so it gets `disallowedTools` plus a scoped hook. |
| Best practice: a **writer/reviewer split with fresh context**, using a second session or a read-only reviewer subagent (S2) | `/sdlc-verify` delegates to both subagents and passes paths, not opinions. |
| **Give Claude a way to verify its work** (tests, builds, screenshots) and ask for evidence; a Stop hook can enforce checks (S2) | `scripts/run-checks.mjs` is the single definition of passing; a Stop hook runs it. |
| "Interview me" before writing a spec; then build in a fresh session (S2) | `/sdlc-spec` interviews the human. Sessions resume from repository artifacts. |
| **Hooks** are deterministic. Exit code 2 blocks `PreToolUse` and `Stop`; SessionStart stdout becomes context; `$CLAUDE_PROJECT_DIR` locates scripts; subagent frontmatter can scope hooks (S6) | Three hook uses: session context, history guard, Stop checks, plus the verifier's read-only guard. |
| **Permissions**: deny, then ask, then allow; Read and Edit rules use gitignore syntax; Bash prefix rules are **not** a security boundary (S7) | Deny rules for secrets and history rewrites, backed by a hook. Ask before push, tag, PR, release. |
| Project-scoped **`.mcp.json`** with env-var expansion; users approve project servers (S8) | Documented with an example but not configured, because no product needs one yet. |
| Security: the working-directory boundary is a prompt, not an OS boundary; sandboxing provides isolation; keep permission configs in version control (S9, S17) | Settings are committed. Docs say our guards are guard rails and point to `/sandbox`. |
| `claude --continue`, `claude --resume` and `/resume` restore conversations; durable cross-session state belongs in files and Git (S10) | SessionStart hook, `record.md` continuation notes, `/sdlc-status`. |
| `anthropics/claude-code-action` runs Claude in GitHub Actions (S11) | Documented but not enabled; it needs secrets. |

### 2.3 Engineering-blog guidance (S12–S18)

- **Long-running harnesses (S12):** use a progress file so each new session can catch up, keep a structured feature list that the agent must not silently edit, make incremental commits, and require end-to-end testing before marking a feature done. **Here:** `record.md` (progress and continuation), acceptance criteria with stable IDs, a commit per plan step, and the verifier's executed evidence.
- **Context engineering (S13):** context is finite and degrades as it grows; keep notes outside the context window; subagents return condensed summaries; load files just in time. **Here:** a lean `CLAUDE.md`, path-scoped rules, skills that load on demand, and subagents for exploration and review.
- **Agent Skills (S14):** progressive disclosure (metadata, then body, then linked files); audit skills from untrusted sources.
- **Building effective agents (S15):** use the simplest solution, add complexity only when it helps, use evaluator–optimizer patterns, and pause for humans at checkpoints. **Here:** one main agent plus two narrow subagents, not one agent per role.
- **Securing the AI-native SDLC (S16, read via summary):** least-privilege, single-purpose agent identities; narrow review agents in separate contexts; strict human review for regulated and critical code. **Here:** narrow reviewer and verifier, and Tier 2 escalators.
- **Teams (S18):** CLAUDE.md as shared context, autonomous loops with tests, TDD in security work.

## 3. What Anthropic does **not** prescribe

Anthropic leaves these open, so this project had to choose:

- Folder names and layout for global vs per-change documents
- Risk tiers, escalators, gate numbering, or who exactly signs which gate
- Artifacts beyond `intent.md`, `spec.md` and `plan.md`, such as a running record or a verification report
- Acceptance-criteria ID conventions and traceability format
- Evidence-type labels for findings
- A specific reviewer or verifier prompt, or a severity scale
- Which agile roles become skills, subagents or instructions
- How to tag workshop checkpoints

## 4. Our adaptations 🅞 and the reasoning behind them

| 🅞 Convention | Reasoning |
|---|---|
| `changes/NNNN-slug/` per change; `docs/` for global context; `changes/_template/` | Separates long-lived context from per-change context; numbered folders preserve order and can never collide. |
| Two extra artifacts: **`record.md`** (decisions, implementation log, gate history, continuation note) and **`verification.md`** (review findings plus executed evidence) | S12's progress-file idea, plus an explicit place for verification evidence. Five artifacts map one-to-one onto the workshop checkpoints. |
| **Tiers 0/1/2 with escalators** | Proportional governance: S1 reserves autonomy for low-risk work and escalates higher risk; we make that explicit and repeatable. |
| **Gates G1–G5**; "silence is not approval"; one approval per action | Makes S1's human checkpoints auditable inside the artifacts. |
| **Evidence types:** Executed, Inspection, Inferred, Manual check needed | Lets the reader distinguish tests actually run from reading code or reasoning. |
| `REVIEW.md` shared severity scale (Must-fix / Should-fix / Nit) | One standard for AI and human reviewers. |
| AC IDs in test names; failing test first for bugs | Mechanical traceability from spec to evidence; a familiar TDD discipline. |
| `scripts/run-checks.mjs` and `quality-checks.json` as the one definition of "passing" | Stack-independent now; the first plan registers real commands, and the Stop hook, verifier and CI all reuse it. |
| `/sdlc-build` and `/sdlc-close` are user-invoked only | The human performs the gate crossing. This is partial enforcement, documented honestly. |
| Skill names prefixed `sdlc-` | Groups them in the `/` menu and avoids clashes with built-in commands. |
| Workshop checkpoint tags | Educational comparison of states. It is not part of normal delivery. |

## 5. Comparison with our earlier AI-native SDLC projects

We compared this design with our earlier workshop and product repositories. Only generic patterns carried over:

- **Kept:** risk-based tiers with escalators, numbered gates, "silence is not approval", evidence-type labels, intent/spec/plan templates, AC-ID traceability, a hook-enforced read-only reviewer, and a Stop hook running checks.
- **Improved:** earlier reviewers were "read-only" only by instruction; here the reviewer's tools are allowlisted and the verifier's Bash is hook-guarded. Earlier projects either lacked a committed `settings.json` or had no tiers; this one has both. Procedures that used to be pasted prompts are now skills.
- **Not carried over:** any product-, client-, brand- or course-specific content.

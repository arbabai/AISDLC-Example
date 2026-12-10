# The agent harness

The **harness** is everything around the model that makes it behave like a reliable member of the team: instructions, procedures, tools, guard rails and checks. All of it lives in the repository and is reviewed like code. Changes to it are Tier 2.

## Components

| Component | File(s) | Loaded or run | Purpose |
|---|---|---|---|
| Project instructions | `CLAUDE.md` | Every session, at start | Orientation, lifecycle map, non-negotiables, where things live (kept under 200 lines) |
| Always-on rules | `.claude/rules/engineering.md`, `security.md` | Every session, at start | Engineering and security standards |
| Path-scoped rules | `.claude/rules/testing.md` (`src/**`, `tests/**`), `change-artifacts.md` (`changes/**`) | When Claude works on matching files | Rules relevant only to that kind of work |
| Lifecycle skills | `.claude/skills/sdlc-*/SKILL.md` | When invoked with `/name`, or when Claude judges them relevant | Stage procedures (intake → close, plus status) |
| Reviewer subagent | `.claude/agents/independent-reviewer.md` | Delegated by `/sdlc-verify` or `/sdlc-spec` | Fresh-context, read-only review |
| Verifier subagent | `.claude/agents/verifier.md` | Delegated by `/sdlc-verify` | Fresh-context executed verification, cannot edit |
| SessionStart hook | `.claude/hooks/session-context.mjs` | Start, resume, `/clear`, compaction | Injects the current state and active changes |
| History guard hook | `.claude/hooks/guard-bash.mjs --protect-history` | Before every Bash command | Blocks force-push and tag deletion or overwrite |
| Verifier guard hook | `.claude/hooks/guard-bash.mjs --read-only` | Before the verifier's Bash commands | Blocks file and git modification |
| Stop hook | `scripts/run-checks.mjs --hook` | When Claude finishes a turn with non-Markdown changes | Keeps Claude working until the checks pass |
| Permissions | `.claude/settings.json` | Always | Allow safe read-only git; ask before push, tag, PR, release; deny secrets and history rewrites |
| Review criteria | `REVIEW.md` | Read by the reviewer | Shared definition of findings and severities |
| Checks | `scripts/quality-checks.json`, `scripts/run-checks.mjs`, `scripts/validate-harness.mjs` | Locally, Stop hook, CI | One definition of "passing" |
| CI | `.github/workflows/ci.yml` | On push and PR | Runs the same checks in a clean environment |

**Requirements:** Claude Code (validated with v2.1.341), Git, and Node.js 18+ on `PATH` (the hooks and check scripts are dependency-free Node scripts, so they run on Windows, macOS and Linux).

**Personal overrides:** put personal settings in `.claude/settings.local.json` and personal instructions in `CLAUDE.local.md`. Both are gitignored.

## Why hooks and not only instructions?

Claude Code's documentation and Anthropic's playbook both distinguish **model-followed guidance** (CLAUDE.md, rules, skills: usually followed, never guaranteed) from **harness-enforced controls** (permissions and hooks: they always run). Anything that must *always* hold, such as never deleting a checkpoint tag, is enforced. Everything that needs judgment is guidance plus a human gate.

The guard hooks are denylist guard rails for an educational project. They are not a security sandbox. For stronger isolation, use Claude Code's sandboxing (`/sandbox`) or a container or VM.

## MCP integrations (optional, not configured)

No MCP server is configured, because none is needed before a product intent exists. When the plan calls for one, add a project-scoped `.mcp.json` at the repository root. Claude Code asks each user to approve project servers before they are used. Example (browser automation for verifying a web UI):

```json
{
  "mcpServers": {
    "playwright": {
      "type": "stdio",
      "command": "npx",
      "args": ["-y", "@playwright/mcp@latest"]
    }
  }
}
```

Never commit credentials. Use environment-variable expansion (`"Authorization": "Bearer ${MY_SERVICE_TOKEN}"`) and keep the values outside the repository. Adding an MCP server is a Tier 2 harness change.

## Running Claude in CI (optional, not configured)

The official `anthropics/claude-code-action` can run reviews or skills in GitHub Actions (`/install-github-app` sets it up). It needs an API key or OAuth token stored as a repository secret, so it is not enabled in this public starter. See the Claude Code GitHub Actions documentation linked in `docs/research/anthropic-guidance.md`.

## Validating the harness

```bash
node scripts/validate-harness.mjs
```

This checks settings JSON, hook script paths, skill and subagent frontmatter, rule frontmatter, CLAUDE.md size and imports, required documents and templates, and scans for common secret patterns. Inside Claude Code, `/context` shows what was loaded, `/agents` lists the subagents, `/hooks` lists the hooks, and `/` lists the skills.

#!/usr/bin/env node
// PreToolUse guard for the Bash tool. It reads the hook input (JSON) on stdin.
//
//   --protect-history  (project settings, every session)
//       Blocks commands that would rewrite published history or move/delete checkpoint
//       tags: force pushes, tag deletion or overwrite, remote ref deletion, hard resets.
//       Permission deny rules cover the common spellings; this hook catches the rest,
//       because Bash prefix rules are not a security boundary.
//
//   --read-only  (verifier subagent frontmatter)
//       Additionally blocks commands that modify files or git state, so the verifier
//       can run tests and builds but cannot change the implementation it is verifying.
//
// Exit 2 blocks the call; stderr is shown to Claude as the reason.
// This is a guard rail for an educational project, not a sandbox: a determined
// process can still escape a denylist. Use Claude Code sandboxing for hard isolation.

import { readFileSync } from "node:fs";

const mode = process.argv.includes("--read-only") ? "read-only" : "protect-history";

let command = "";
try {
  const input = JSON.parse(readFileSync(0, "utf8") || "{}");
  command = String(input?.tool_input?.command ?? "");
} catch {
  process.exit(0); // Unparseable input: do not block unrelated work.
}

const HISTORY_RULES = [
  [/\bgit\s+push\b[^|;&]*\s(--force|--force-with-lease|-f\b|\+\S)/, "force pushes rewrite published history"],
  [/\bgit\s+push\b[^|;&]*\s(--delete|-d\b|:\S)/, "deleting remote branches or tags"],
  [/\bgit\s+tag\b[^|;&]*\s(-d\b|--delete|-f\b|--force)/, "deleting or overwriting tags (checkpoint tags are permanent)"],
  [/\bgit\s+reset\b[^|;&]*--hard/, "hard resets discard work"],
  [/\bgit\s+(filter-branch|filter-repo)\b/, "history rewriting"],
  [/\bgit\s+update-ref\s+-d\b/, "deleting refs"],
];

const READ_ONLY_RULES = [
  [/\bgit\s+(add|commit|checkout|switch|restore|reset|revert|merge|rebase|cherry-pick|stash|apply|am|push|pull|tag|branch\s+-[dDmM]|clean|rm|mv)\b/, "git commands that change the repository"],
  [/(^|[\s;&|])(rm|rmdir|mv|cp|del|touch|truncate|chmod|chown|mkdir)\s/, "file-modifying shell commands"],
  [/\bsed\b[^|;&]*\s-i/, "in-place edits"],
  [/(^|[^0-9&>])>{1,2}\s*(?!&|\/dev\/null|nul\b)[^\s]/i, "output redirection to files"],
  [/\btee\b/, "writing files with tee"],
  [/\b(npm|pnpm|yarn|bun)\s+(install|i|add|remove|uninstall|update|upgrade)\b/, "changing dependencies"],
  [/\bpip\s+install\b/, "changing dependencies"],
  [/\b(Set-Content|Add-Content|Out-File|Remove-Item|Move-Item|Copy-Item|New-Item)\b/i, "file-modifying PowerShell cmdlets"],
];

const rules = mode === "read-only" ? [...HISTORY_RULES, ...READ_ONLY_RULES] : HISTORY_RULES;

for (const [pattern, reason] of rules) {
  if (pattern.test(command)) {
    process.stderr.write(
      `Blocked by .claude/hooks/guard-bash.mjs (${mode}): ${reason}.\n` +
        (mode === "read-only"
          ? "You are a read-only verifier. Report the need instead of changing files or git state.\n"
          : "This project preserves its educational Git history and checkpoint tags. Ask the human to do this manually if it is truly needed.\n")
    );
    process.exit(2);
  }
}
process.exit(0);

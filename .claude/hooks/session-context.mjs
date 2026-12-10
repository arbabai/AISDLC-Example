#!/usr/bin/env node
// SessionStart hook: gives every new, resumed, cleared or compacted session a short
// orientation, covering the current system state and any active changes with their next action.
// Plain stdout from a SessionStart hook is added to Claude's context.
// Fails open: any error prints nothing and exits 0, so a session is never blocked.

import { readFileSync, readdirSync, existsSync } from "node:fs";
import { join } from "node:path";

const root = process.env.CLAUDE_PROJECT_DIR || process.cwd();
const MAX_CHARS = 3000;

function read(path) {
  try {
    return readFileSync(path, "utf8");
  } catch {
    return null;
  }
}

// Pull "| Field | Value |" rows out of a record.md Status table.
function statusField(markdown, field) {
  const re = new RegExp(`^\\|\\s*${field}\\s*\\|\\s*(.*?)\\s*\\|`, "mi");
  const m = markdown.match(re);
  return m ? m[1] : "unknown";
}

try {
  const lines = ["## AI-native SDLC session context (from .claude/hooks/session-context.mjs)"];

  const state = read(join(root, "docs/state/current-state.md"));
  if (state) {
    const summary = state.match(/## Summary\s+([\s\S]*?)(\n## |$)/);
    lines.push("", "**Current state:** " + (summary ? summary[1].trim() : "see docs/state/current-state.md"));
  }

  const changesDir = join(root, "changes");
  const active = [];
  if (existsSync(changesDir)) {
    for (const entry of readdirSync(changesDir, { withFileTypes: true })) {
      if (!entry.isDirectory() || entry.name.startsWith("_")) continue;
      const record = read(join(changesDir, entry.name, "record.md"));
      if (!record) {
        active.push(`- changes/${entry.name}: no record.md yet`);
        continue;
      }
      const stage = statusField(record, "Current stage");
      if (/^done$/i.test(stage)) continue;
      active.push(
        `- changes/${entry.name}: stage **${stage}**; next: ${statusField(record, "Next action")}; waiting on: ${statusField(record, "Waiting on")}`
      );
    }
  }
  lines.push("", active.length ? "**Active changes:**\n" + active.join("\n") : "**Active changes:** none");
  lines.push(
    "",
    "Before continuing an active change, read its record.md continuation note. For a new request, classify the tier first (docs/process/governance.md). Use /sdlc-status for a full summary."
  );

  let out = lines.join("\n");
  if (out.length > MAX_CHARS) out = out.slice(0, MAX_CHARS) + "\n…(truncated)";
  process.stdout.write(out + "\n");
} catch {
  // Fail open.
}
process.exit(0);

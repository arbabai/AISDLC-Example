#!/usr/bin/env node
// Validates the AI-native SDLC harness itself, with no dependencies and no stack assumptions.
// Checks: settings JSON, hook script paths, skill and subagent frontmatter, rule frontmatter,
// CLAUDE.md size and imports, required global documents, change templates and a basic secret scan.
// Usage: node scripts/validate-harness.mjs   (exit 0 = valid, 1 = problems found)

import { readFileSync, readdirSync, existsSync, statSync } from "node:fs";
import { join, dirname, relative, extname } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const errors = [];
const warnings = [];
const p = (...parts) => join(root, ...parts);
const rel = (abs) => relative(root, abs).replaceAll("\\", "/");
const read = (abs) => readFileSync(abs, "utf8");

function frontmatter(abs) {
  const text = read(abs).replace(/^﻿/, "");
  const m = text.match(/^---\r?\n([\s\S]*?)\r?\n---/);
  if (!m) return null;
  const data = {};
  for (const line of m[1].split(/\r?\n/)) {
    const kv = line.match(/^([A-Za-z][\w-]*):\s*(.*)$/);
    if (kv) data[kv[1]] = kv[2].replace(/^["']|["']$/g, "");
  }
  return data;
}

// 1. Settings
const settingsPath = p(".claude/settings.json");
let settings = {};
try {
  settings = JSON.parse(read(settingsPath));
} catch (e) {
  errors.push(`.claude/settings.json is not valid JSON: ${e.message}`);
}
const hookCommands = [];
for (const groups of Object.values(settings.hooks ?? {})) {
  for (const group of groups) for (const h of group.hooks ?? []) if (h.command) hookCommands.push(["settings.json", h.command]);
}

// 2. Skills
const skillsDir = p(".claude/skills");
const skillNames = [];
if (existsSync(skillsDir)) {
  for (const d of readdirSync(skillsDir, { withFileTypes: true })) {
    if (!d.isDirectory()) continue;
    const file = join(skillsDir, d.name, "SKILL.md");
    if (!existsSync(file)) { errors.push(`skill ${d.name}: missing SKILL.md`); continue; }
    const fm = frontmatter(file);
    if (!fm) { errors.push(`${rel(file)}: missing YAML frontmatter`); continue; }
    if (!fm.description) errors.push(`${rel(file)}: missing description`);
    if (fm.name && fm.name !== d.name) errors.push(`${rel(file)}: name "${fm.name}" does not match folder "${d.name}"`);
    if (!/^[a-z0-9-]+$/.test(d.name)) errors.push(`${rel(file)}: skill folder must be lowercase letters, digits and hyphens`);
    const lines = read(file).split("\n").length;
    if (lines > 500) warnings.push(`${rel(file)}: ${lines} lines (docs recommend under 500)`);
    skillNames.push(d.name);
  }
}

// 3. Subagents
const agentsDir = p(".claude/agents");
const agentNames = [];
if (existsSync(agentsDir)) {
  for (const f of readdirSync(agentsDir).filter((f) => f.endsWith(".md"))) {
    const file = join(agentsDir, f);
    const fm = frontmatter(file);
    if (!fm) { errors.push(`${rel(file)}: missing YAML frontmatter`); continue; }
    if (!fm.name) errors.push(`${rel(file)}: missing name (subagents without a name are skipped)`);
    if (!fm.description) errors.push(`${rel(file)}: missing description`);
    for (const m of read(file).matchAll(/command:\s*(.+)/g)) hookCommands.push([rel(file), m[1]]);
    agentNames.push(fm.name);
  }
}

// 4. Hook script references must exist
for (const [source, cmd] of hookCommands) {
  for (const m of cmd.matchAll(/\$\{?CLAUDE_PROJECT_DIR\}?\/([^"'\s]+)/g)) {
    if (!existsSync(p(m[1]))) errors.push(`${source}: hook references missing file ${m[1]}`);
  }
}

// 5. Rules: only "paths" frontmatter is read by Claude Code
const rulesDir = p(".claude/rules");
if (existsSync(rulesDir)) {
  for (const f of readdirSync(rulesDir).filter((f) => f.endsWith(".md"))) {
    const fm = frontmatter(join(rulesDir, f));
    if (fm) for (const k of Object.keys(fm)) if (k !== "paths") warnings.push(`.claude/rules/${f}: frontmatter key "${k}" is ignored (only "paths" is read)`);
  }
}

// 6. CLAUDE.md: size and imports
const claudeMd = p("CLAUDE.md");
if (!existsSync(claudeMd)) errors.push("CLAUDE.md is missing");
else {
  const text = read(claudeMd);
  const lines = text.split("\n").length;
  if (lines > 200) warnings.push(`CLAUDE.md has ${lines} lines (docs recommend under 200)`);
  const outsideCode = text.replace(/```[\s\S]*?```/g, "").replace(/`[^`]*`/g, "");
  for (const m of outsideCode.matchAll(/(?:^|\s)@([\w./-]+\.\w+)/g)) {
    if (!existsSync(p(m[1]))) errors.push(`CLAUDE.md imports missing file @${m[1]}`);
  }
}

// 7. Required global context and templates
const required = [
  "README.md", "REVIEW.md", "CHANGELOG.md", "LICENSE",
  "docs/research/anthropic-guidance.md",
  "docs/process/lifecycle.md", "docs/process/governance.md", "docs/process/collaboration.md", "docs/process/harness.md",
  "docs/product/vision.md", "docs/architecture/overview.md", "docs/architecture/decisions/0000-adr-template.md",
  "docs/state/current-state.md", "docs/state/known-issues.md",
  "changes/_template/intent.md", "changes/_template/spec.md", "changes/_template/plan.md",
  "changes/_template/record.md", "changes/_template/verification.md",
  "scripts/quality-checks.json",
];
for (const f of required) if (!existsSync(p(f))) errors.push(`required file missing: ${f}`);
try {
  const qc = JSON.parse(read(p("scripts/quality-checks.json")));
  if (!Array.isArray(qc.checks)) errors.push("scripts/quality-checks.json: 'checks' must be an array");
  else for (const c of qc.checks) if (!c.name || !c.command) errors.push("scripts/quality-checks.json: each check needs name and command");
} catch (e) {
  if (existsSync(p("scripts/quality-checks.json"))) errors.push(`scripts/quality-checks.json is not valid JSON: ${e.message}`);
}

// 8. Basic secret scan of text files (a safety net, not a replacement for a real scanner)
const SECRET_PATTERNS = [
  ["AWS access key", /AKIA[0-9A-Z]{16}/],
  ["GitHub token", /\bgh[pousr]_[A-Za-z0-9]{30,}/],
  ["Anthropic API key", /sk-ant-[A-Za-z0-9_-]{20,}/],
  ["OpenAI-style key", /\bsk-[A-Za-z0-9]{32,}/],
  ["Slack token", /xox[abprs]-[A-Za-z0-9-]{10,}/],
  ["Private key", /-----BEGIN [A-Z ]*PRIVATE KEY-----/],
];
const SKIP_DIRS = new Set([".git", "node_modules", "dist", "build", "coverage", ".venv"]);
const TEXT_EXT = new Set([".md", ".json", ".mjs", ".js", ".ts", ".tsx", ".jsx", ".py", ".yml", ".yaml", ".toml", ".txt", ".html", ".css", ".sh", ".ps1", ""]);
function walk(dir) {
  for (const d of readdirSync(dir, { withFileTypes: true })) {
    const abs = join(dir, d.name);
    if (d.isDirectory()) { if (!SKIP_DIRS.has(d.name)) walk(abs); continue; }
    if (!TEXT_EXT.has(extname(d.name)) || statSync(abs).size > 1_000_000) continue;
    if (/^\.env(\..*)?$/.test(d.name)) { warnings.push(`${rel(abs)}: environment file present (must stay gitignored)`); continue; }
    const text = read(abs);
    for (const [label, re] of SECRET_PATTERNS) if (re.test(text)) errors.push(`${rel(abs)}: possible ${label}`);
  }
}
walk(root);

// Report
console.log(`Harness validation: ${skillNames.length} skills (${skillNames.join(", ") || "none"}), ${agentNames.length} subagents (${agentNames.join(", ") || "none"}), ${hookCommands.length} hook commands.`);
for (const w of warnings) console.log(`  warning: ${w}`);
for (const e of errors) console.log(`  ERROR: ${e}`);
console.log(errors.length ? `FAILED with ${errors.length} error(s).` : "OK");
process.exit(errors.length ? 1 : 0);

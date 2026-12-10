#!/usr/bin/env node
// Single source of truth for "the checks pass".
// Runs the harness validation, then every command listed in scripts/quality-checks.json.
//
//   node scripts/run-checks.mjs          run everything (developers, Claude, CI); exit 1 on failure
//   node scripts/run-checks.mjs --hook   Stop-hook mode: runs only when there are uncommitted changes
//                                        outside Markdown, and exits 2 on failure so Claude keeps
//                                        working instead of stopping with failing checks.

import { readFileSync } from "node:fs";
import { execSync, spawnSync } from "node:child_process";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const hookMode = process.argv.includes("--hook");

if (hookMode) {
  let input = {};
  try { input = JSON.parse(readFileSync(0, "utf8") || "{}"); } catch { /* ignore */ }
  if (input.stop_hook_active) process.exit(0); // Already continuing because of this hook; avoid loops.
  let changed = [];
  try {
    changed = execSync("git status --porcelain", { cwd: root, encoding: "utf8" })
      .split("\n").map((l) => l.slice(3).trim()).filter(Boolean);
  } catch {
    process.exit(0); // Not a git repository or git unavailable: do not block.
  }
  // Documentation-only work (intents, specs, plans, records) does not need the code checks.
  if (!changed.some((f) => !f.endsWith(".md") && !f.endsWith("/"))) process.exit(0);
}

const checks = [{ name: "harness validation", command: "node scripts/validate-harness.mjs" }];
try {
  checks.push(...JSON.parse(readFileSync(join(root, "scripts/quality-checks.json"), "utf8")).checks);
} catch (e) {
  console.error(`Cannot read scripts/quality-checks.json: ${e.message}`);
  process.exit(hookMode ? 2 : 1);
}

const failures = [];
for (const check of checks) {
  const r = spawnSync(check.command, { cwd: root, shell: true, encoding: "utf8" });
  const ok = r.status === 0;
  const tail = `${r.stdout ?? ""}${r.stderr ?? ""}`.trim().split("\n").slice(-25).join("\n");
  if (!hookMode) console.log(`${ok ? "PASS" : "FAIL"}  ${check.name}  (${check.command})${ok ? "" : "\n" + tail}`);
  if (!ok) failures.push(`FAIL ${check.name} (${check.command}), exit ${r.status}:\n${tail}`);
}

if (failures.length) {
  if (hookMode) {
    process.stderr.write(`Quality checks failed (scripts/run-checks.mjs). Fix these before finishing, or explain to the human why they cannot pass:\n\n${failures.join("\n\n")}\n`);
    process.exit(2);
  }
  console.log(`\n${failures.length} of ${checks.length} check(s) failed.`);
  process.exit(1);
}
if (!hookMode) console.log(`\nAll ${checks.length} check(s) passed.`);
process.exit(0);

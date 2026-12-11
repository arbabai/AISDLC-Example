#!/usr/bin/env node
// AC-29 / NFR-7: the files served to the browser total under 1 MB (excluding source maps)
// and contain no runtime loads of absolute external URLs.
// Run after `npm run build`. URL strings inside comments or licence text are allowed,
// so only loading constructs are scanned: fetch(), import(), import ... from, src= and href=.

import { readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative } from "node:path";
import { fileURLToPath } from "node:url";

// fileURLToPath decodes the path, so folders with spaces or non-ASCII names work (finding IR-3).
const DIST = fileURLToPath(new URL("../dist/", import.meta.url));
const LIMIT_BYTES = 1024 * 1024;

const EXTERNAL_LOADS = [
  /\bfetch\s*\(\s*["'`]https?:\/\//,
  /\bimport\s*\(\s*["'`](?:https?:)?\/\//,
  /\bfrom\s*["'`](?:https?:)?\/\//,
  /\b(?:src|href)\s*=\s*["'](?:https?:)?\/\//,
  /@import\s+(?:url\()?["']?(?:https?:)?\/\//,
];

function listFiles(dir) {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    return statSync(path).isDirectory() ? listFiles(path) : [path];
  });
}

let files;
try {
  files = listFiles(DIST).filter((f) => !f.endsWith(".map"));
} catch (error) {
  console.error(`Cannot read ${DIST}: ${error.message}\nRun \`npm run build\` first.`);
  process.exit(1);
}

let total = 0;
const problems = [];
for (const file of files) {
  total += statSync(file).size;
  if (/\.(js|html|css)$/.test(file)) {
    const text = readFileSync(file, "utf8");
    for (const pattern of EXTERNAL_LOADS) {
      const m = text.match(pattern);
      if (m) problems.push(`${relative(DIST, file)}: external load "${m[0]}"`);
    }
  }
}

console.log(`dist/ total (excluding source maps): ${(total / 1024).toFixed(1)} KiB in ${files.length} file(s); limit 1024 KiB`);
if (total >= LIMIT_BYTES) problems.push(`bundle is ${total} bytes, limit is ${LIMIT_BYTES}`);
if (problems.length) {
  console.error(problems.join("\n"));
  process.exit(1);
}
console.log("AC-29: PASS (size under limit, no external runtime loads)");

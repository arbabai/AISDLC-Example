import { describe, it, expect } from "vitest";
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = fileURLToPath(new URL("..", import.meta.url));

function sourceFiles(dir) {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) return sourceFiles(path);
    return /\.(js|mjs|html)$/.test(name) ? [path] : [];
  });
}

describe("source safety and dependencies", () => {
  it("AC-34: no eval, new Function or remote dynamic import in the source; dependencies exactly as planned", () => {
    const files = sourceFiles(join(ROOT, "src"));
    expect(files.length).toBeGreaterThan(5);
    for (const file of files) {
      const text = readFileSync(file, "utf8");
      expect(text, file).not.toMatch(/\beval\s*\(/);
      expect(text, file).not.toMatch(/\bnew\s+Function\s*\(/);
      expect(text, file).not.toMatch(/\bimport\s*\(\s*["'`](?:https?:)?\/\//);
      expect(text, file).not.toMatch(/\bfrom\s+["'`](?:https?:)?\/\//);
    }

    // ADR-0001: three at runtime; vite and vitest for development only, pinned exactly.
    const pkg = JSON.parse(readFileSync(join(ROOT, "package.json"), "utf8"));
    expect(Object.keys(pkg.dependencies ?? {}).sort()).toEqual(["three"]);
    expect(Object.keys(pkg.devDependencies ?? {}).sort()).toEqual(["vite", "vitest"]);
    for (const version of [...Object.values(pkg.dependencies), ...Object.values(pkg.devDependencies)]) {
      expect(version).toMatch(/^\d+\.\d+\.\d+$/);
    }
    const lock = JSON.parse(readFileSync(join(ROOT, "package-lock.json"), "utf8"));
    const rootEntry = lock.packages[""];
    expect(rootEntry.dependencies).toEqual(pkg.dependencies);
    expect(rootEntry.devDependencies).toEqual(pkg.devDependencies);
  });
});

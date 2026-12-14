#!/usr/bin/env node
/**
 * Fails CI when test files contain banned patterns.
 * Usage: node scripts/guard-test-quality.mjs [rootDir]
 */
import fs from "node:fs";
import path from "node:path";

const root = path.resolve(process.argv[2] ?? process.cwd());
const TEST_RE =
  /(\.(test|spec)\.(ts|tsx|js|jsx|mjs|cjs)$)|(^|\/|\\)test_.*\.py$/i;
const SKIP_DIRS = new Set([
  "node_modules",
  ".git",
  "dist",
  "build",
  "coverage",
  ".next",
  "vendor",
]);

const bans = [
  {
    name: ".only",
    re: /\.(?:only)\s*\(/,
    allow: null,
  },
  {
    name: ".skip without ticket",
    re: /\.(?:skip|xit|xdescribe)\s*\(/,
    allow: /ticket|#\d+|TODO\([A-Z]+-\d+\)|https?:\/\/\S+/i,
  },
  {
    name: "expect(true)",
    re: /expect\s*\(\s*true\s*\)/,
    allow: null,
  },
  {
    name: "read source file in test",
    re: /readFileSync\s*\([^)]*\.(ts|js|tsx|jsx|py|go)/,
    allow: null,
  },
];

function walk(dir, out = []) {
  for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
    if (SKIP_DIRS.has(ent.name)) continue;
    const p = path.join(dir, ent.name);
    if (ent.isDirectory()) walk(p, out);
    else if (TEST_RE.test(ent.name) || /[\\/]tests?[\\/]/.test(p)) {
      if (/\.(ts|tsx|js|jsx|mjs|cjs|py)$/.test(ent.name)) out.push(p);
    }
  }
  return out;
}

function hasAssertion(src) {
  return (
    /\bexpect\s*\(/.test(src) ||
    /\bassert(?:\.|_|$)/.test(src) ||
    /\bt\.true\b|\bt\.is\b|\bt\.equal\b/.test(src) ||
    /\bREQUIRE\s*\(/.test(src) ||
    /\bself\.assert/.test(src)
  );
}

const files = walk(root).filter((f) => {
  const rel = path.relative(root, f);
  return (
    TEST_RE.test(path.basename(f)) ||
    /(?:^|\/|\\)(?:tests|__tests__)(?:\/|\\)/.test(rel)
  );
});

let failed = false;
const report = [];

for (const file of files) {
  const src = fs.readFileSync(file, "utf8");
  const rel = path.relative(root, file);
  if (rel.startsWith("tests" + path.sep + "helpers")) continue;
  if (file.includes(`${path.sep}helpers${path.sep}`)) continue;

  if (TEST_RE.test(path.basename(file)) && !hasAssertion(src)) {
    // Allow pure helper modules under tests/ without asserts
    if (!/helpers?/.test(rel)) {
      failed = true;
      report.push(`${rel}: test file has no assertions`);
    }
  }

  for (const ban of bans) {
    if (!ban.re.test(src)) continue;
    if (ban.allow && ban.allow.test(src)) continue;
    failed = true;
    report.push(`${rel}: banned pattern ${ban.name}`);
  }
}

if (failed) {
  console.error("guard-test-quality failed:\n" + report.join("\n"));
  process.exit(1);
}
console.log(`guard-test-quality ok (${files.length} files scanned)`);

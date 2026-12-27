#!/usr/bin/env node
/**
 * Fails when test files contain patterns that make a green run meaningless.
 * Usage: node guard-test-quality.mjs [rootDir]
 * Exit codes: 0 clean, 1 problems found, 2 could not run.
 */
import fs from "node:fs";
import path from "node:path";

const root = path.resolve(process.argv[2] ?? process.cwd());
const TEST_NAME =
  /\.(test|spec)\.(ts|tsx|js|jsx|mjs|cjs|mts|cts)$|^test_.*\.py$|_test\.(py|go)$/i;
const CODE = /\.(ts|tsx|js|jsx|mjs|cjs|mts|cts|py|go)$/i;
const TEST_DIR = /(^|\/)(tests?|__tests__)\//;
const HELPER_DIR = /(^|\/)(helpers?|fixtures)\//;
const SKIP_DIRS = new Set([
  "node_modules", ".git", "dist", "build", "coverage", ".next", "vendor",
  ".venv", "venv", "__pycache__",
]);

const TICKET = /#\d+|\b[A-Z][A-Z0-9]+-\d+\b|https?:\/\/\S+/;
const BANS = [
  {
    name: "focused test (.only) hides every other test",
    re: /\b(?:it|test|describe|context|suite)(?:\.\w+)*\.only\b|(?<![.\w])(?:fit|fdescribe)\s*\(/,
  },
  {
    name: "skipped test without a ticket on the same line or the line above",
    re: /\b(?:it|test|describe|context|suite)(?:\.\w+)*\.skip\b|(?<![.\w])(?:xit|xtest|xdescribe)\s*\(|@(?:pytest\.mark|unittest)\.skip\b|\bt\.Skip(?:f|Now)?\(/,
    ticketAllows: true,
  },
  {
    name: "assertion that can never fail",
    re: /\bexpect\s*\(\s*true\s*\)|\bassert(?:\.ok)?\s*\(\s*true\s*[,)]|^\s*assert\s+True\b/,
  },
  {
    name: "test reads source code instead of running it",
    re: /\breadFileSync\s*\([^)]*\.(?:ts|tsx|js|jsx|mjs|py|go)\b/,
  },
];
const ASSERTION =
  /\bexpect\b|\bassert\w*\b|\.should\b|\bself\.assert|\bpytest\.raises\b|\brequire\.\w+\(\s*t\b|\bt\.(?:is|true|false|equal|deepEqual|throws|Error|Errorf|Fatal|Fatalf|Fail|FailNow)\b/;

function walk(dir, out = []) {
  for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
    if (SKIP_DIRS.has(ent.name)) continue;
    const full = path.join(dir, ent.name);
    if (ent.isDirectory()) walk(full, out);
    else if (ent.isFile() && CODE.test(ent.name)) out.push(full);
  }
  return out;
}

let files;
try {
  files = walk(root);
} catch (err) {
  console.error(`guard-test-quality could not read ${root}: ${err.message}`);
  process.exit(2);
}

const problems = [];
const warnings = [];
let scanned = 0;

for (const file of files) {
  const rel = path.relative(root, file).replaceAll("\\", "/");
  const isTest = TEST_NAME.test(path.basename(file));
  if ((!isTest && !TEST_DIR.test(rel)) || HELPER_DIR.test(rel)) continue;
  scanned += 1;

  const src = fs.readFileSync(file, "utf8");
  const lines = src.split(/\r?\n/);
  lines.forEach((line, i) => {
    for (const ban of BANS) {
      if (!ban.re.test(line)) continue;
      if (ban.ticketAllows && TICKET.test(`${lines[i - 1] ?? ""}\n${line}`)) continue;
      problems.push(`${rel}:${i + 1}: ${ban.name}`);
    }
  });

  if (!isTest) continue;
  if (!ASSERTION.test(src)) {
    problems.push(`${rel}: test file has no assertions`);
    continue;
  }
  const expects = lines.filter((l) => /\bexpect\s*\(/.test(l));
  if (expects.length && expects.every((l) => /toMatch(?:Inline)?Snapshot/.test(l))) {
    problems.push(`${rel}: snapshots are the only assertions`);
  }
  if (expects.length && expects.every((l) => /\.status(?:Code)?\b/.test(l))) {
    warnings.push(`${rel}: every expect() checks only a status code`);
  }
}

for (const w of warnings) console.warn(`warning: ${w}`);
if (problems.length) {
  console.error(`guard-test-quality failed:\n${problems.join("\n")}`);
  process.exit(1);
}
console.log(`guard-test-quality ok (${scanned} files scanned)`);

#!/usr/bin/env node
/**
 * Fails when request-handling source changed but no test was added or edited.
 * Usage: node guard-tests-changed.mjs [baseRef] [--reason "why no test is needed"]
 * Exit codes: 0 ok, 1 tests missing, 2 could not compare (never a silent pass).
 */
import { execFileSync } from "node:child_process";

const args = process.argv.slice(2);
let reason = "";
const at = args.indexOf("--reason");
if (at !== -1) {
  reason = (args[at + 1] ?? "").trim();
  args.splice(at, 2);
}
if (reason) {
  console.log(`guard-tests-changed overridden: ${reason}`);
  process.exit(0);
}

const base = args[0] ?? "origin/main";
if (base.startsWith("-")) {
  console.error(`guard-tests-changed: invalid base ref ${base}`);
  process.exit(2);
}

let files;
try {
  // Lowercase d leaves deletions out: deleting a test is not testing a change.
  files = execFileSync(
    "git",
    ["diff", "--name-only", "-z", "--diff-filter=d", `${base}...HEAD`, "--"],
    { encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] },
  ).split("\0").filter(Boolean);
} catch (err) {
  console.error(
    `guard-tests-changed: cannot compare with ${base}. ` +
      `Fetch full history or pass another base ref.\n${err.stderr ?? err.message}`,
  );
  process.exit(2);
}

const CODE = /\.(ts|tsx|js|jsx|mjs|cjs|mts|cts|py|go|rb|java|kt|php|cs)$/i;
const SRC = /(^|\/)(routes?|services?|controllers?|handlers?|resolvers?|api)\//i;
const TEST =
  /\.(test|spec)\.|(^|\/)(tests?|__tests__|spec)\/|(^|\/)test_[^/]*\.py$|_test\.(py|go)$/i;

const source = files.filter((f) => CODE.test(f) && SRC.test(f) && !TEST.test(f));
const tested = files.some((f) => CODE.test(f) && TEST.test(f));

if (source.length && !tested) {
  console.error(
    "Source changed without a test change:\n" +
      source.map((f) => `  - ${f}`).join("\n") +
      '\nAdd a test, or pass --reason "..." to override.',
  );
  process.exit(1);
}
console.log("guard-tests-changed ok");

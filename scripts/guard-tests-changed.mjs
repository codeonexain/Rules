#!/usr/bin/env node
/**
 * Fails when source under routes/services/controllers changed but no test file did.
 * Override: set ALLOW_NO_TEST_REASON to a non-empty stated reason.
 *
 * Usage: node scripts/guard-tests-changed.mjs [baseRef]
 */
import { execSync } from "node:child_process";

const reason = process.env.ALLOW_NO_TEST_REASON?.trim();
if (reason) {
  console.log(`guard-tests-changed overridden: ${reason}`);
  process.exit(0);
}

const base = process.argv[2] ?? "origin/main";
let diff = "";
try {
  diff = execSync(`git diff --name-only ${base}...HEAD`, { encoding: "utf8" });
} catch {
  try {
    diff = execSync("git diff --name-only HEAD~1...HEAD", { encoding: "utf8" });
  } catch {
    console.log("guard-tests-changed: no git diff available, skip");
    process.exit(0);
  }
}

const files = diff.split(/\r?\n/).filter(Boolean);
const SRC =
  /(^|\/|\\)(routes|services|controllers|handlers|resolvers|api)(\/|\\|$)/i;
const TEST =
  /(\.(test|spec)\.|[/\\]tests?[/\\]|[/\\]__tests__[/\\]|test_.*\.py$)/i;

const srcChanged = files.filter((f) => SRC.test(f) && !TEST.test(f));
const testChanged = files.some((f) => TEST.test(f));

if (srcChanged.length && !testChanged) {
  console.error(
    "Source changed without test changes:\n" +
      srcChanged.map((f) => `  - ${f}`).join("\n") +
      "\nSet ALLOW_NO_TEST_REASON with a stated reason to override.",
  );
  process.exit(1);
}
console.log("guard-tests-changed ok");

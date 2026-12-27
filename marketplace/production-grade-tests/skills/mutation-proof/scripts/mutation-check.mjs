#!/usr/bin/env node
/**
 * Breaks chosen lines one at a time, runs the tests, restores the file, and
 * reports which breaks the tests caught.
 *
 * Usage: node mutation-check.mjs --plan plan.json --test "npm test" [--timeout 300]
 * Plan:  [{ "file": "src/pay.ts", "find": "a < b", "replace": "a > b", "why": "underpayment" }]
 * Exit codes: 0 every mutation caught, 1 at least one survived, 2 could not run.
 */
import { spawn, spawnSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const root = fs.realpathSync(process.cwd());
const SUFFIX = ".mutation-backup";
const opts = {};
for (let i = 2; i < process.argv.length; i += 2) {
  opts[process.argv[i].replace(/^--/, "")] = process.argv[i + 1];
}

let active = null; // { file, original }
let child = null;

function restore() {
  if (!active) return;
  fs.writeFileSync(active.file, active.original);
  fs.rmSync(active.file + SUFFIX, { force: true });
  active = null;
}
function killTree() {
  if (!child?.pid) return;
  if (process.platform === "win32") {
    spawnSync("taskkill", ["/PID", String(child.pid), "/T", "/F"], { stdio: "ignore" });
  } else {
    try { process.kill(-child.pid, "SIGKILL"); } catch { /* already gone */ }
  }
}
function stop(message) {
  killTree();
  restore();
  console.error(`mutation-check: ${message}`);
  process.exit(2);
}
process.on("SIGINT", () => stop("interrupted, file restored"));
process.on("SIGTERM", () => stop("terminated, file restored"));
process.on("uncaughtException", (err) => stop(err.message));

function loadPlan() {
  if (!opts.plan || !opts.test) stop('needs --plan <file.json> and --test "<command>"');
  const plan = JSON.parse(fs.readFileSync(opts.plan, "utf8"));
  if (!Array.isArray(plan) || !plan.length) stop("the plan must be a non-empty array");
  return plan.map((m, i) => {
    const label = `mutation ${i + 1}`;
    if (!m.file || !m.find || typeof m.replace !== "string") {
      stop(`${label} needs file, find and replace`);
    }
    if (m.find === m.replace) stop(`${label} changes nothing`);
    const file = fs.realpathSync(path.resolve(root, m.file));
    const rel = path.relative(root, file);
    if (rel.startsWith("..") || path.isAbsolute(rel)) stop(`${label} is outside the project`);
    if (fs.existsSync(file + SUFFIX)) {
      stop(`${rel}${SUFFIX} exists from a killed run. Compare it with ${rel}, restore, then delete it`);
    }
    const hits = fs.readFileSync(file, "utf8").split(m.find).length - 1;
    if (hits !== 1) stop(`${label}: "find" occurs ${hits} times in ${rel}, it must occur once`);
    return { ...m, file, rel: rel.replaceAll("\\", "/") };
  });
}

function runTests(timeoutMs) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "mutation-check-"));
  const log = path.join(dir, "output.txt");
  const fd = fs.openSync(log, "w");
  return new Promise((resolve, reject) => {
    let timedOut = false;
    child = spawn(opts.test, {
      cwd: root,
      shell: true,
      stdio: ["ignore", fd, fd],
      detached: process.platform !== "win32",
    });
    const timer = setTimeout(() => { timedOut = true; killTree(); }, timeoutMs);
    child.on("error", reject);
    child.on("exit", (code) => {
      clearTimeout(timer);
      child = null;
      fs.closeSync(fd);
      const output = fs.readFileSync(log, "utf8");
      fs.rmSync(dir, { recursive: true, force: true, maxRetries: 3 });
      resolve({ passed: code === 0 && !timedOut, timedOut, output });
    });
  });
}

const evidence = (output) =>
  (output.split(/\r?\n/).find((l) => /^\s*(✖|✕|×|not ok|FAIL|FAILED|--- FAIL|E\s)/.test(l)) ??
    output.trim().split(/\r?\n/).at(-1) ?? "").trim().slice(0, 120);
const cell = (s) => String(s ?? "").replaceAll("|", "\\|").replace(/\r?\n/g, " ");

const plan = loadPlan();
const timeoutMs = Number(opts.timeout ?? 300) * 1000;
if (!(timeoutMs > 0)) stop("--timeout must be a positive number of seconds");

const baseline = await runTests(timeoutMs);
if (!baseline.passed) {
  stop(`tests must pass before mutating. Last output:\n${baseline.output.slice(-2000)}`);
}

const rows = [];
for (const m of plan) {
  const original = fs.readFileSync(m.file);
  fs.writeFileSync(m.file + SUFFIX, original);
  active = { file: m.file, original };
  // A function replacement keeps "$&" and similar sequences literal.
  fs.writeFileSync(m.file, original.toString("utf8").replace(m.find, () => m.replace));
  const run = await runTests(timeoutMs);
  restore();
  rows.push({
    ...m,
    result: run.passed ? "SURVIVED" : run.timedOut ? "TIMED OUT" : "CAUGHT",
    proof: run.passed ? "no test failed" : evidence(run.output),
  });
}

console.log("| # | File | Break | Why it matters | Result | Evidence |");
console.log("|---|------|-------|----------------|--------|----------|");
rows.forEach((r, i) =>
  console.log(
    `| ${i + 1} | ${cell(r.rel)} | ${cell(r.find)} -> ${cell(r.replace)} | ${cell(r.why)} | ${r.result} | ${cell(r.proof)} |`,
  ),
);
const caught = rows.filter((r) => r.result === "CAUGHT").length;
console.log(`\n${caught}/${rows.length} caught. All files restored.`);
process.exit(caught === rows.length ? 0 : 1);

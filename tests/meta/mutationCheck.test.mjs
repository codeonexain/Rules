import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { describe, it } from "node:test";
import { project, run, write } from "./helpers/project.mjs";

const MUTATE = path.resolve("marketplace/production-grade-tests/skills/mutation-proof/scripts/mutation-check.mjs");

describe("mutation-check", () => {
  const src = "export const ok = (paid, total) => paid >= total;\r\n";
  const files = {
    "pay.mjs": src,
    "check.mjs": `import { ok } from "./pay.mjs";\nif (ok(1, 5)) { console.log("FAIL accepts underpayment"); process.exit(1); }\n`,
  };
  const go = (dir, plan, ...extra) => {
    write(dir, { "plan.json": JSON.stringify(plan) });
    return run(dir, MUTATE, "--plan", "plan.json", "--test", "node check.mjs", ...extra);
  };
  const intact = (dir) => {
    const mutated = path.join(dir, "pay.mjs");
    assert.equal(fs.readFileSync(mutated, "utf8"), src);
    assert.equal(fs.existsSync(`${mutated}.mutation-backup`), false);
  };
  const caught = { file: "pay.mjs", find: "paid >= total", replace: "true", why: "underpay" };
  const survivor = { file: "pay.mjs", find: ">=", replace: ">", why: "exact payment" };

  it("reports a caught break with its evidence and restores the file", () => {
    const dir = project(files);
    const r = go(dir, [caught]);
    assert.equal(r.code, 0, r.out);
    assert.match(r.out, /CAUGHT \| FAIL accepts underpayment/);
    intact(dir);
  });
  it("exits 1 and names the survivor when a break is missed", () => {
    const dir = project(files);
    const r = go(dir, [caught, survivor]);
    assert.equal(r.code, 1, r.out);
    assert.match(r.out, /exact payment \| SURVIVED/);
    assert.match(r.out, /1\/2 caught/);
    intact(dir);
  });
  it("stops an endless loop and restores the file", () => {
    const dir = project(files);
    const r = go(dir, [{ ...caught, replace: "{ while (1); }" }], "--timeout", "3");
    assert.equal(r.code, 1, r.out);
    assert.match(r.out, /TIMED OUT/);
    intact(dir);
  });
  it("refuses an already failing suite, an ambiguous match and an outside file", () => {
    const red = project({ ...files, "check.mjs": "process.exit(1)" });
    assert.match(go(red, [caught]).out, /must pass before mutating/);
    const dir = project(files);
    assert.match(go(dir, [{ ...caught, find: "paid" }]).out, /occurs 2 times/);
    const outside = path.join(project({ "x.mjs": "a" }), "x.mjs");
    assert.match(go(dir, [{ file: outside, find: "a", replace: "b" }]).out, /outside the project/);
    intact(dir);
  });
});

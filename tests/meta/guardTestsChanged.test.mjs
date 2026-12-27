import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { describe, it } from "node:test";
import { project, run, write } from "./helpers/project.mjs";

const CHANGED = path.resolve("scripts/guard-tests-changed.mjs");

describe("guard-tests-changed", () => {
  function repo(change) {
    const dir = project({ "src/routes/pay.js": "1", "tests/pay.js": "1" });
    const git = (...a) => {
      const r = spawnSync("git", ["-c", "user.name=t", "-c", "user.email=t@example.test",
        "-c", "commit.gpgsign=false", "-c", "core.hooksPath=none", ...a], { cwd: dir, encoding: "utf8" });
      assert.equal(r.status, 0, r.stderr);
    };
    git("init", "-q", "-b", "base");
    git("add", ".");
    git("commit", "-qm", "one");
    git("checkout", "-qb", "work");
    change(dir);
    git("add", "-A");
    git("commit", "-qm", "two");
    return dir;
  }
  it("rejects a route change with no test", () => {
    const r = run(repo((d) => write(d, { "src/routes/pay.js": "2" })), CHANGED, "base");
    assert.equal(r.code, 1, r.out);
    assert.match(r.out, /src\/routes\/pay\.js/);
  });
  it("accepts a change to a root tests folder", () => {
    const dir = repo((d) => write(d, { "src/routes/pay.js": "2", "tests/pay.js": "2" }));
    assert.equal(run(dir, CHANGED, "base").code, 0);
  });
  it("does not count a deleted test as a test change", () => {
    const dir = repo((d) => {
      write(d, { "src/routes/pay.js": "2" });
      fs.rmSync(path.join(d, "tests/pay.js"));
    });
    assert.equal(run(dir, CHANGED, "base").code, 1);
  });
  it("fails instead of passing when the base does not exist", () => {
    const dir = repo((d) => write(d, { "src/routes/pay.js": "2" }));
    assert.equal(run(dir, CHANGED, "nope").code, 2);
    assert.equal(run(dir, CHANGED, "nope", "--reason", "docs only").code, 0);
  });
});

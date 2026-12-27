import assert from "node:assert/strict";
import path from "node:path";
import { describe, it } from "node:test";
import { project, run } from "./helpers/project.mjs";

const QUALITY = path.resolve("scripts/guard-test-quality.mjs");

describe("guard-test-quality", () => {
  // Assembled in pieces so this file does not trip the guard it tests.
  const ONLY = "on" + "ly";
  const SKIP = "sk" + "ip";
  const cases = [
    ["a focused test", "a.test.js", `it.${ONLY}("x", () => expect(1).toBe(1))`, 1],
    ["a focused table test", "a.test.js", `test.${ONLY}.each([1])("x", (n) => expect(n).toBe(1))`, 1],
    ["a skip without a ticket", "a.test.js", `it.${SKIP}("x", () => expect(1).toBe(1))`, 1],
    ["an x-prefixed skip", "a.test.js", `x${"it"}("x", () => expect(1).toBe(1))`, 1],
    ["a skip excused by a distant ticket", "a.test.js", `// #12\n\n\nit.${SKIP}("x", () => expect(1).toBe(1))`, 1],
    ["an assertion that cannot fail", "a.test.js", `it("x", () => expect(${"true"}).toBe(true))`, 1],
    ["a test with no assertion", "a.test.js", `it("x", () => { run(); })`, 1],
    ["a snapshot-only file", "a.test.js", `it("x", () => { expect(run()).toMatchSnapshot(); })`, 1],
    ["a Python skip", "test_a.py", `@pytest.mark.${SKIP}\ndef test_a():\n    assert run() == 1`, 1],
    ["a Go test with no check", "a_test.go", `func TestA(t *testing.T) { run() }`, 1],
    ["a skip with a ticket", "a.test.js", `// PAY-12\nit.${SKIP}("x", () => expect(1).toBe(1))`, 0],
    ["reading a JSON fixture", "a.test.js", `const d = readFileSync("a.json"); it("x", () => expect(d).toBe(1))`, 0],
    ["a model's fit method", "test_a.py", `def test_a():\n    model.fit(x)\n    assert model.ok`, 0],
    ["a normal test", "a.test.js", `it("x", () => { expect(run()).toBe(2); })`, 0],
  ];
  for (const [name, file, text, code] of cases) {
    it(`${code ? "rejects" : "accepts"} ${name}`, () => {
      const r = run(project({ [file]: text }), QUALITY);
      assert.equal(r.code, code, r.out);
    });
  }
  it("warns when a file checks only status codes", () => {
    const r = run(project({ "a.test.js": `it("x", () => { expect(res.status).toBe(200); })` }), QUALITY);
    assert.equal(r.code, 0);
    assert.match(r.out, /only a status code/);
  });
});

import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { after, describe, it } from "node:test";
import zlib from "node:zlib";
import { PACK_NAME, collectPack, packageAgensi, validatePack } from "../../scripts/package-agensi.mjs";

const out = fs.mkdtempSync(path.join(os.tmpdir(), "agensi-pkg-"));
after(() => fs.rmSync(out, { recursive: true, force: true }));

/** Reads a ZIP through its central directory, as an unzip tool does. */
function unzip(buf) {
  const end = buf.length - 22;
  assert.equal(buf.readUInt32LE(end), 0x06054b50);
  const files = new Map();
  let at = buf.readUInt32LE(end + 16);
  for (let i = 0; i < buf.readUInt16LE(end + 10); i++) {
    const size = buf.readUInt32LE(at + 20);
    const nameLen = buf.readUInt16LE(at + 28);
    const local = buf.readUInt32LE(at + 42);
    const name = buf.toString("utf8", at + 46, at + 46 + nameLen);
    const start = local + 30 + buf.readUInt16LE(local + 26);
    const data = zlib.inflateRawSync(buf.subarray(start, start + size));
    assert.equal(zlib.crc32(data), buf.readUInt32LE(at + 16), `${name} checksum`);
    files.set(name, data.toString("utf8"));
    at += 46 + nameLen;
  }
  return files;
}

describe("Agensi packager", () => {
  it("ships a pack whose ZIP holds exactly the collected files", () => {
    const res = packageAgensi({ outDir: out });
    const zipped = unzip(fs.readFileSync(path.join(out, `${PACK_NAME}.zip`)));
    const expected = collectPack(process.cwd());
    assert.deepEqual([...zipped.keys()], expected.map((e) => e.name));
    for (const e of expected) assert.equal(zipped.get(e.name), e.data);
    assert.equal(res.skills.length, 5);
  });

  it("ships each skill alone with its SKILL.md and nothing from other skills", () => {
    const res = packageAgensi({ outDir: out });
    for (const skill of res.skills) {
      const names = [...unzip(fs.readFileSync(path.join(out, `${skill}.zip`))).keys()];
      assert.ok(names.includes(`${skill}/SKILL.md`));
      assert.ok(names.every((n) => n.startsWith(`${skill}/`)));
    }
  });

  it("ships a top-level SKILL.md that points to every skill", () => {
    const res = packageAgensi({ outDir: out });
    const root = unzip(fs.readFileSync(path.join(out, `${PACK_NAME}.zip`))).get("SKILL.md");
    assert.ok(root, "SKILL.md is missing at the top of the pack");
    for (const name of res.skills) assert.ok(root.includes(`skills/${name}/SKILL.md`), name);
  });

  it("checks the top-level SKILL.md against the pack name and shipped skills", () => {
    const root = (name, body) => [{
      name: "SKILL.md",
      data: `---\nname: ${name}\ndescription: Does a thing.\n---\n${body}\n`,
    }];
    assert.deepEqual(validatePack([...root(PACK_NAME, "`skills/demo/SKILL.md`"), ...skill("Hello")]), []);
    assert.match(validatePack(root("other", "x")).join(), /name must match/);
    assert.match(validatePack(root(PACK_NAME, "`skills/nope/SKILL.md`")).join(), /missing skills\/nope\/SKILL\.md/);
  });

  const skill = (body, name = "demo") => [{
    name: "skills/demo/SKILL.md",
    data: `---\nname: ${name}\ndescription: Does a thing.\n---\n${body}\n`,
  }];

  it("accepts a minimal valid skill", () => {
    assert.deepEqual(validatePack(skill("Hello")), []);
  });
  it("rejects a reference to a file that is not shipped", () => {
    assert.match(validatePack(skill("See `references/nope.md`")).join(), /missing references\/nope\.md/);
  });
  it("rejects outside links, personal paths and a mismatched name", () => {
    assert.match(validatePack(skill("https://example.com")).join(), /links to another website/);
    assert.match(validatePack(skill("C:\\me\\x")).join(), /personal path/);
    assert.match(validatePack(skill("x", "other")).join(), /name must match/);
  });
});

#!/usr/bin/env node
/**
 * Builds the Agensi upload: one ZIP for the pack, one ZIP per skill, and
 * the unpacked files. Listing copy is in marketplace/LISTING.md.
 *
 * Usage: node scripts/package-agensi.mjs [outDir]
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import zlib from "node:zlib";

export const PACK_NAME = "production-grade-tests";
const PACK_DIR = `marketplace/${PACK_NAME}`;

/** Kit files that ship inside a skill. The kit copy is the only source. */
const SHARED = {
  "scripts/guard-test-quality.mjs": "test-quality-gates/scripts/guard-test-quality.mjs",
  "scripts/guard-tests-changed.mjs": "test-quality-gates/scripts/guard-tests-changed.mjs",
  ".github/workflows/ci.template.yml": "test-quality-gates/assets/ci.template.yml",
  ".cursor/rules/test-quality.mdc": "test-quality-gates/assets/test-quality.mdc",
  ".cursor/rules/risk-checklist.mdc": "risk-edge-cases/assets/risk-checklist.mdc",
  ".cursor/rules/definition-of-done.mdc": "pre-review-check/assets/rules/definition-of-done.mdc",
  ".cursor/rules/self-review.mdc": "pre-review-check/assets/rules/self-review.mdc",
  ".cursor/rules/pr-description.mdc": "pre-review-check/assets/rules/pr-description.mdc",
  "tests/helpers": "risk-edge-cases/assets/helpers",
};

// Agensi's limits for uploads sent by an agent (stricter than the website's).
const MAX_FILES = 100;
const MAX_BYTES = 5 * 1024 * 1024;
const TEXT = /\.(md|mdc|mjs|ts|yml)$/;

// CRC32 table for standard ZIP archives
const CRC_TABLE = (() => {
  const t = new Uint32Array(256);
  for (let i = 0; i < 256; i++) {
    let c = i;
    for (let k = 0; k < 8; k++) {
      c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    }
    t[i] = c >>> 0;
  }
  return t;
})();

function crc32(buf) {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i++) {
    c = CRC_TABLE[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
  }
  return (c ^ 0xffffffff) >>> 0;
}

export function createZipBuffer(entries) {
  const localParts = [];
  const centralParts = [];
  let offset = 0;

  for (const { name, data } of entries) {
    const nameBuf = Buffer.from(name.replace(/\\/g, "/"), "utf8");
    const raw = Buffer.isBuffer(data) ? data : Buffer.from(data, "utf8");
    const compressed = zlib.deflateRawSync(raw);
    const crc = crc32(raw);

    const localHeader = Buffer.alloc(30);
    localHeader.writeUInt32LE(0x04034b50, 0);
    localHeader.writeUInt16LE(20, 4); // version needed
    localHeader.writeUInt16LE(0, 6); // flags
    localHeader.writeUInt16LE(8, 8); // deflate
    localHeader.writeUInt16LE(0, 10); // mod time
    localHeader.writeUInt16LE(0x5421, 12); // mod date
    localHeader.writeUInt32LE(crc, 14);
    localHeader.writeUInt32LE(compressed.length, 18);
    localHeader.writeUInt32LE(raw.length, 22);
    localHeader.writeUInt16LE(nameBuf.length, 26);
    localHeader.writeUInt16LE(0, 28);

    localParts.push(localHeader, nameBuf, compressed);

    const centralHeader = Buffer.alloc(46);
    centralHeader.writeUInt32LE(0x02014b50, 0);
    centralHeader.writeUInt16LE(20, 4);
    centralHeader.writeUInt16LE(20, 6);
    centralHeader.writeUInt16LE(0, 8);
    centralHeader.writeUInt16LE(8, 10);
    centralHeader.writeUInt16LE(0, 12);
    centralHeader.writeUInt16LE(0x5421, 14);
    centralHeader.writeUInt32LE(crc, 16);
    centralHeader.writeUInt32LE(compressed.length, 20);
    centralHeader.writeUInt32LE(raw.length, 24);
    centralHeader.writeUInt16LE(nameBuf.length, 28);
    centralHeader.writeUInt16LE(0, 30);
    centralHeader.writeUInt16LE(0, 32);
    centralHeader.writeUInt16LE(0, 34);
    centralHeader.writeUInt16LE(0, 36);
    centralHeader.writeUInt32LE(0, 38);
    centralHeader.writeUInt32LE(offset, 42);

    centralParts.push(centralHeader, nameBuf);
    offset += localHeader.length + nameBuf.length + compressed.length;
  }

  const centralDir = Buffer.concat(centralParts);
  const eocd = Buffer.alloc(22);
  eocd.writeUInt32LE(0x06054b50, 0);
  eocd.writeUInt16LE(0, 4);
  eocd.writeUInt16LE(0, 6);
  eocd.writeUInt16LE(entries.length, 8);
  eocd.writeUInt16LE(entries.length, 10);
  eocd.writeUInt32LE(centralDir.length, 12);
  eocd.writeUInt32LE(offset, 16);
  eocd.writeUInt16LE(0, 20);

  return Buffer.concat([...localParts, centralDir, eocd]);
}

function collectFiles(dir, prefix) {
  const out = [];
  for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, ent.name);
    const rel = prefix ? `${prefix}/${ent.name}` : ent.name;
    if (ent.isDirectory()) {
      out.push(...collectFiles(full, rel));
    } else {
      // LF everywhere, so a Windows checkout builds the same package.
      out.push({ name: rel, data: fs.readFileSync(full, "utf8").replace(/\r\n/g, "\n") });
    }
  }
  return out;
}

export function collectPack(rootDir) {
  const entries = collectFiles(path.join(rootDir, PACK_DIR), "");
  for (const [from, to] of Object.entries(SHARED)) {
    const full = path.join(rootDir, from);
    const name = `skills/${to}`;
    if (fs.statSync(full).isDirectory()) entries.push(...collectFiles(full, name));
    else entries.push({ name, data: fs.readFileSync(full, "utf8").replace(/\r\n/g, "\n") });
  }
  return entries.sort((a, b) => (a.name < b.name ? -1 : 1));
}

/** Returns every reason Agensi, or a buyer, would reject the package. */
export function validatePack(entries) {
  const problems = [];
  const names = new Set(entries.map((e) => e.name));
  const bytes = entries.reduce((n, e) => n + Buffer.byteLength(e.data), 0);
  if (entries.length > MAX_FILES) problems.push(`${entries.length} files, limit ${MAX_FILES}`);
  if (bytes > MAX_BYTES) problems.push(`${bytes} bytes, limit ${MAX_BYTES}`);
  if (names.size !== entries.length) problems.push("two files share a path");

  for (const { name, data } of entries) {
    if (!TEXT.test(name)) problems.push(`${name}: file type not expected`);
    if (/https?:\/\//.test(data)) problems.push(`${name}: links to another website`);
    if (/(?<![A-Za-z])[A-Za-z]:\\|\/Users\/|\/home\/|[\w.]+@(?!example)[\w-]+\.(?:com|io|ca)\b/.test(data)) {
      problems.push(`${name}: contains a personal path or email`);
    }
    if (!name.endsWith("SKILL.md")) continue;

    const dir = path.posix.dirname(name);
    const front = data.match(/^---\n([\s\S]*?)\n---\n/)?.[1] ?? "";
    const field = (key) => front.match(new RegExp(`^${key}: (.+)$`, "m"))?.[1] ?? "";
    // The top-level SKILL.md sits in the pack folder, which entry paths leave out.
    const folder = dir === "." ? PACK_NAME : path.posix.basename(dir);
    if (field("name") !== folder) problems.push(`${name}: name must match its folder`);
    const description = field("description");
    if (!description || description.length > 1024) problems.push(`${name}: description missing or too long`);
    if (/: /.test(description)) problems.push(`${name}: description needs YAML quoting`);
    for (const [, ref] of data.matchAll(/((?:skills|scripts|references|assets)\/[\w./-]*\w)/g)) {
      const target = path.posix.join(dir, ref);
      if (!names.has(target) && ![...names].some((n) => n.startsWith(`${target}/`))) {
        problems.push(`${name}: refers to missing ${ref}`);
      }
    }
  }
  return problems;
}

export function packageAgensi({
  rootDir = process.cwd(),
  outDir = path.join(rootDir, "dist"),
} = {}) {
  const entries = collectPack(rootDir);
  const problems = validatePack(entries);
  if (problems.length) throw new Error(`Package is not ready:\n${problems.join("\n")}`);

  const unpacked = path.join(outDir, PACK_NAME);
  fs.rmSync(unpacked, { recursive: true, force: true });
  for (const { name, data } of entries) {
    const file = path.join(unpacked, name);
    fs.mkdirSync(path.dirname(file), { recursive: true });
    fs.writeFileSync(file, data);
  }

  const zips = [];
  const writeZip = (name, files) => {
    const zipPath = path.join(outDir, `${name}.zip`);
    fs.writeFileSync(zipPath, createZipBuffer(files));
    zips.push(zipPath);
  };
  writeZip(PACK_NAME, entries);
  const skills = entries
    .filter((e) => e.name.endsWith("/SKILL.md"))
    .map((e) => path.posix.basename(path.posix.dirname(e.name)));
  for (const skill of skills) {
    writeZip(skill, entries
      .filter((e) => e.name.startsWith(`skills/${skill}/`))
      .map((e) => ({ ...e, name: e.name.slice("skills/".length) })));
  }
  return { zips, skills, unpacked, entries: entries.map((e) => e.name) };
}

const isMain =
  process.argv[1] &&
  path.resolve(process.argv[1]) === path.resolve(fileURLToPath(import.meta.url));

if (isMain) {
  const rootDir = process.cwd();
  const res = packageAgensi({ rootDir, outDir: path.resolve(process.argv[2] ?? "dist") });
  console.log(`Packaged ${res.entries.length} files, ${res.skills.length} skills`);
  for (const zip of res.zips) console.log(`  ${path.relative(rootDir, zip)}`);
}

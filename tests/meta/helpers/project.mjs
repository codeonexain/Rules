/** Throwaway project folders, and a runner for the kit's command-line scripts. */
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { afterEach } from "node:test";

const dirs = [];
afterEach(() => {
  for (const d of dirs.splice(0)) fs.rmSync(d, { recursive: true, force: true, maxRetries: 5 });
});
export function project(files) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "kit-"));
  dirs.push(dir);
  write(dir, files);
  return dir;
}
export function write(dir, files) {
  for (const [name, text] of Object.entries(files)) {
    const file = path.join(dir, name);
    fs.mkdirSync(path.dirname(file), { recursive: true });
    fs.writeFileSync(file, text);
  }
}
export function run(cwd, file, ...args) {
  const r = spawnSync(process.execPath, [file, ...args], { cwd, encoding: "utf8" });
  return { code: r.status, out: r.stdout + r.stderr };
}

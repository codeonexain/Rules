#!/usr/bin/env node
/**
 * Lists HTTP routes and whether any test file mentions each path.
 * Finds: Express/Fastify/Hono/Koa-style calls, NestJS, FastAPI and Flask
 * decorators, and Next.js app-router route files.
 * This is text matching: mounted prefixes are not resolved, and a mention is
 * not proof of a good test. Use it as a reading list.
 *
 * Usage: node route-inventory.mjs [rootDir]
 */
import fs from "node:fs";
import path from "node:path";

const root = path.resolve(process.argv[2] ?? process.cwd());
const SKIP = new Set([
  "node_modules", ".git", "dist", "build", "coverage", ".next", "vendor",
  ".venv", "venv", "__pycache__",
]);
const CODE = /\.(ts|tsx|js|jsx|mjs|cjs|mts|cts|py)$/i;
const TEST = /\.(test|spec)\.|(^|\/)(tests?|__tests__|e2e)\/|(^|\/)test_[^/]*\.py$|_test\.py$/i;

function walk(dir, out = []) {
  for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
    if (SKIP.has(ent.name)) continue;
    const full = path.join(dir, ent.name);
    if (ent.isDirectory()) walk(full, out);
    else if (ent.isFile() && CODE.test(ent.name)) out.push(full);
  }
  return out;
}

const VERBS = "get|post|put|patch|delete";
const CALL = new RegExp(
  `(?<![@\\w.])(?:app|server|fastify|api|\\w*[Rr]outer)\\.(${VERBS})\\s*\\(\\s*["'\`]([^"'\`]+)["'\`]`, "g");
const PY = new RegExp(`@\\w+\\.(${VERBS})\\(\\s*["']([^"']+)["']`, "g");
const FLASK = /@\w+\.route\(\s*["']([^"']+)["']([^)]*)\)/g;
const NEST_CTRL = /@Controller\(\s*(?:["'`]([^"'`]*)["'`])?\s*\)/;
const NEST = /@(Get|Post|Put|Patch|Delete)\(\s*(?:["'`]([^"'`]*)["'`])?\s*\)/g;
const NEXT = /export\s+(?:async\s+function|function|const)\s+(GET|POST|PUT|PATCH|DELETE)\b/g;

const lineOf = (src, index) => src.slice(0, index).split("\n").length;
const join = (...parts) =>
  "/" + parts.join("/").split("/").filter(Boolean).join("/");

function routesIn(rel, src) {
  const found = [];
  const add = (method, route, index) =>
    found.push({ method: method.toUpperCase(), route, rel, line: lineOf(src, index) });

  if (rel.endsWith(".py")) {
    for (const m of src.matchAll(PY)) add(m[1], m[2], m.index);
    for (const m of src.matchAll(FLASK)) {
      const methods = m[2].match(/["'](GET|POST|PUT|PATCH|DELETE)["']/g) ?? ["GET"];
      for (const verb of methods) add(verb.replace(/["']/g, ""), m[1], m.index);
    }
    return found;
  }
  // Fastify and Express both allow non-path keys such as app.get("env").
  for (const m of src.matchAll(CALL)) if (m[2].startsWith("/")) add(m[1], m[2], m.index);
  const ctrl = src.match(NEST_CTRL);
  if (ctrl) for (const m of src.matchAll(NEST)) add(m[1], join(ctrl[1] ?? "", m[2] ?? ""), m.index);
  const next = rel.match(/(?:^|\/)app\/(?:(.*)\/)?route\.[jt]sx?$/);
  if (next) {
    const route = join(...(next[1] ?? "").split("/").filter((s) => !/^\(.*\)$/.test(s)));
    for (const m of src.matchAll(NEXT)) add(m[1], route, m.index);
  }
  return found;
}

/** /orders/:id, /orders/{id}, /orders/<int:id> and /orders/[id] match any segment. */
function mentionPattern(route) {
  const body = route.split("/").filter(Boolean).map((seg) =>
    /^:|^\{.*\}$|^<.*>$|^\[.*\]$/.test(seg)
      ? "(?:\\$\\{[^}]*\\}|[^/\"'`\\s?]+)"
      : seg.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"),
  ).join("/");
  return new RegExp(`/${body}/?(?=["'\`?\\s]|$)`, "m");
}

const files = walk(root).map((f) => ({
  rel: path.relative(root, f).replaceAll("\\", "/"),
  src: fs.readFileSync(f, "utf8"),
}));
const tests = files.filter((f) => TEST.test(f.rel));
const routes = files.filter((f) => !TEST.test(f.rel)).flatMap((f) => routesIn(f.rel, f.src));

if (!routes.length) {
  console.log("No routes recognised. Build the inventory by reading the entry points.");
  process.exit(0);
}
const rows = routes.map((r) => {
  const re = mentionPattern(r.route);
  return { ...r, tests: tests.filter((t) => re.test(t.src)).map((t) => t.rel) };
});
rows.sort((a, b) => a.tests.length - b.tests.length || a.route.localeCompare(b.route));

console.log("| Method | Route | Defined at | Mentioned in tests |");
console.log("|--------|-------|------------|--------------------|");
for (const r of rows) {
  console.log(`| ${r.method} | ${r.route} | ${r.rel}:${r.line} | ${r.tests.join(", ") || "NONE"} |`);
}
const missing = rows.filter((r) => !r.tests.length).length;
console.log(`\n${rows.length} routes, ${missing} never mentioned in a test.`);

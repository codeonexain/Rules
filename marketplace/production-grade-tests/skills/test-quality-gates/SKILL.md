---
name: test-quality-gates
description: Adds CI checks that reject weak tests - focused or skipped tests, assertions that cannot fail, snapshot-only files, and source changes with no test. Use when setting up CI for a repo, when flaky or empty tests slip through review, or when AI-written tests need guardrails.
version: 1.0.0
tags: [testing, ci-cd, github-actions, code-quality]
---

# Test Quality Gates

Stop weak tests at the pull request, without adding a dependency.

## What is included

| File | Purpose |
|------|---------|
| `scripts/guard-test-quality.mjs` | Fails on focused tests, skips without a ticket, assertions that cannot fail, tests with no assertions, snapshot-only files, and tests that read source code. Warns when a file checks only status codes |
| `scripts/guard-tests-changed.mjs` | Fails when routes, services, controllers, handlers, resolvers or api code changes and no test does |
| `assets/ci.template.yml` | GitHub Actions workflow with both guards and slots for the other gates |
| `assets/test-quality.mdc` | The same standards as a Cursor rule |

The quality guard understands JavaScript, TypeScript, Python and Go tests.

## Steps

1. **Try before installing.** From the project root, using the path of this skill's folder:

   ```
   node <skill-folder>/scripts/guard-test-quality.mjs .
   ```

   Show the user the findings. Fix real problems in the tests. Do not loosen the guard to get a pass.

2. **Copy both guards** into the project's `scripts/` folder.

3. **Wire up CI.** If the project already has a workflow, add the two guard steps to it. Otherwise start from `assets/ci.template.yml`. Replace each TODO step with the project's own command, or delete the step and tell the user. TODO steps fail on purpose, so an unfinished gate never looks green.

4. **Prove each gate works.** Add a focused test and confirm that the first guard fails. On a branch, commit a change to a route with no test and confirm that the second one fails. Undo both.

5. **Tell the user** which gates are active, which you left out, and how to override them.

## Good to know

- `guard-tests-changed.mjs` compares with `origin/main` unless you pass another base. CI must check out full history (`fetch-depth: 0`). If it cannot compare, it fails with exit code 2.
- Override a justified case with `--reason "..."`, or with the `no-test-needed` label in the template.
- A skipped test passes only with a ticket number or link on the same line or the line above.
- Matching is by line. A banned pattern inside a string or comment is reported too.
- If the source folders have other names, edit the `SRC` pattern.
- The coverage numbers in the template are starting points. Set them at today's level and raise them over time.

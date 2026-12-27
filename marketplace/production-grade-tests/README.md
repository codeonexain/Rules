# Production-Grade Tests Pack

Five skills that make an AI coding agent write tests that catch real bugs, then prove it by breaking the code and watching the tests fail.

| Skill | Use it when | You get |
|-------|-------------|---------|
| test-gap-audit | You do not know what is untested | A route inventory and a ranked list of gaps |
| risk-edge-cases | You are testing payments, permissions, state changes or concurrent requests | Edge-case tests by risk area, plus six TypeScript helpers |
| mutation-proof | Tests pass and you want to know if they would catch a bug | A table showing which deliberate breaks were caught |
| test-quality-gates | You want CI to reject weak tests | Two guard scripts and a GitHub Actions template |
| pre-review-check | You are about to open a pull request | An abuse-path review and a PR description with evidence |

For a full pass on a codebase, use them in that order. Each one also works alone.

## Requirements

- Node.js 20 or newer for the scripts. They install nothing.
- Git for the changed-files guard.
- The checklists work with any language. The helpers are TypeScript.
- Route detection covers Express-style routers, NestJS, FastAPI, Flask and the Next.js app router.

## What the scripts do

- `route-inventory.mjs` and `guard-test-quality.mjs` only read files.
- `guard-tests-changed.mjs` runs `git diff`.
- `mutation-check.mjs` edits one source file at a time, runs the test command you give it, and restores the file.

None of them use the network.

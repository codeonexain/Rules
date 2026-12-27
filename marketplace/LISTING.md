# Agensi listing

Build the upload with `npm run package:agensi`. Upload `dist/production-grade-tests.zip` as a skill pack.

## Fields

- **Name:** Production-Grade Tests Pack
- **Category:** Testing & Debugging
- **Price:** $19 one-time
- **Version:** 1.0.0
- **Tags:** testing, mutation-testing, edge-cases, ci-cd, code-review, test-coverage, security, qa
- **Requires:** Node.js 20 or newer, Git

## Summary

Five skills that make your AI agent write tests that catch real bugs, then prove it by breaking your code and watching the tests fail. Covers payments, permissions, race conditions, CI checks and pull requests.

## What it does

- Lists your HTTP routes and shows which ones no test mentions
- Ranks the missing tests by the damage a bug there would cause
- Writes edge-case tests for payments, permissions, state changes, races, webhooks and migrations
- Breaks important lines one at a time, runs your tests, restores the code, and shows which bugs would have slipped through
- Adds CI checks that reject focused tests, unexplained skips and assertions that cannot fail
- Reviews a change before you open a pull request and writes the description with evidence

## Description

AI agents are good at writing tests that pass. That is the problem: a test can pass and still miss the bug.

This pack gives your agent a way to check. It finds the risky code, writes the tests a happy-path suite leaves out, then breaks the code on purpose. If no test fails, you know before your users do.

### What you get

- **test-gap-audit**: a route inventory and a ranked list of what to test first
- **risk-edge-cases**: five focused checklists with the exact outcome to assert, plus six TypeScript helpers
- **mutation-proof**: a script that breaks, tests and restores your code, and prints a results table
- **test-quality-gates**: two CI guard scripts and a GitHub Actions template
- **pre-review-check**: an abuse-path review and a pull request template

Use one skill alone, or all five in order.

### Try it

- "Audit this repo and tell me which three tests to write first."
- "Write edge-case tests for the refund endpoint."
- "Prove that our checkout tests would catch a real bug."

### Known limitations

- The checklists work with any language. The helpers are TypeScript.
- Route detection covers Express-style routers, NestJS, FastAPI, Flask and the Next.js app router. It matches text and does not resolve mounted prefixes.
- The CI guard reads JavaScript, TypeScript, Python and Go tests.
- mutation-proof runs your test command once for each break, so slow suites take longer.
- The CI template is for GitHub Actions, and you fill in your own project commands.

## Use cases

- Find what is untested in a codebase you inherited
- Test payments and refunds before launch
- Check that users cannot reach each other's data
- Find double-submit and race condition bugs
- Check whether AI-written tests are any good
- Block weak tests in CI
- Prepare a pull request for review

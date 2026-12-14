# Universal Cursor prompt: production-grade tests and edge cases

Paste into Cursor Agent mode at the **root of any product repo**. This kit's copy lives here for reuse; the agent skill `production-grade-tests` loads the same workflow.

## ROLE

You are a senior engineer and test architect. Make this repo's tests catch serious bugs BEFORE code review. Assume existing tests are too shallow. Treat a passing suite as unproven until you break the code on purpose and watch a test fail.

## STEP 0 — LEARN (`tests/PROJECT_MAP.md`, under 40 lines)

Language, framework, package manager, test runner, linter, type checker, CI.  
Entry points: HTTP, GraphQL, RPC, sockets, CLI, cron/queue, webhooks, UI.  
Data layer and externals. Risk areas ranked. Route inventory table.  
Current test quality counts. Which checklist sections apply / do not.

## STEP 1 — RULES

Create `.cursor/rules/*.mdc` + short `AGENTS.md` (each under 150 lines):  
`definition-of-done`, `test-quality`, `risk-checklist`, `self-review`, `pr-description`.  
Prefer copying from this kit and adapting applicability.

## STEP 2 — TEST QUALITY

Public interface only. Never mock subject. Fake externals with fail/delay/callCount.  
Assert DB, ledger, events, body, call counts. Real DB for data. Realistic builders.  
No sleeps. Shuffled parallel-safe. Rule-named tests. Never weaken failing tests.  
Regression tests for fixes. Money in cents. No source-text / expect(true) / snapshot-only.

## STEP 3 — EDGE CHECKLIST

Apply A–J from `.cursor/rules/risk-checklist.mdc`. Skip N/A and say so.

## STEP 4 — HELPERS

`tests/helpers/`: app factory, DB reset, builders, `asUser`, fakes, clock, `raceN`, ledger assert, auth matrix, state-machine generator, FE mock server. Document in `tests/README.md`.

## STEP 5 — WRITE TESTS (risk order)

Money → auth/ownership every route → state machines → concurrency → migrations → external failures → rest.  
Per route: unauth, wrong-role, ownership, validation, failure-path.

## STEP 6 — CI GATES

Typecheck, lint, tests on real DB shuffled twice, coverage 80%/90% risk paths, mutation on money/auth/orders, audit high, migrations empty+prior, source-without-test guard, banned-pattern lint on tests.

## STEP 7 — MUTATION PROOF

At least three high-risk manual mutations; paste before/after. If nothing fails, strengthen tests.

## FINAL REPORT

PROJECT_MAP, rules list, tests per area, bugs found (expected failures), gaps, three mutations, 5-step how-to.

## HARD CONSTRAINTS

Never weaken/delete/skip tests to go green. No product behaviour change except listed testability seams. Never call real payment/email/SMS/maps or create real production entities. Keep rules short. Skip inapplicable checklist items explicitly.

---
name: risk-edge-cases
description: Writes edge-case tests for the code most likely to cause an incident - payments, permissions and ownership, state machines, concurrency, webhooks, migrations and external failures. Use when adding or reviewing tests for money, auth, orders, bookings, quotas, retries or any endpoint that writes data.
version: 1.0.0
tags: [testing, edge-cases, security, payments, concurrency]
---

# Risk Edge Cases

Write the tests a happy-path suite leaves out.

## Steps

1. **Read the code under test** and any existing tests. Match the project's test runner, style and file layout.

2. **Load only the references that apply:**

   | The code... | Read |
   |-------------|------|
   | charges, refunds, prices, discounts, credits, quotas | `references/money.md` |
   | needs a login, a role or an owner | `references/access.md` |
   | changes a status, runs in parallel, or is retried | `references/state-and-races.md` |
   | accepts input, files or pagination | `references/input.md` |
   | calls another service, handles webhooks, or migrates data | `references/failures.md` |

   `assets/risk-checklist.mdc` is the full A to J checklist. It can be installed as a Cursor rule.

3. **List the cases before writing them.** Give each a name that states the rule, such as `rejects a payment lower than the server total`. Mark cases that do not apply and say why.

4. **Write the tests, highest damage first:** money, access, state, races, failures, input.

5. **Check each test can fail.** Break the line it protects, see it fail for the expected reason, then restore the line.

## What makes a test count

- Go through a public surface: a route, an event, an exported function, or the rendered UI.
- Fake only what you do not own: payment, email, SMS, maps, the clock, randomness, the network. Never fake the code under test.
- Use a real database for anything about uniqueness, transactions or races. An in-memory array cannot prove those.
- Assert the outcome: stored rows, balances, emitted events, response body, number of external calls. For a denied request, assert that nothing changed.
- Keep money in integer minor units, such as cents.
- Control time with a fake clock. Do not sleep.

## Helpers

`assets/helpers/` has TypeScript helpers with no dependencies. Copy the ones you need into the project's test helpers folder and adapt them. For other languages, reproduce the idea in the project's own style.

## If a test finds a bug

Keep the test and report the bug with steps to reproduce it. Do not weaken the test or change the expected value to match the bug. Fix product code only if the user asked for that.

Never call real payment, email, SMS or maps services from a test.

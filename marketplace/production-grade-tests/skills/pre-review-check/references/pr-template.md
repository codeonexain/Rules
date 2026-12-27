# PR description template

## What and why

One or two sentences. Say what users will notice.

## Risks

| Way it could break | Covered by |
|--------------------|------------|
| Second click sends a second refund | `refunds.test.ts`: refunds once when submitted twice |
| Support staff refund above their limit | Gap: limit rules are not defined yet |

## Evidence

- Checks run, with results:
- Line broken on purpose, and the test that failed:
- For a bug fix, the test that fails on the old code:

## Similar code checked

Search used, places found, and what was done about each.

## Migration

Tested from empty, tested from the last release, how to roll back.

## Known gaps

What is not covered, and why that is acceptable for now.

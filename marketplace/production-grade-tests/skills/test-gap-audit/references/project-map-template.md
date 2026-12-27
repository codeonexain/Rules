# Project map

Mapped on: <date> at commit <sha>

## Stack

| Item | Value | Source |
|------|-------|--------|
| Language and framework | | |
| Test command, and its result today | | |
| Database and migrations | | |
| External services | | |

## Entry points that write data

Use yes, no, or n/a. "Yes" means you read the test.

| Entry point | Defined at | Who may call it | Denied | Rejected | Failed | Repeated | Outcome checked |
|-------------|------------|-----------------|--------|----------|--------|----------|-----------------|
| POST /orders/:id/pay | src/orders.ts:42 | order owner | no | yes | no | no | status only |

## Ranked gaps

| Rank | Gap | What could happen | Evidence | Test to add |
|------|-----|-------------------|----------|-------------|
| 1 | Pay does not check the order's owner | A user pays or views a stranger's order | src/orders.ts:42, no matching test | returns 403 and leaves the order unchanged when another user pays |

## Not applicable

| Risk area | Why |
|-----------|-----|

## Not checked

List anything you did not open.

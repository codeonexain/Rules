# PROJECT_MAP

Repo: `Rules` (meta kit — portable production-grade test + Cursor rules framework)  
Mapped: 2026-10-24 · Under 40 lines by design

## Stack

| Item | Detected |
|------|----------|
| Language / framework | None (documentation + Cursor rules kit; no app runtime) |
| Package manager | None yet (optional Node scripts for CI guards) |
| Test runner / linter / type checker | N/A until adopted by a product repo |
| CI | Template only: `.github/workflows/ci.template.yml` |

## Entry points

None. This repo is not an HTTP/GraphQL/RPC/CLI/UI product. It ships rules, prompts, helper templates, and CI gates to paste into product repos.

## Data / externals

No database, ORM, cache, queue, payments, maps, email, auth providers, or AI APIs.

## Risk areas (ranked for *product* repos that adopt this kit)

1. Money / ledgers / refunds  
2. AuthN / AuthZ / IDOR  
3. Personal data  
4. State machines (orders, bookings, subscriptions)  
5. Irreversible actions (delete, send, charge, publish)  
6. Migrations  

In *this* repo: documentation integrity and CI-guard false negatives only.

## Route / handler inventory

| Entry point | Method | Auth | Roles | Owner rule | Writes | Calls |
|-------------|--------|------|-------|------------|--------|-------|
| — | — | — | — | — | — | — |

No routes. When applying to a product repo, replace this table from code search.

## Current test setup (this kit)

| Metric | Value |
|--------|-------|
| Product tests | 0 (no product code) |
| Status-only asserts | 0 |
| Mocks of unit under test | 0 |
| Real DB hits | 0 |
| Guard / meta scripts | see `scripts/` |

## Checklist applicability (this kit)

| Area | Applies here? |
|------|----------------|
| A Input/validation | No — no product inputs |
| B AuthZ / IDOR | No |
| C Money / quotas | No |
| D State machines | No |
| E Concurrency / idempotency | No |
| F Data / migrations | No |
| G External services | No |
| H Frontend / UX | No |
| I Security / privacy | Partial — secrets must not land in kit docs; guard scripts |
| J Performance | No |

**Applies fully when pasted into a product repo.** Skip non-applicable sections there and say so in that repo's `PROJECT_MAP.md`.

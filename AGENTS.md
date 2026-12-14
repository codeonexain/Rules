# AGENTS.md

Short contract for any agent working in a repo that adopted this kit.

## Done means

1. Tests shipped with the change.
2. You broke the key line; a test failed; then you fixed it.
3. Risk checklist items that apply are covered (see `.cursor/rules/risk-checklist.mdc`).
4. No test mocks its own subject.
5. Lint, types, and full test suite pass (shuffled when configured).
6. Self-review completed (`.cursor/rules/self-review.mdc`).

## Non-negotiables

- Public interface only (route, event, export, UI).
- Mock only true externals (payment, email, maps, clock, RNG, network).
- Assert stored data, events, body shape, call counts — never status alone.
- Prefer real DB for data paths.
- Never delete/skip/weaken a failing test to go green.
- Never call real payment/email/SMS/maps or create real production users/orders.
- Do not change product behaviour except listed testability seams (clock/client inject).

## Where things live

| Artifact | Path |
|----------|------|
| Project map + route inventory | `tests/PROJECT_MAP.md` |
| Test helpers | `tests/helpers/` |
| How to write a test | `tests/README.md` |
| Cursor rules | `.cursor/rules/*.mdc` |
| Universal prompt | `PROMPT.md` |
| CI template | `.github/workflows/ci.template.yml` |

## Order of work for new risk surface

Money → auth/ownership every route → state machines → concurrency/idempotency → migrations → external failures → rest.

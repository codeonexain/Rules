# Production-grade tests kit (Cursor)

Portable rules, helpers, CI gates, and agent skill for catching real bugs — not happy-path theatre.

## Use on any product repo

1. Copy `.cursor/rules/`, `AGENTS.md`, `tests/helpers/`, `scripts/guard-*.mjs`, and `.github/workflows/ci.template.yml`.
2. In Agent mode at the product root, run the workflow in `PROMPT.md` (or invoke skill **production-grade-tests**).
3. Fill `tests/PROJECT_MAP.md` from the real codebase; delete N/A inventiveness.

## This repo

Meta kit only — no product routes. See `tests/PROJECT_MAP.md` and `FINAL_REPORT.md`.

```bash
npm test
npm run guard:test-quality
```

## Sell on Agensi

The pack lives in `marketplace/production-grade-tests/`. The build adds the guards, helpers and rules from this repo, checks the package, and writes ZIPs to `dist/`. Listing copy is in `marketplace/LISTING.md`.

```bash
npm run package:agensi
```

Tests need Node.js 22.18 or newer, because they import the TypeScript helpers directly.

## Memory / skill

- Personal skill: `~/.cursor/skills/production-grade-tests/SKILL.md`
- Agent store: `production-grade-tests-memory.md`

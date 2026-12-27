---
name: production-grade-tests
description: Routes test work to five focused skills that find untested code, write edge-case tests, prove tests catch real bugs, add CI checks and review a change before a pull request. Use when the user wants stronger tests, asks what is untested, doubts that passing tests catch bugs, or wants a full test pass on a codebase.
version: 1.0.0
tags: [testing, mutation-testing, edge-cases, ci-cd, code-review, qa]
---

# Production-Grade Tests

This pack holds five skills. Pick the one that fits the request, read its file, and follow it.

| The user wants to | Read |
|-------------------|------|
| Know what is untested or where to start | `skills/test-gap-audit/SKILL.md` |
| Test payments, permissions, state changes, races or failures | `skills/risk-edge-cases/SKILL.md` |
| Know whether passing tests would catch a real bug | `skills/mutation-proof/SKILL.md` |
| Make CI reject weak tests | `skills/test-quality-gates/SKILL.md` |
| Check a change before opening a pull request | `skills/pre-review-check/SKILL.md` |

## Steps

1. Choose one skill from the table. For a full pass on a codebase, use all five in the order shown.
2. Read only the skill you are using now. Open the next one when you reach it.
3. Resolve paths inside a skill from that skill's own folder. Where it says `<skill-folder>`, use the folder that holds its SKILL.md.
4. Finish each skill's report before you start the next, and carry its findings forward.

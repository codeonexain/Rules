---
name: production-grade-tests
description: >-
  Learns a repo, writes PROJECT_MAP.md, installs Cursor test/risk rules, shared
  helpers, high-risk edge-case tests, CI gates, and mutation proof. Use when the
  user asks for production-grade tests, edge-case checklist, test architecture,
  or pastes the universal production-grade tests prompt.
---

# Production-grade tests

Project-local copy. Canonical workflow: [PROMPT.md](../../../PROMPT.md).  
Personal install: `~/.cursor/skills/production-grade-tests/SKILL.md`.

## Execute in order

0. `tests/PROJECT_MAP.md` (<40 lines) — stack, entries, risks, inventory, applicability  
1. `.cursor/rules/*.mdc` + `AGENTS.md`  
2–3. Enforce test-quality + risk-checklist (skip N/A)  
4. `tests/helpers/` + `tests/README.md`  
5. Tests highest risk first; per-route auth/validation/failure  
6. CI gates (template in `.github/workflows/ci.template.yml`)  
7. ≥3 mutation proofs  
8. FINAL_REPORT

Hard constraints: no weakening tests; no real external prod calls; no invented product behaviour; list every testability seam.

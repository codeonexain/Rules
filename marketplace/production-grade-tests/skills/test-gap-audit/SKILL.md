---
name: test-gap-audit
description: Maps a codebase's entry points, finds which routes and risky operations have no meaningful test, and ranks the gaps by damage. Use when the user asks what is untested, where to start with tests, whether coverage can be trusted, or wants a test plan for an existing repo.
version: 1.0.0
tags: [testing, test-coverage, audit, qa]
---

# Test Gap Audit

Find the untested code that would hurt most. Do not write tests during the audit.

## Steps

1. **Identify the stack** from the manifests and CI config: language, framework, test runner, database, external services. Note the exact command that runs the tests, and run it. A suite that is already red is the first finding.

2. **List the routes.** Run the bundled script from the project root, using the path of this skill's folder:

   ```
   node <skill-folder>/scripts/route-inventory.mjs .
   ```

   It matches text, so correct it by reading the code: add mounted prefixes, and add what it cannot see (queues, cron jobs, webhooks, GraphQL, sockets, CLI commands).

3. **Judge the tests that exist.** For each route or job that writes data, open its tests and record which of these are present:
   - denied: no login, wrong role, another user's resource
   - rejected: invalid or hostile input
   - failed: a dependency times out or errors
   - repeated: the same request twice, or at the same time
   - outcome: the assertion checks stored data, not only a status code

4. **Rank the gaps** by damage first, then by likelihood:
   1. Money moves or is miscounted
   2. One user reads or changes another's data
   3. An action that cannot be undone (delete, send, publish)
   4. A record reaches an impossible state
   5. A migration loses data
   6. Everything else

5. **Write the report** to `tests/PROJECT_MAP.md` using `references/project-map-template.md`. If the file exists, update it and keep what the team wrote.

## Rules

- Cite `file:line` for every gap. If you did not open the test, write "not checked".
- A route mentioned in a test is not a tested route.
- Do not report a coverage percentage unless you ran the coverage tool.
- Say which risk areas do not apply, so silence is never mistaken for safety.

## Finish

Tell the user the three gaps to close first, what could go wrong in each, and the test that would close it.

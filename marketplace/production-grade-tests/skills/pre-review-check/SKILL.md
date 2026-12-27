---
name: pre-review-check
description: Reviews a finished change before a pull request - lists how it could be abused or broken, matches each risk to a test, finds sibling code with the same problem, and writes a PR description with evidence. Use before opening a PR, when the user asks if a change is done or safe to merge, or after a bug fix.
version: 1.0.0
tags: [code-review, pull-requests, testing, quality]
---

# Pre-Review Check

Find what a careful reviewer would find, before they do.

## Steps

1. **Read the whole diff** against the base branch, including files you did not expect to change. State in one sentence what the change does.

2. **Name the risks it touches:** money, access, personal data, state changes, actions that cannot be undone, migrations, or none.

3. **List the most likely ways to break or abuse it.** Aim for five on risky changes. Fewer is fine for small ones. Be specific: "a second click sends a second refund", not "concurrency issues".

4. **Match each one to a test** by file and name. Open the test and confirm that it checks the outcome. If there is none, write it or record the gap.

5. **Search for siblings.** The same bug often lives in more than one place. Search the repo for:
   - other routes, verbs and roles that reach the same data
   - other code that writes the same field
   - other platforms or payment methods with a copy of the logic

   Record the search you ran and what you found.

6. **Prove the key test.** Break the line that matters most, see the test fail, then restore it. For a bug fix, confirm that the new test fails on the old code.

7. **Run the project's full checks:** tests, lint, types. Report the actual results.

8. **Write the PR description** from `references/pr-template.md`. Leave out sections that do not apply.

## Verdict

End with one of these:

- **Ready**: checks pass and every serious risk has a test that you saw fail.
- **Ready with known gaps**: list each gap and who should accept it.
- **Not ready**: list what blocks it, worst first.

## Rules

- Do not say "all cases covered". Say what you checked.
- If you did not run something, write "not run" and why.
- Do not grow the change. Report unrelated problems separately.

`assets/rules/` holds the same standards as Cursor rules, for teams that want them always on.

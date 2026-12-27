---
name: mutation-proof
description: Proves whether tests catch real bugs by breaking important lines one at a time, running the suite, and restoring each file. Use when tests pass but may be shallow, after writing tests for money or auth code, or when a reviewer asks for evidence that tests work.
version: 1.0.0
tags: [testing, mutation-testing, test-quality, verification]
---

# Mutation Proof

A passing test proves nothing until it has failed for the right reason. Break the code on purpose and see whether anyone notices.

## Steps

1. **Start from a safe place.** Run `git status`. If the files you plan to break have uncommitted changes, tell the user first. The script restores files exactly, but a commit is a better backup.

2. **Choose 3 to 8 breaks** that would each cause a real incident. Read the code and pick from `references/choosing-mutations.md`. Avoid breaks that stop the code compiling, since any test catches those.

3. **Write a plan** in a temporary file. Each `find` must occur exactly once in its file, so include enough of the line:

   ```json
   [
     {
       "file": "src/orders/pay.ts",
       "find": "if (paidCents < order.totalCents)",
       "replace": "if (paidCents < 0)",
       "why": "accepts underpayment"
     }
   ]
   ```

4. **Run it** from the project root, using the path of this skill's folder and the narrowest test command that should catch the breaks:

   ```
   node <skill-folder>/scripts/mutation-check.mjs --plan plan.json --test "npm test"
   ```

   Use `--timeout <seconds>` for slow suites. The default is 300 for each run. If the test runner uses a cache or the project needs a build, include that in the command.

5. **Read the evidence.**
   - **CAUGHT**: check that the failing test is about the broken rule. A syntax error or an unrelated failure is not a catch.
   - **SURVIVED**: the tests would let this bug ship. Add or strengthen a test, then run the plan again.
   - **TIMED OUT**: usually an endless loop. Rerun with a longer timeout before you count it.

6. **Report** the final table, the tests you added, and any survivor you left with the reason.

## Rules

- Never edit the code or the plan just to turn a survivor into a catch.
- If a break changes nothing a user could observe, say it is equivalent and replace it with another.
- Do not run this against a suite that touches production services or data.
- Do not edit the project while the script is running.
- If a run is killed, a `.mutation-backup` file sits next to the source file and holds the original. Restore from it, then delete it.

## No Node.js?

Do the same by hand: break one line, run the tests, record the failing test, restore the line, and confirm with `git diff`.

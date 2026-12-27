# Choosing mutations

Choose breaks that a tired developer could really make.

| Area | Break | What a survivor means |
|------|-------|------------------------|
| Price check | `<` becomes `<=`, or compare with 0 | The boundary is untested |
| Totals | Drop tax, discount or quantity from the sum | Amounts are not checked exactly |
| Refund | Remove the check on what was already refunded | Double refunds can ship |
| Ownership | Remove `ownerId` from the query filter | One user can reach another's data |
| Role check | Return true | The denied path is untested |
| Allowed fields | Pass the whole request body to the update | Clients can set `role` or `price` |
| State check | Remove the "is it still pending" condition | Illegal transitions are untested |
| Idempotency | Skip the lookup of the existing key | Retries can charge twice |
| Transaction | Move one write outside it | Partial writes are untested |
| Webhook | Skip signature verification | Forged events are untested |
| Error handling | Swallow the error and return success | Failures are hidden |
| Expiry | Flip the comparison, or drop the time zone | Time limits are untested |

## Good and poor choices

Good: `order.ownerId !== user.id` becomes `false`. It compiles, looks plausible, and lets strangers in.

Poor: deleting an import, renaming a function, or changing a log message. The first two break everything, and the last breaks nothing that matters.

## When a mutation survives

Ask which of these is true:

1. No test runs the line. Write one.
2. A test runs it but checks only the status. Assert the stored outcome.
3. The code under test is faked. Use the real code.
4. Another check also blocks the bug. That may be good design. Note it, then break both checks together.

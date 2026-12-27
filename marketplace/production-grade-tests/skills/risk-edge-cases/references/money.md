# Money and quotas

Each case lists what to do and what to assert.

## Amounts

| Case | Assert |
|------|--------|
| Client sends a lower price or total than the server's | Rejected, no charge made, order unchanged |
| Amount is 0, negative, fractional cents, or a string | Rejected before the payment provider is called |
| Three items at 33.33% off | Line totals add up to the order total exactly |
| Discount larger than the order | Total stops at 0, never negative |
| Two single-use coupons, or one used twice | Only what the rules allow is applied |
| Currency differs from the order's | Rejected |

## Charging

| Case | Assert |
|------|--------|
| Same idempotency key sent twice | One charge, one order, same response |
| Same key with a different amount | Rejected, not silently replayed |
| Five pay requests at once | One charge row, provider called once |
| Provider succeeds, then saving the order fails | Refunded, or stored in a state a job can recover. Assert which |
| Provider times out | Not marked paid or failed until the real result is known |

## Refunds and webhooks

| Case | Assert |
|------|--------|
| Refund more than was paid, or refund twice | Rejected, balance unchanged |
| Several partial refunds up to the total | Accepted. One more cent is rejected |
| The same webhook delivered twice | One effect |
| Refund webhook arrives before the payment webhook | Final state is still correct |
| Bad signature, or an unknown event type | Bad signature rejected. Unknown type acknowledged with no effect |

## Quotas

Test at the limit minus 1, at the limit, and at the limit plus 1. Then send parallel requests when one unit is left and assert that one succeeds.

## The invariant

After every scenario: charges minus refunds equals what the order says was paid, and every ledger reference is unique. `assertLedgerMatchesOrder` in the helpers checks both.

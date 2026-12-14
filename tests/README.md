# Tests (kit)

This repository is a **portable kit**, not a product. Product suites live in the target app after you copy `.cursor/rules`, `AGENTS.md`, `tests/helpers`, and CI templates.

## How to add a new test in 5 steps

1. **Map the surface** — find the public entry (route/event/export/UI) in `PROJECT_MAP.md` or add a row.
2. **Pick checklist rows** — from `.cursor/rules/risk-checklist.mdc`, only what applies (auth, money, concurrency, …).
3. **Use helpers** — `asUser(role)`, builders, fakes with `failNext`/`delay`/`callCount`, real DB reset. Do not mock the subject.
4. **Name the rule** — e.g. `rejects payment lower than the server total`. Assert DB/ledger/body/call counts, not status alone.
5. **Prove it** — break the key production line; confirm the new test fails; restore; commit tests with the fix.

## Example (payment underpay — adapt to your HTTP client)

```ts
import { buildOrder, buildUser } from "./helpers/builders";
import { createPaymentGatewayFake } from "./helpers/fakeControls";

test("rejects payment lower than the server total", async () => {
  const user = buildUser();
  const order = buildOrder({ ownerId: user.id, totalCents: 3000 });
  const payments = createPaymentGatewayFake();
  // await seed(order); await asUser(user).post(`/orders/${order.id}/pay`, { amountCents: 1 });
  // expect(res.status).toBe(400);
  // expect(await getOrder(order.id)).toMatchObject({ status: "pending_payment" });
  // expect(payments.callCount()).toBe(0);
  void order;
  void payments;
});
```

## Helper index

See `helpers/README.md`.

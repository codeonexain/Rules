import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { assertAuthMatrix } from "../helpers/authMatrix.ts";
import { buildOrder } from "../helpers/builders.ts";
import { createFakeClock } from "../helpers/fakeClock.ts";
import { createPaymentGatewayFake } from "../helpers/fakeControls.ts";
import { assertLedgerMatchesOrder } from "../helpers/ledgerAssert.ts";
import { assertOneWinner, raceN } from "../helpers/raceN.ts";

const row = (type, amountCents, reference) => ({ orderId: "o1", type, amountCents, reference });
const ledger = (orderState, rows, extra = {}) => () =>
  assertLedgerMatchesOrder({ orderId: "o1", orderState, orderTotalCents: 3000, rows, ...extra });

describe("ledger assert", () => {
  it("accepts a paid order whose net equals the total", ledger("paid", [row("charge", 3000, "p1")]));
  it("rejects a paid order that is one cent short", () => {
    assert.throws(ledger("paid", [row("charge", 2999, "p1")]), /net 2999 != total 3000/);
  });
  it("rejects a replayed reference", () => {
    assert.throws(ledger("paid", [row("charge", 3000, "p1"), row("charge", 0, "p1")]), /duplicate/);
  });
  it("accepts a full refund", ledger("refunded", [row("charge", 3000, "p1"), row("refund", 3000, "r1")]));
  it("rejects a refunded order that was never charged", () => {
    assert.throws(ledger("refunded", []), /both a charge and a refund/);
  });
  it("rejects a partial refund that does not match", () => {
    const rows = [row("charge", 3000, "p1"), row("refund", 1000, "r1")];
    ledger("partial_refund", rows, { refundedCents: 1000 })();
    assert.throws(ledger("partial_refund", rows, { refundedCents: 999 }), /partial refund/);
  });
});

describe("payment fake", () => {
  const input = { amountCents: 500, orderId: "o1", idempotencyKey: "k1" };
  it("fails once when told to, then charges once per idempotency key", async () => {
    const pay = createPaymentGatewayFake();
    pay.failNext(new Error("gateway down"));
    await assert.rejects(pay.charge(input), /gateway down/);
    assert.equal(pay.charges.length, 0);
    await pay.charge(input);
    await pay.charge(input);
    assert.equal(pay.charges.length, 1);
    assert.equal(pay.callCount(), 3);
  });
});

describe("races", () => {
  const won = (r) => r.status === 201;
  it("accepts one winner among resolved conflicts", async () => {
    let taken = false;
    const results = await raceN(async () => {
      if (taken) return { status: 409 };
      taken = true;
      return { status: 201 };
    }, 5);
    assert.equal(results.length, 5);
    assertOneWinner(results, won);
  });
  it("rejects two winners", async () => {
    const results = await raceN(async () => ({ status: 201 }), 2);
    assert.throws(() => assertOneWinner(results, won), /got 2/);
  });
});

describe("auth matrix", () => {
  it("reports every role with a wrong status", async () => {
    await assert.rejects(
      assertAuthMatrix({
        name: "DELETE /orders/:id",
        expect: { anon: 401, otherUser: 403, owner: 204 },
        call: async () => ({ status: 204 }),
      }),
      /anon: expected 401, got 204\n {2}otherUser: expected 403, got 204$/,
    );
  });
  it("rejects a matrix with no denied role", async () => {
    await assert.rejects(
      assertAuthMatrix({ name: "x", expect: { owner: 200 }, call: async () => ({ status: 200 }) }),
      /no denied role/,
    );
  });
});

describe("clock and builders", () => {
  it("moves time only when told", () => {
    const clock = createFakeClock(new Date(0));
    clock.advance(1500);
    assert.equal(clock.now().getTime(), 1500);
  });
  it("totals an order from its line items", () => {
    assert.equal(buildOrder({ lineItems: [{ sku: "a", qty: 3, unitCents: 333 }] }).totalCents, 999);
  });
});

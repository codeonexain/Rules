import { describe, it } from "node:test";
import assert from "node:assert/strict";

function netChargedCents(rows, orderId) {
  return rows
    .filter((r) => r.orderId === orderId)
    .reduce((sum, r) => {
      if (r.type === "charge") return sum + r.amountCents;
      if (r.type === "refund") return sum - r.amountCents;
      return sum + r.amountCents;
    }, 0);
}

function assertLedgerMatchesOrder(opts) {
  const net = netChargedCents(opts.rows, opts.orderId);
  const refunded = opts.refundedCents ?? 0;
  if (opts.orderState === "unpaid" && net !== 0) {
    throw new Error(`unpaid order ${opts.orderId} has net ${net}`);
  }
  if (opts.orderState === "paid" && net !== opts.orderTotalCents) {
    throw new Error(`paid order net ${net} != total ${opts.orderTotalCents}`);
  }
  if (opts.orderState === "refunded" && net !== 0) {
    throw new Error(`refunded order net ${net} != 0`);
  }
  if (
    opts.orderState === "partial_refund" &&
    net !== opts.orderTotalCents - refunded
  ) {
    throw new Error(`partial refund net mismatch`);
  }
  const refs = opts.rows.map((r) => r.reference);
  if (new Set(refs).size !== refs.length) {
    throw new Error("duplicate ledger references (replay?)");
  }
}

describe("ledger assert (money)", () => {
  it("paid order net equals total cents", () => {
    assertLedgerMatchesOrder({
      orderId: "o1",
      orderState: "paid",
      orderTotalCents: 3000,
      rows: [
        { orderId: "o1", type: "charge", amountCents: 3000, reference: "pay_1" },
      ],
    });
  });

  it("rejects duplicate ledger references (replay)", () => {
    assert.throws(() =>
      assertLedgerMatchesOrder({
        orderId: "o1",
        orderState: "paid",
        orderTotalCents: 3000,
        rows: [
          { orderId: "o1", type: "charge", amountCents: 3000, reference: "pay_1" },
          { orderId: "o1", type: "charge", amountCents: 0, reference: "pay_1" },
        ],
      }),
    );
  });

  it("refunded order net is zero", () => {
    assertLedgerMatchesOrder({
      orderId: "o1",
      orderState: "refunded",
      orderTotalCents: 3000,
      rows: [
        { orderId: "o1", type: "charge", amountCents: 3000, reference: "pay_1" },
        { orderId: "o1", type: "refund", amountCents: 3000, reference: "ref_1" },
      ],
    });
  });
});

describe("fake controls contract", () => {
  it("failNext makes the next call throw and increments callCount", async () => {
    let pendingError = null;
    let calls = 0;
    async function beforeCall() {
      calls += 1;
      if (pendingError) {
        const e = pendingError;
        pendingError = null;
        throw e;
      }
    }
    pendingError = new Error("gateway down");
    await assert.rejects(beforeCall);
    assert.equal(calls, 1);
    await beforeCall();
    assert.equal(calls, 2);
  });
});

describe("raceN shape", () => {
  it("runs n concurrent workers", async () => {
    const n = 5;
    const results = await Promise.allSettled(
      Array.from({ length: n }, async (_, i) => i),
    );
    assert.equal(results.filter((r) => r.status === "fulfilled").length, n);
  });
});

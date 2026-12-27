/** Money helpers — amounts are integer cents. */

export type LedgerRow = {
  orderId: string;
  type: "charge" | "refund" | "adjust";
  amountCents: number;
  reference: string;
};

export function netChargedCents(rows: LedgerRow[], orderId: string): number {
  return rows
    .filter((r) => r.orderId === orderId)
    .reduce((sum, r) => {
      if (r.type === "charge") return sum + r.amountCents;
      if (r.type === "refund") return sum - r.amountCents;
      return sum + r.amountCents;
    }, 0);
}

export function assertLedgerMatchesOrder(opts: {
  rows: LedgerRow[];
  orderId: string;
  orderState: "unpaid" | "paid" | "refunded" | "partial_refund";
  orderTotalCents: number;
  refundedCents?: number;
}): void {
  const net = netChargedCents(opts.rows, opts.orderId);
  const refunded = opts.refundedCents ?? 0;
  if (opts.orderState === "unpaid" && net !== 0) {
    throw new Error(`unpaid order ${opts.orderId} has net ${net}`);
  }
  if (opts.orderState === "paid" && net !== opts.orderTotalCents) {
    throw new Error(`paid order net ${net} != total ${opts.orderTotalCents}`);
  }
  if (opts.orderState === "refunded") {
    if (net !== 0) throw new Error(`refunded order net ${net} != 0`);
    const types = opts.rows.filter((r) => r.orderId === opts.orderId).map((r) => r.type);
    if (!types.includes("charge") || !types.includes("refund")) {
      throw new Error("refunded order needs both a charge and a refund row");
    }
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

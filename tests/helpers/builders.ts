/** Realistic builders — extend per product domain; never ship one-field toys. */

let seq = 0;
function next(prefix: string): string {
  seq += 1;
  return `${prefix}_${seq}_${Date.now()}`;
}

export function resetBuilderSeq(): void {
  seq = 0;
}

export function buildUser(overrides: Partial<{
  id: string;
  email: string;
  role: "user" | "admin" | "banned";
  displayName: string;
}> = {}) {
  const id = overrides.id ?? next("user");
  return {
    id,
    email: overrides.email ?? `${id}@example.test`,
    role: overrides.role ?? "user",
    displayName: overrides.displayName ?? "Test User",
    createdAt: new Date("2026-01-01T00:00:00.000Z").toISOString(),
  };
}

export function buildOrder(overrides: Partial<{
  id: string;
  ownerId: string;
  totalCents: number;
  currency: string;
  status: "draft" | "pending_payment" | "paid" | "cancelled" | "refunded";
  lineItems: { sku: string; qty: number; unitCents: number }[];
}> = {}) {
  const lineItems = overrides.lineItems ?? [
    { sku: "sku_basic", qty: 2, unitCents: 1500 },
  ];
  const totalCents =
    overrides.totalCents ??
    lineItems.reduce((s, li) => s + li.qty * li.unitCents, 0);
  return {
    id: overrides.id ?? next("order"),
    ownerId: overrides.ownerId ?? buildUser().id,
    totalCents,
    currency: overrides.currency ?? "USD",
    status: overrides.status ?? "pending_payment",
    lineItems,
    createdAt: new Date("2026-01-02T00:00:00.000Z").toISOString(),
  };
}

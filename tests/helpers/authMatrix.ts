/**
 * Permission matrix sketch — wire `call` to your HTTP/RPC test client.
 *
 * Example:
 *   describeAuthMatrix({
 *     name: "DELETE /orders/:id",
 *     roles: ["anon", "user", "admin"],
 *     ownerRule: "owner-or-admin",
 *     expect: { anon: 401, user: 403, owner: 204, admin: 204 },
 *     call: (as) => as.delete(`/orders/${orderId}`),
 *   })
 */

export type RoleExpectation = number | { status: number; bodyKeys?: string[] };

export type AuthMatrixCase = {
  name: string;
  roles: string[];
  ownerRule: string;
  expect: Record<string, RoleExpectation>;
  call: (role: string) => Promise<{ status: number; body?: unknown }>;
};

/** Document-only helper: generate case table for humans / codegen. */
export function matrixRows(c: AuthMatrixCase): { role: string; expected: RoleExpectation }[] {
  return c.roles.map((role) => ({
    role,
    expected: c.expect[role] ?? { status: 403 },
  }));
}

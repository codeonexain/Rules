/**
 * Runs one endpoint as every role and reports every wrong answer at once.
 *
 *   await assertAuthMatrix({
 *     name: "DELETE /orders/:id",
 *     expect: { anon: 401, otherUser: 403, owner: 204, admin: 204 },
 *     call: async (role) => clientFor(role).delete(`/orders/${await freshOrder()}`),
 *   });
 *
 * Create a fresh resource inside `call`: a delete that works for one role must
 * not turn the next role's answer into a 404.
 */
export type AuthMatrixCase = {
  name: string;
  expect: Record<string, number>;
  call: (role: string) => Promise<{ status: number }>;
};

export async function assertAuthMatrix(c: AuthMatrixCase): Promise<void> {
  const roles = Object.keys(c.expect);
  if (!roles.some((r) => c.expect[r] === 401 || c.expect[r] === 403 || c.expect[r] === 404)) {
    throw new Error(`${c.name}: the matrix has no denied role, so it proves nothing`);
  }
  const wrong: string[] = [];
  for (const role of roles) {
    const { status } = await c.call(role);
    if (status !== c.expect[role]) {
      wrong.push(`${role}: expected ${c.expect[role]}, got ${status}`);
    }
  }
  if (wrong.length) throw new Error(`${c.name}\n  ${wrong.join("\n  ")}`);
}

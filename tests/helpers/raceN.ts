/**
 * Fire the same async work n times concurrently.
 * Use on a real DB with real transactions for pay/cancel/redeem races.
 */
export async function raceN<T>(
  fn: (index: number) => Promise<T>,
  n: number,
): Promise<PromiseSettledResult<T>[]> {
  if (!Number.isInteger(n) || n < 2) {
    throw new Error("raceN requires n >= 2");
  }
  return Promise.allSettled(Array.from({ length: n }, (_, i) => fn(i)));
}

export function countFulfilled<T>(
  results: PromiseSettledResult<T>[],
): number {
  return results.filter((r) => r.status === "fulfilled").length;
}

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

/**
 * Asserts one winner. HTTP clients resolve on 409 as well as 200, so say what
 * winning means: assertOneWinner(results, (res) => res.status === 201).
 */
export function assertOneWinner<T>(
  results: PromiseSettledResult<T>[],
  won: (value: T) => boolean,
): void {
  const winners = results.filter((r) => r.status === "fulfilled" && won(r.value)).length;
  if (winners !== 1) {
    throw new Error(`expected exactly 1 winner of ${results.length}, got ${winners}`);
  }
}

/** Injectable clock — product code must accept `now: () => Date` or equivalent. */
export type Clock = {
  now(): Date;
  advance(ms: number): void;
  set(isoOrDate: string | Date): void;
};

export function createFakeClock(start: Date = new Date("2026-01-15T12:00:00.000Z")): Clock {
  let current = start.getTime();
  return {
    now() {
      return new Date(current);
    },
    advance(ms) {
      current += ms;
    },
    set(isoOrDate) {
      current = new Date(isoOrDate).getTime();
    },
  };
}

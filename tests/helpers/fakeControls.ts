/**
 * Shared controls every external fake must expose.
 * Adapt imports to the product repo's test runner; keep the API stable.
 */

export type FakeControls<TError = Error> = {
  failNext(error: TError): void;
  delay(ms: number): void;
  callCount(): number;
  reset(): void;
};

export function createFakeControls<TError = Error>(): FakeControls<TError> & {
  /** Call at the start of each fake method. */
  beforeCall(): Promise<void>;
} {
  let pendingError: TError | null = null;
  let pendingDelayMs = 0;
  let calls = 0;

  return {
    failNext(error) {
      pendingError = error;
    },
    delay(ms) {
      pendingDelayMs = ms;
    },
    callCount() {
      return calls;
    },
    reset() {
      pendingError = null;
      pendingDelayMs = 0;
      calls = 0;
    },
    async beforeCall() {
      calls += 1;
      if (pendingDelayMs > 0) {
        const ms = pendingDelayMs;
        pendingDelayMs = 0;
        await new Promise((r) => setTimeout(r, ms));
      }
      if (pendingError) {
        const err = pendingError;
        pendingError = null;
        throw err;
      }
    },
  };
}

/** Example payment gateway fake using the controls. */
export function createPaymentGatewayFake() {
  const ctrl = createFakeControls();
  const charges: { id: string; amountCents: number; orderId: string }[] = [];

  return {
    ...ctrl,
    charges,
    async charge(input: {
      amountCents: number;
      orderId: string;
      idempotencyKey: string;
    }) {
      await ctrl.beforeCall();
      const existing = charges.find((c) => c.id === input.idempotencyKey);
      if (existing) return existing;
      const row = {
        id: input.idempotencyKey,
        amountCents: input.amountCents,
        orderId: input.orderId,
      };
      charges.push(row);
      return row;
    },
  };
}

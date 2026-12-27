# Helper templates

Copy these into a product repo's `tests/helpers/` and wire to that stack's app factory and DB.

| File | Purpose |
|------|---------|
| `fakeControls.ts` | `failNext`, `delay`, `callCount` for every external fake |
| `raceN.ts` | Concurrent same-request helper plus `assertOneWinner` |
| `fakeClock.ts` | Injectable clock |
| `authMatrix.ts` | Runs an endpoint as every role and reports every wrong status |
| `ledgerAssert.ts` | charged − refunded matches order state |
| `builders.ts` | Realistic entity builders (extend per domain) |

# Helper templates

Copy these into a product repo's `tests/helpers/` and wire to that stack's app factory and DB.

| File | Purpose |
|------|---------|
| `fakeControls.ts` | `failNext`, `delay`, `callCount` for every external fake |
| `raceN.ts` | Concurrent same-request helper |
| `fakeClock.ts` | Injectable clock |
| `authMatrix.ts` | Role × route permission matrix generator (spec sketch) |
| `ledgerAssert.ts` | charged − refunded matches order state |
| `builders.ts` | Realistic entity builders (extend per domain) |

See `../README.md` for the 5-step "add a test" guide.

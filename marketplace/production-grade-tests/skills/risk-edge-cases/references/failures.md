# External failures, webhooks and migrations

## Every external call

Drive a fake through each of these. `createFakeControls` in the helpers provides `failNext`, `delay` and `callCount`.

| Failure | Assert |
|---------|--------|
| Timeout | The caller gets a clear error in bounded time |
| 500, then success | Retried within the limit, one final effect |
| 400 | Not retried |
| 429 | Backs off, does not hammer the service |
| 200 with a malformed or empty body | Treated as a failure |
| Fails after your database write | Nothing half-done: rolled back or recoverable |
| An older response arrives after a newer one | The newer state stays |

Also assert that the error shown to the user does not contain the provider's message, keys or internal URLs.

## Webhooks you receive

Bad signature, missing signature, old timestamp, duplicate, out of order, unknown type, and a reference to a record you do not have. Verify the signature against the raw body. A test that signs re-serialised JSON can hide a real bug.

## Migrations

| Case | Assert |
|------|--------|
| From an empty database | Succeeds, and matches the schema the code expects |
| From the last release, with realistic rows | Succeeds and no rows are lost. Compare counts |
| New unique index over duplicate rows | Duplicates are handled first |
| New required column on a table with rows | Existing rows get a correct value |
| Interrupted, then run again | Finishes cleanly |
| Old app version against the new schema | Still works if deploys overlap |

## User interface

Loading, empty, error and offline states are visible. Double-clicking submit sends one request. A failed save keeps what the user typed.

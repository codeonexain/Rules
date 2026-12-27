# Access: login, roles, ownership

## Every protected route

| Caller | Expect | Also assert |
|--------|--------|-------------|
| No credentials | 401 | Nothing written |
| Expired, malformed or tampered token | 401 | Error does not say which check failed |
| Valid login, wrong role | 403 | Nothing written |
| Another user, same role | 403 or 404, whichever the project uses | Body holds none of the owner's data |
| Banned or deleted user with a valid token | Rejected | |
| Owner | Success | Exact response keys |

Test each verb separately. A route that protects GET often forgets PATCH, export or bulk versions of the same resource. `assertAuthMatrix` in the helpers runs all roles and reports every wrong answer at once.

## Ownership bugs that hide

- The ID in the path is checked, but another ID in the body is not (`accountId`, `ownerId`).
- A nested resource: `/projects/A/files/9`, where file 9 belongs to project B.
- A list endpoint filters by a user ID taken from the query string.
- A search, count or export skips the filter used by the main list.
- A bulk request mixes the user's own IDs with a stranger's. Decide whether it all fails or partly succeeds, and assert that.

## Fields the client must not control

Send `role`, `price`, `status`, `ownerId` and `isVerified` in create and update requests. Assert the stored row, since the response may hide the change.

## Sessions

- After logout or a password change, the old token or session is rejected.
- A reset link works once, expires, and only works for its own account.
- Login and reset give the same answer for known and unknown emails.
- Repeated failed logins are limited.

# State changes and races

## Build the transition table first

List every state, action and actor. Example:

| From | Action | Actor | To |
|------|--------|-------|----|
| pending | pay | owner | paid |
| paid | ship | admin | shipped |
| pending | cancel | owner | cancelled |
| paid | cancel | owner | refunded |

Generate one test for each allowed row, and one for every combination that is not in the table. For the second group assert that the action is rejected and the stored state has not changed.

Then check:

- Final states stay final. Try every action on them.
- A general update endpoint cannot set `status` directly.
- A timeout job that runs just after the user acted does nothing.
- A job that runs twice has one effect.

## Races

Use a real database with the same isolation level as production.

| Case | Assert |
|------|--------|
| The same request sent 5 times at once | One winner, one row, one external call |
| Two users take the last item | One gets it, stock is 0 and never negative |
| Pay and cancel at once | Ends in one legal state, and money matches it |
| Two edits to the same record | No silent lost update: the second fails or both are kept |
| Job and user act on the same row | One effect |

`raceN` starts the requests together and `assertOneWinner` counts winners. HTTP clients usually resolve on a 409 as well as a 200, so counting fulfilled promises proves nothing. Define what winning means.

A race test can pass by luck. Run it at least 20 times. Then remove the lock, unique index or transaction and confirm that it fails. If it still passes, the requests are not overlapping: check the connection pool size, and that every request reaches the critical section.

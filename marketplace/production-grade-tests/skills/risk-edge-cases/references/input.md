# Input, files and limits

Pick the values that fit the field. Do not run every value against every field.

| Kind | Values worth trying |
|------|---------------------|
| Any field | missing, null, wrong type, unknown extra field |
| Text | empty, only spaces, longest allowed, one over, emoji, right-to-left text, null byte |
| Email or username | different case, surrounding spaces, a duplicate that differs only in case |
| Number | 0, -1, limit, limit plus 1, 1.5, NaN, Infinity, "12", 9007199254740993 |
| Date | invalid day, end before start, daylight saving change, 29 February, seconds sent as milliseconds |
| ID | malformed, does not exist, deleted, belongs to someone else |
| Page | 0, -1, past the end, a huge page size |

## Hostile input

- Query injection: send a quote and an operator object such as `{"$ne": null}`. Assert that no extra rows come back.
- Stored HTML: assert that it is escaped where it is shown, not only where it is saved.
- Paths and file names: `../`, absolute paths, encoded slashes.
- CSV export: cells starting with `=`, `+`, `-` or `@` must not run as formulas.
- URLs the server fetches: internal addresses, and redirects to internal addresses, are refused.
- Redirect targets: another host is refused, including `//other.example`.

## Files

Type does not match the content, empty file, one byte over the limit, an archive that expands far beyond its size, a name with path characters.

## Limits

- The number of database queries for a list of 50 equals the number for a list of 5.
- An oversized body is rejected before it is fully processed.

## For each rejection, assert

The status, an error that names the field, nothing stored, and no stack trace or query text in the response.

## Generic API tools (`haszno_api_*`) _(hosted, shop token)_

They reach every Haszno route open to your key. Prefer a typed tool when one exists. Risk levels and examples:
[API discovery](../agent-api-discovery.md).

| Tool | Parameters | Note |
|---|---|---|
| `haszno_api_list` | `query?`, `tag?`, `risk?`, `limit?` (default 50, max 200) | `query`: one or more words, English or Hungarian („készlet”, "order refund"), or a path; best match first |
| `haszno_api_describe` | `method`, `path` | Path template as listed, e.g. `/api/products/{id}` |
| `haszno_api_read` | `path`, `query?` | Every read. Only GET, so clients can run it without asking the user. Real values in `path`, no `/v1`, no `?`: use `query` |
| `haszno_api_read` | `calls`: up to ten of `{ path, query? }` | Several reads at once, instead of `path`. Each result has its own `status` |
| `haszno_api_call` | `method`, `path`, `query?`, `body?`, `confirm?`, `idempotencyKey?` | Everything that changes something |
| `haszno_api_call_status` | `actionId` | State of a queued `confirm` call: `pending`, `executed`, `failed`, `rejected`, `expired` |

- No `haszno_api_read` in your list (older server)? Read with `haszno_api_call` and `method` `GET`.
- A `write` route runs **at once**: show the change and ask the user first.
- A `confirm` route without `confirm: true` is a dry run. With it the call is queued; nothing has run yet. Give the owner
  the returned `approvalUrl`: they decide there, signed in. Follow it with `haszno_api_call_status`, do not send it again.
- `haszno_api_read` answers 403 for a GET that does more than read: paid market data, a list that marks messages as read. The answer
  says what it does. Tell the user, and only after a yes use `haszno_api_call` with `method` `GET`.
- Paid market data (`/api/data/v1/…`): `haszno_api_read` with `query` `{ "estimate": "1" }` tells the price for free.
- For a POST that creates something send an `idempotencyKey`. After an unclear result read the state first, and repeat with the same
  key only if the change is missing. [Its error codes](../error-codes.md#idempotency-keys).
- Lists are cut to 20 items and long answers to a text `preview` (`truncated: true`); the answers of `calls` share one size limit. Page or filter; never report a cut list as whole.

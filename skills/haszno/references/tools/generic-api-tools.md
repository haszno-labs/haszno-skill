## Generic API tools (`haszno_api_*`) _(hosted, shop token)_

They reach every Haszno route open to your key. Prefer a typed tool when one exists. Risk levels and examples:
[API discovery](../agent-api-discovery.md).

| Tool | Parameters | Note |
|---|---|---|
| `haszno_api_list` | `query?`, `tag?`, `risk?`, `limit?` (default 50, max 200) | `query` matches a part of the path, summary or tag: use one English word |
| `haszno_api_describe` | `method`, `path` | Path template as listed, e.g. `/api/products/{id}` |
| `haszno_api_call` | `method`, `path`, `query?`, `body?`, `confirm?`, `idempotencyKey?` | Real values in `path`, no `/v1`, no `?`: use `query` |
| `haszno_api_call_status` | `actionId` | State of a queued `confirm` call |

- A `write` route runs **at once**: show the change and ask the user first.
- A `confirm` route without `confirm: true` is a dry run. With it the call is queued for the shop owner; nothing has run yet.
- For a POST that creates something send an `idempotencyKey` and reuse the same key if the answer is lost.
- Lists are cut to 20 items and long answers to a text `preview` (`truncated: true`). Page or filter; never report a cut list as whole.

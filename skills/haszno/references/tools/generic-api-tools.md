## Generic API tools _(shop token or legacy key)_

These three tools give access to any Haszno API route without a new MCP release.
**Always prefer a typed tool when one exists** (see decision tree in `agent-api-discovery.md`).

---

### `haszno_api_list` _(read-only — any auth)_

Search the live API route registry. Returns method, path, summary, tag, and risk.

**Parameters:**
- `query` _(string, optional)_ — keyword in path, summary, or tag
- `tag` _(string, optional)_ — filter by API tag (first segment after `/api/`)
- `risk` _(`read` | `write` | `confirm` | `blocked`, optional)_
- `limit` _(integer 1–200, default 50)_

**Returns:** `{ routes: [{method, path, summary, tag, risk}], total, shown, hasMore }`

---

### `haszno_api_describe` _(read-only — any auth)_

Full details for one route: path params, body/query schemas, risk, and risk note.

**Parameters:**
- `method` _(string)_ — HTTP method, e.g. `GET`, `POST`
- `path` _(string)_ — path template from `haszno_api_list`, e.g. `/api/products/{id}`

**Returns:** `{ method, path, summary, tag, risk, pathParameters?, bodySchema?, querySchema?, riskNote }`

---

### `haszno_api_call` _(risk varies — any auth)_

Execute any accessible route using the caller's own token.

**Risk enforcement:**
- `blocked` → refused immediately
- `confirm` without `confirm: true` → returns dry-run; re-call with `confirm: true` after the user confirms
- `read`-scope token + non-GET → `403` from the in-process handler

**Parameters:**
- `method` _(string)_ — HTTP method
- `path` _(string)_ — actual path with values, e.g. `/api/products/42`
- `query` _(Record<string,string>, optional)_
- `body` _(unknown, optional)_
- `confirm` _(boolean, optional)_ — required for `confirm`-risk routes

**Returns:** `{ status, ok, data, truncated?, total?, truncationNote? }`
Large list responses are truncated to the first 20 items.

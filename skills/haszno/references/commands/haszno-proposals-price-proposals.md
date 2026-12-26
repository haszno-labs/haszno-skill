## `haszno proposals` — Price proposals

### `haszno approvals [--json]` _(CLI 0.26.0+, shop token)_

Everything that waits for the owner in one list: agents' requests, price proposals, orders, each with its link. Read only: the owner
decides on the web page.

---

### `haszno proposals list [--status <pending|approved|rejected>] [--json]` _(any auth)_

List price proposals. Available to per-shop Bearer tokens.

```bash
haszno proposals list --status pending --json \
  | jq '{count: length, avgDelta: (map(.proposedPriceGross - .currentPriceGross) | add / length)}'
```

---

### `haszno proposals propose --product-id <id> --price <gross> --reason <text>` _(shop token write-scope)_

Submit a new agent-generated price proposal. The proposal is always `status: "pending"` —
a human must approve it at haszno.com/app/jovahagyas. Requires a **write-scope** per-shop
Bearer token (`haszno_` prefix).

**Flags:**
- `--product-id <id>` _(required)_ — from `haszno products list --json`
- `--price <gross>` _(required)_ — proposed gross price in HUF; must be ≥ floorGross
- `--reason <text>` _(required)_ — 1–500 chars, e.g. "piaci minimumhoz igazítás"

The CLI and the MCP tool generate the `nonce` of the API request themselves. Only a direct `POST /api/v1/agent/proposals`
needs your own unique one (e.g. a UUID); reusing a nonce returns 409.

**Returns:** `{ id, status: "pending", createdAt }`

**Errors:**
- 422 — below price floor
- 409 — duplicate nonce
- 403 — read-scope token

---

### `haszno proposals approve [--ids <id,...>]` _(legacy key only)_

Legacy reference only. Never approve price proposals or promotions as an agent,
even after chat confirmation. Direct the owner to https://haszno.com/app/jovahagyas.

---

### `haszno proposals reject --ids <id,...>` _(legacy key only)_

Reject specific proposals. **Write — without `--yes` it only prints a preview.**
**Per-shop Bearer tokens return 403.**

---

### `haszno proposals rollback --batch <batchId>` _(legacy key only)_

Roll back an approved batch (restore previous prices). **Write — without `--yes` it only prints a preview.**
**Per-shop Bearer tokens return 403.**

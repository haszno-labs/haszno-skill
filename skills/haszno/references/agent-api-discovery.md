# Haszno API Discovery — Generic tools and OpenAPI registry

The Haszno server publishes its entire live route table as an OpenAPI document and
exposes generic MCP tools (`haszno_api_list`, `haszno_api_describe`, `haszno_api_read`,
`haszno_api_call`) plus a matching CLI sub-command (`haszno api …`). These let an
agent discover and call any endpoint — including endpoints added after the last MCP
release — without waiting for a new package.

The `haszno_api_*` tools exist only on the hosted MCP server; with the local stdio server use `haszno api …`.

---

## Decision tree — which tool to reach for

```
Does a typed MCP tool exist for this operation?
  YES → use it (richer schema, better errors, e.g. haszno_shop_*, haszno_booking_*,
              haszno_list_orders, haszno_catalog_*, haszno_proposals_*, ...)
  NO  → 1. haszno_api_list  (discover: find the route)
         2. haszno_api_describe  (inspect: schema + risk level)
         3. haszno_api_read  (read risk: runs without a question)
            haszno_api_call  (everything else: for write and confirm risk ask the user first, then confirm:true)
```

In a shell / Codex / Cursor session:
```
haszno api ls [query] [--tag <t>] [--risk <r>]
haszno api describe <METHOD> <path>
haszno api <METHOD> <path> [--query k=v] [--data '<json>'|@file] [--yes]
```

---

## Risk levels (`x-haszno-risk`)

Every route in `GET https://haszno.com/api/openapi.json` carries a risk annotation.

| Level | Meaning | Agent rule |
|---|---|---|
| `read` | Safe GET / HEAD. No side-effects. | Call freely with `haszno_api_read`; no confirmation needed. |
| `write` | Modifies shop data (CRUD). Reversible by design. | Show the user what will change; get explicit confirmation; then call. |
| `confirm` | High-impact: moves money, publishes, sends e-mail, or deletes irreversibly. | **Always ask the human first.** Pass `confirm: true` only after they say yes. On the hosted server this queues the call for the shop owner's approval and returns an `actionId` and an `approvalUrl` for the owner; it has not run yet, so follow it with `haszno_api_call_status` and do not send it again. Without `confirm: true`, `haszno_api_call` returns a dry-run description and stops. |
| `blocked` | Admin, cron, webhook, or auth-bootstrap route. | Refuse immediately. Never attempt to work around this. `haszno_api_call` refuses blocked paths before making any network call. |

The CLI mirrors this: `blocked` → refused; `confirm` without `--yes` and without a TTY → refused; with a TTY → prompts `y/N`.

---

## OpenAPI spec endpoint

```
GET https://haszno.com/api/openapi.json
```

Returns a standard OpenAPI 3.x document. Each operation includes:
- `summary` — one-line description
- `tags` — first tag is the API area (e.g. `products`, `orders`, `catalog`)
- `x-haszno-risk` — `read` | `write` | `confirm` | `blocked`
- `parameters` — query and path params
- `requestBody` — JSON body schema when present

The CLI caches this for 10 minutes at `~/.config/haszno/cache/openapi.json`.
Pass `--refresh` to bypass the cache.

---

## Generic MCP tools

Ask the user before any write. Parameters, limits and what happens after `confirm: true`: [generic API tools](tools/generic-api-tools.md).
Reaching a tool your chat connector does not list: [chat connectors](tools/which-server-has-which-tool.md#chat-connectors-claudeai-chatgpt).

Absolute URLs, double slashes and encoded path separators are refused.

---

## CLI — `haszno api`

The CLI fetches `GET /api/openapi.json` and operates on the same risk rules.

```bash
# List routes — keyword search
haszno api ls orders
haszno api ls --tag catalog --risk read
haszno api ls --json

# Inspect one route
haszno api describe GET /products
haszno api describe POST /agent/proposals --json

# Call a read route
haszno api get /agent/products

# Call a write route: it runs AT ONCE, no question is asked. Show the body and ask the user first
haszno api post /agent/proposals \
  --data '{"productId":42,"proposedPriceGross":4490,"reason":"...","nonce":"..."}'

# Call a confirm route: asks y/N in a terminal, refuses without one. --yes only after the user's yes
haszno api post /webshop-blog/posts/12/unpublish --yes

# Pass query params
haszno api get /agent/proposals --query status=pending

# Force a spec refresh (bypass 10-minute cache)
haszno api ls --refresh
```

**--yes flag:** ask the user first. It matters only on `confirm` routes, where the CLI then runs the call directly (the hosted
MCP queues it for the owner). Only use it after the user has explicitly confirmed the operation. Never pass `--yes` automatically in a loop.

---

## Pricing rules

They hold for typed and generic calls alike. Short form: [safety](safety.md).

- **Floor:** the API refuses a price below purchase cost plus the shop's minimum profit (422 or 400). Never retry lower.
- **Per shop:** a price comes from the shop's own cost, its own rule and public market prices. In texts say „minden bolt a saját
  árszabálya szerint áraz”, never „összehangolt” or „közös ár”.
- **Approval:** price proposals are approved by the owner on the web. A key gets 403; do not look for another route.
- **Orders:** approving or forwarding an order buys from the supplier. Ask for that order by its number.
- **Discounts:** the lowest price of the last 30 days is in `haszno_catalog_get_price_history`.

Typed tools and which of them need `confirm`: [orders and settings](tools/typed-orders-returns-coupons-and.md),
[products and pricing](tools/typed-catalog-tools-products-import.md). CLI: [commands](commands.md).

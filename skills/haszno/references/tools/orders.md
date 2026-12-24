## Orders (`haszno_orders_*`) _(legacy key for most; see note)_

> `GET /api/v1/agent/orders` works with per-shop Bearer tokens and returns the last 20
> orders. The MCP `haszno_orders_*` tools call a different endpoint that requires a
> legacy key. For shop-token read access, call the HTTP endpoint directly or use the
> CLI's `haszno orders list` once that maps to the agent route.

### `haszno_orders_list` _(read-only)_

List recent orders.

**Returns:** array of `Order` with `id`, `externalId`, `customerName`, `address`,
`status` (`received | forwarded | shipped | error`), `totalGross`, `items`, `events`, `createdAt`.

---

### `haszno_orders_ship` _(write — idempotentHint — confirm required)_

Mark an order as shipped (once the supplier confirms).

**Parameters:**
- `id` _(integer)_
- `confirm` _(boolean, must be `true`)_

---

### `haszno_orders_receive` _(write — confirm required)_

Manually inject an incoming order (webhook alternative).

**Parameters:**
- `externalId` _(string)_
- `customerName` _(string)_
- `address` _(string)_
- `items` _(array of `{ sku: string, qty: number }`)_
- `confirm` _(boolean, must be `true`)_

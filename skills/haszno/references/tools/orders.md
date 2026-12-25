## Orders (`haszno_orders_*`) _(legacy key for most; see note)_

> Local server. With a shop token `haszno_orders_list` returns the last 20 orders; the writes need a legacy key. The hosted
> `haszno_list_orders`, `haszno_get_order` and `haszno_ship_order` work with a shop token.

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

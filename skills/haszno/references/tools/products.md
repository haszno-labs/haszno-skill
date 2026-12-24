## Products (`haszno_products_*`) _(legacy key)_

> `GET /api/v1/agent/products` (HTTP) works with per-shop Bearer tokens and returns
> product margins and recommended prices. The MCP tools below call a different
> endpoint that requires a legacy key. Use direct HTTP or the CLI `haszno products list`
> command for shop-token access.

### `haszno_products_list` _(read-only)_

List own shop products.

**Parameters:**
- `all` _(optional boolean, default false)_ — include unlisted products

**Returns:** array of `Product` with:
- `id`, `supplierId`, `sku`, `name`, `costNet`, `stock`, `rrpGross`
- `marketMinGross`, `marketShop` — lowest known market price and shop name
- `priceGross` — current shop price
- `listed` — whether currently listed
- `current` — `{ priceGross, marginNet, marginPct }` for the current price
- `recommended` — `{ priceGross, marginNet, marginPct }` from the pricing engine

---

### `haszno_products_update` _(write — confirm required)_

Update market data or override price for a product.

**Parameters:**
- `id` _(integer)_ — product id
- `marketMinGross` _(optional integer | null)_ — override market minimum
- `marketShop` _(optional string | null)_ — competing shop name
- `priceGross` _(optional integer)_ — manual price override
- `confirm` _(boolean, must be `true`)_

---

### `haszno_products_set_listing` _(write — confirm required)_

List or unlist a product.

**Parameters:**
- `id` _(integer)_ — product id
- `listed` _(boolean)_ — `true` = list, `false` = unlist
- `confirm` _(boolean, must be `true`)_

---

### `haszno_products_apply_prices` _(write — confirm required)_

Apply recommended prices (from the pricing engine) to products.

**Parameters:**
- `ids` _(optional integer[])_ — subset to apply; omit for all products
- `confirm` _(boolean, must be `true`)_

**Returns:** `{ changed: number, total: number }`

---

### `haszno_products_ai_description` _(write — confirm required)_

Generate an AI product description.

**Parameters:**
- `id` _(integer)_ — product id
- `confirm` _(boolean, must be `true`)_

**Returns:** `{ text: string }`

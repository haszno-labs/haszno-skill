## Products (`haszno_products_*`) _(legacy key)_

> Local server. `haszno_products_list` works with a shop token too, without `costNet`. The other tools here need a legacy key:
> with a shop token use the hosted `haszno_catalog_*` tools.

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

### `haszno_products_ai_description` _(write)_

Generate an AI product description.

**Parameters:**
- `id` _(integer)_ — product id. There is no `confirm` parameter: ask the user first.

**Returns:** `{ text: string }`

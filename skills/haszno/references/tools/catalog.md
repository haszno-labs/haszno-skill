## Catalogue (`haszno_catalog_*`) _(legacy key)_

Network supplier catalogue. All tools are read-only.
The `supplier-view` endpoint returns aggregated stats only — never individual shop margins.

### `haszno_catalog_list_suppliers` _(read-only)_

List all network suppliers.

**Returns:** array of `NetworkSupplier` with `id`, `name`, `category`, `country`, `description`, `shopUrl`.

---

### `haszno_catalog_supplier_products` _(read-only, stdio only)_

Get a network supplier's product catalogue.

**Parameters:**
- `supplier_id` _(integer)_
- `search` _(string, optional)_ — name or SKU substring
- `category` _(string, optional)_
- `page` _(integer, optional, default 1)_
- `limit` _(integer 1–100, optional, default 25)_

**Returns:** a page of `NetworkProduct` with `id`, `sku`, `name`, `category`,
`wholesaleNet`, `rrpGross`, `stock`, `potentialMargin` (margin at the shop's current pricing rules).

---

### `haszno_catalog_supplier_view` _(read-only)_

Aggregated reseller market view for a supplier (legal note: shows aggregated stats
across all resellers; individual margins are not exposed).

**Parameters:**
- `supplier_id` _(integer)_

**Returns:** `SupplierView`:
```json
{
  "supplier": { "id": 1, "name": "Demo Supplier", "category": "...", "country": "HU", "shopUrl": "..." },
  "products": [
    {
      "id": 1, "sku": "ABC-123", "name": "...",
      "wholesaleNet": 3500, "rrpGross": 9990, "stock": 10,
      "resellerCount": 5, "minGross": 8200, "avgGross": 8800,
      "maxGross": 9500, "belowRrp": 4, "lossCount": 1, "saturation": 0.6
    }
  ]
}
```

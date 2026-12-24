## Typed catalog tools — products, import-list, rules, proposals, pricing _(shop token)_

> **Pricing safety (enforced by the API):** price floor is absolute; `effectiveWholesaleNet + min profit`
> cannot be breached. Per-shop isolation: each shop's pricing uses only its own cost + its own rules +
> public market prices. See pricing business rules in `agent-api-discovery.md`.

---

### `haszno_catalog_list_products` _(read-only)_

Own shop's products with live margin and recommended price. Returns up to 100.

**Parameters:** `all?` _(include unlisted)_, `cats?` _(supplier category keys)_, `supplier?` _(supplier IDs)_

**Returns:** `{ total, truncated, products }` — each with `id, sku, name, supplierName, priceGross,
costNet, stock, listed, current{marginPct}, recommended{priceGross, reason}, imageUrl`.

---

### `haszno_catalog_update_product` _(write)_

Patch a product's price or market data. The API enforces the price floor.

**Parameters:** `id` _(integer)_, then any subset of `priceGross`, `marketMinGross`, `marketShop`.

---

### `haszno_catalog_toggle_listing` _(write — confirm to unlist)_

List or unlist a product. Pass `confirm: true` when `listed: false`.

**Parameters:** `id` _(integer)_, `listed` _(boolean)_, `confirm?` _(required when unlisting)_

---

### `haszno_catalog_search_catalogue` _(read-only)_

Search the supplier catalogue with filters and pagination.

**Parameters:** `query?`, `supplierId?`, `category?`, `minMarginPct?`, `page?`, `limit?`

**Returns:** paginated supplier products with stock, suggested retail price, and potential margin.

---

### `haszno_catalog_add_to_import_list` _(write)_

Stage up to 200 supplier products from the catalogue.

**Parameters:** `networkProductIds` _(integer[], 1–200)_

---

### `haszno_catalog_list_import_list` _(read-only)_

Browse staged / pushed / discarded items.

**Parameters:** `status?` (`varakozik | kikusdott | eldobva`), `page?`

---

### `haszno_catalog_push_to_shop` _(write — confirm required)_

Promote staged import-list items to own shop products.

**Parameters:** `ids` _(integer[])_, `confirm` _(boolean — must be `true`)_

---

### `haszno_catalog_discard_import_list` _(write — confirm required)_

Reject staged items from the import list.

**Parameters:** `ids` _(integer[])_, `confirm` _(boolean — must be `true`)_

---

### `haszno_catalog_list_rules` _(read-only)_

List all automation rules for this shop.

---

### `haszno_catalog_create_rule` _(write)_

Create a new automation rule.

---

### `haszno_catalog_update_rule` _(write)_

Update an existing rule (name, enabled, trigger, conditions, etc.).

**Parameters:** `id` _(integer)_, then rule fields to change.

---

### `haszno_catalog_delete_rule` _(write — confirm required)_

Delete an automation rule.

**Parameters:** `id` _(integer)_, `confirm` _(boolean — must be `true`)_

---

### `haszno_catalog_run_rule` _(write — confirm required)_

Run an automation rule manually right now.

**Parameters:** `id` _(integer)_, `confirm` _(boolean — must be `true`)_

---

### `haszno_catalog_list_proposals` _(read-only)_

List pricing proposals by status.

**Parameters:** `status?` (`pending | approved | rejected | stale`)

---

### `haszno_catalog_approve_proposals` _(write — confirm required)_

Bulk-approve pricing proposals. The API checks the price floor before approving.
**With an API key the server returns 403 by design** (`rejectBearerOnApproval`): proposal approval
is a human step in the UI. Do not call this tool; direct the owner to „Jóváhagyás”.

**Parameters:** `ids` _(integer[])_, `confirm` _(boolean — must be `true`)_

---

### `haszno_catalog_reject_proposals` _(write — confirm required)_

Reject pricing proposals.

**Parameters:** `ids` _(integer[])_, `confirm` _(boolean — must be `true`)_

---

### `haszno_catalog_get_shop_pricing` _(read-only)_

Read per-shop dynamic pricing strategy (margin target, floor, ceiling, strategy type).

---

### `haszno_catalog_set_shop_pricing` _(write)_

Create or update the per-shop pricing strategy. Per-shop isolation: settings apply only to
this shop's own products based on its own cost + rules.

---

### `haszno_catalog_reprice_shop` _(write — confirm required)_

Trigger manual repricing for this shop. Runs the pricing engine immediately.

**Parameters:** `confirm` _(boolean — must be `true`)_

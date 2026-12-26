## Recipe 4: Pick new products to list from a supplier

Hosted server: `haszno_catalog_search_catalogue` (`partner`, `minMarginPct`, `inStock`). Show what you found and end your turn, also
when the request was to put them on the list: the user has not seen the products. After the user's choice
`haszno_catalog_add_to_import_list`, then `haszno_catalog_push_to_shop`. The steps below are for the local server and the CLI.

### Step 1 — list suppliers

**MCP:** `haszno_catalog_list_suppliers`
**CLI:** `haszno api get /network/suppliers --json` (legacy key)

Ask the user which supplier (or category) to browse.

### Step 2 — fetch catalogue

**MCP:** `haszno_catalog_supplier_products(supplier_id=<id>, limit=100)` (stdio only). Read every page: repeat with `page=2`,
`page=3`, … up to `pages` in the answer.
**CLI:** `haszno api get /network/suppliers/<id>/products --json` (returns all products at once)

### Step 3 — filter candidates

Criteria (adjust per user preference):
- `stock > 0`
- `potentialMargin.marginPct >= minMarginPct` (from settings)
- Not already listed: cross-check SKUs against `haszno_products_list(all=true)`

```bash
LISTED=$(haszno products list --all --json | jq -r '.[].sku' | sort)
haszno api get /network/suppliers/3/products --json \
  | jq --argjson min 10 '[.[] | select(.stock > 0 and .potentialMargin.marginPct >= $min)]' \
  | grep -vFf <(echo "$LISTED")   # remove already-listed SKUs
```

### Step 4 — enrich with market view (optional)

**MCP:** `haszno_catalog_supplier_view(supplier_id=<id>)`

The `resellerCount` and `saturation` fields show how crowded a product is. Low saturation = less competition.

### Step 5 — present shortlist

Show top 10 by `potentialMargin.marginPct`, including `resellerCount` if available.
Ask: "List these N products?"

### Step 6 — list approved products

For each product id the user approves:
**MCP:** `haszno_products_set_listing(id=<id>, listed=true, confirm=true)`
**CLI:** `haszno products listing <id> --on`

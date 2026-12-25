## Recipe 7: Import a fresh supplier feed

Use when a supplier emails a new price/stock CSV.

### Step 1 — save the file locally, e.g. `/tmp/supplier42.csv`

### Step 2 — import

It changes costs and stock and runs the feed rules: show the supplier, the file and the row count, and ask the user first.

**CLI:**
```bash
haszno feeds import-supplier --supplier 42 --format csv --file /tmp/supplier42.csv
```

**MCP:** `haszno_feeds_import_supplier(supplierId=42, format="csv", content=<file content>, confirm=true)`

### Step 3 — check results

Report `created`, `updated`, `total` from the response.

### Step 4 — run the feed-import rules (optional)

```bash
haszno rules trigger feed_import         # preview only
haszno rules trigger feed_import --yes   # after approval
```

The import in Step 2 already ran these rules once, so use this only to run them again, for example after changing
a rule. It runs every enabled rule with the `feed_import` trigger, potentially generating
new proposals for products whose costs changed.

## Import list (`haszno_import_list_*`) _(legacy key)_

### `haszno_import_list_list` _(read-only — legacy key)_

List items in the import staging list.

**Parameters:**
- `status` _(`"varakozik" | "feltoltve" | "elvetve"`, optional)_ — waiting, pushed to the shop, discarded
- `partner` _(integer, optional)_ — filter by supplier id
- `q` _(string, optional)_ — free-text search

**Returns:** `{ items: ImportListItem[], total: number }`

Each `ImportListItem`: `id, addedAt, status, note, pushedProductId, networkProduct: { id, name, sku, supplierName, wholesaleNet, rrpGross, marginNet, marginPct, stock }`

---

### `haszno_import_list_add` _(write, non-destructive)_

Add network/catalogue products to the import list.

**Parameters:**
- `networkProductIds` _(integer[], 1–100)_ — IDs from `haszno_catalogue_search`

**Returns:** `{ added: number, skipped: number }`

---

### `haszno_import_list_push` _(write — confirm required)_

Push import-list items to the connected webshop.

**Parameters:**
- `ids` _(integer[])_ — import list item IDs from `haszno_import_list_list`
- `targetConnectionId` _(integer, optional)_ — target store connection; if omitted, pushes to the shop's local product list via the default import-list endpoint
- `confirm` _(boolean, must be `true`)_ — without `true`, returns a dry-run preview and does **not** call the API

**Returns (with `targetConnectionId`):** `ConnectStorePushResult`
```json
{ "pushed": 2, "failed": 1, "errors": ["Widget Pro: out of stock"] }
```

**Returns (without `targetConnectionId`):** `ImportListPushResult`
```json
{ "pushed": 3 }
```

The two paths call different API endpoints: with a target → `POST /api/connect/stores/:id/push`; without → `POST /api/import-list/push`. Check for the presence of `failed`/`errors` before accessing them — they are only present when a target connection was used.

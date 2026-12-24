## Store connections (`haszno_connections_list`) _(legacy key)_

### `haszno_connections_list` _(read-only — legacy key)_

List connected webshop store connections.

**Parameters:**
- `status` _(`"uj" | "domain_ok" | "kapcsolva" | "hiba"`, optional)_

**Returns:** `{ connections: StoreConnection[] }`

Each `StoreConnection`: `id, platform, name, status, domain, lastError, connectedAt, lastSyncAt, createdAt`

Status values: `uj` (new/setup), `domain_ok` (domain verified), `kapcsolva` (connected), `hiba` (error)

Platforms: `shoprenter`, `unas`, `woocommerce`, `shopify`, `medusa`, `mock`

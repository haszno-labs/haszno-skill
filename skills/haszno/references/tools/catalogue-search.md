## Catalogue search (`haszno_catalogue_search`) _(legacy key)_

### `haszno_catalogue_search` _(read-only — legacy key)_

Search the partner product catalogue.

**Parameters:**
- `q` _(string, optional)_ — free-text search on name or category
- `cats` _(string, optional)_ — comma-separated category keys, e.g. `"elektronika,ruházat"`
- `partner` _(integer, optional)_ — filter by supplier/partner id
- `minMarginPct` _(number, optional)_ — minimum margin %, e.g. `15`
- `maxPrice` _(number, optional)_ — maximum RRP gross in HUF
- `minPrice` _(number, optional)_ — minimum RRP gross in HUF
- `inStock` _(boolean, optional)_ — only in-stock products
- `hasImage` _(boolean, optional)_ — only products with an image
- `country` _(string, optional)_ — supplier country code, e.g. `"HU"`
- `sort` _(`"margin_desc" | "price_asc" | "price_desc" | "name_asc"`, optional)_
- `page` _(integer, optional, default 1)_
- `pageSize` _(integer, optional, default 24, max 100)_

**Returns:** `{ items: CatalogueItem[], total: number, facets: CatalogueFacets }`

Each `CatalogueItem`: `id, name, imageUrl, partnerId, partnerName, partnerCountry, category, categoryKey, wholesaleNet, rrpGross, marginNet, marginPct, stock, inImportList, inShop`

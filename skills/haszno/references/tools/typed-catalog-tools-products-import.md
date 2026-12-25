## Typed catalog tools: products, import list, rules, proposals, pricing _(hosted, shop token)_

The tool's own schema is the reference for every parameter; this page holds what is easy to get wrong. A write marked
**confirm** needs `confirm: true`: show the change and ask the user first. Price rules: [safety](../safety.md).

### Own products

| Tool | Parameters | Note |
|---|---|---|
| `haszno_catalog_list_products` | `all?`, `cats?`, `supplier?` | At most 100, `truncated` says so; narrow by supplier. `recommended` has `priceGross` and `floorGross` |
| `haszno_catalog_update_product` | `id`, then `priceGross?`, `marketMinGross?`, `marketShop?` | Runs at once. A price below the floor is refused |
| `haszno_catalog_toggle_listing` | `id`, `listed` | Listing runs at once and **sets the price to the recommended one**. Unlisting is **confirm** |
| `haszno_catalog_bulk_edit_products` | `ids` (up to 200), `patch` | **confirm**; without it a preview. Stock 0 unlists |
| `haszno_catalog_create_product` | `sku`, `name`, `priceGross`, … | Own stock, created unlisted |
| `haszno_catalog_get_price_history` | `productId`, `connectionId?` | With the lowest price of 30 days |
| `haszno_catalog_get_market_offers` | `productId` | Stored market offers of an own product, no credits |

### Recommended prices in bulk

`haszno_catalog_preview_recommended_prices` (`ids?` or `supplier?`, at most 200) changes nothing and returns an `operationId`.
Show it and ask the user first; after the yes to that preview: `haszno_catalog_apply_recommended_prices` (`operationId`, `confirm: true`). After a timeout:
`haszno_catalog_get_recommended_price_status`. Supplier ids: `haszno_catalog_list_supplier_counts`.

### Supplier catalogue and import list

| Tool | Parameters | Note |
|---|---|---|
| `haszno_catalog_search_catalogue` | `q?`, `cats?`, `partner?`, `minMarginPct?`, `minPrice?`, `maxPrice?`, `inStock?`, `country?`, `sort?`, `page?`, `pageSize?` | Category keys: `haszno_catalog_list_categories` |
| `haszno_catalog_add_to_import_list` | `networkProductIds` | |
| `haszno_catalog_list_import_list` | `status?` (`varakozik`, `feltoltve`, `elvetve`), `partner?`, `q?` | Its row `id` is not the `networkProductId` |
| `haszno_catalog_push_to_shop` | `ids` (import-list row ids) | **confirm.** Adds to the own Haszno products, not to an outside store |
| `haszno_catalog_discard_import_list` | `ids` | **confirm** |

### Rules

| Tool | Parameters | Note |
|---|---|---|
| `haszno_catalog_list_rules` | none | |
| `haszno_catalog_create_rule` | `name`, `trigger` (`feed_import`, `market_price`, `manual`), `actions`, `conditions?`, `enabled?` | **confirm** when an automatic trigger lists or unlists |
| `haszno_catalog_update_rule` | `id`, then the fields to change | The same |
| `haszno_catalog_run_rule`, `haszno_catalog_delete_rule` | `id` | **confirm** |

With automatic approval switched on in the shop, a rule's price proposals apply at once: tell the owner before you create one.

### Proposals and the pricing strategy of a store

| Tool | Parameters | Note |
|---|---|---|
| `haszno_catalog_list_proposals` | `status?` (`pending`, `approved`, `rejected`, `rolled_back`, `stale`), `limit?` | Read only |
| `haszno_catalog_approve_proposals`, `haszno_catalog_reject_proposals` | | Do not call them: every agent gets 403. Only the owner approves or rejects, at https://haszno.com/app/jovahagyas |
| `haszno_catalog_get_shop_pricing` | `shopConnectionId` | |
| `haszno_catalog_set_shop_pricing` | `shopConnectionId`, then `strategy?` (`követő`, `stabil`, `max_haszon`), `undercutPct?`, `minProfitFt?`, `minProfitPct?`, `ceilingGross?`, `autoApply?`, `enabled?` | **confirm** when a guard gets weaker, e.g. `autoApply` on |
| `haszno_catalog_reprice_shop` | `shopConnectionId` | **confirm.** With `autoApply` on the new prices go live |

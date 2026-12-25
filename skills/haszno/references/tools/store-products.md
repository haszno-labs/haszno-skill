## Products and texts of a connected store (`haszno_store_*`) _(hosted, shop token)_

WooCommerce, Medusa and Shopify stores; another platform is refused. Steps: [Recipe 32](../recipes/32-improve-product-texts.md).

| Tool | Parameters | Note |
|---|---|---|
| `haszno_store_list_products` | `connectionId`, `q?`, `band?` (`all`, `good`, `ok`, `bad`, `none`), `sort?`, `page?` | 25 per page: SEO score, price, stock |
| `haszno_store_get_product` | `connectionId`, `productId` | Live texts, `textsVersion`, `previous`, SEO checks |
| `haszno_store_update_product_texts` | `connectionId`, `productId`, `textsVersion`, `description?`, `seoTitle?`, `seoDescription?` | Without `confirm: true` a preview. With it the text is **live at once**: ask the owner first |
| `haszno_store_preview_text_batch` | `connectionId`, `items` (up to 50: `productId`, `textsVersion`, texts) or `undoOf` | Changes nothing in the store. Returns the texts, `problems` and an `operationId`, valid for 24 hours |
| `haszno_store_apply_text_batch` | `connectionId`, `operationId`, `confirm` | Saves exactly the previewed texts, **live at once**: ask the owner first. `partial`: repeat with the same `operationId` |
| `haszno_store_get_text_batch` | `connectionId`, `operationId`, `productIds?` | State and full texts, also after a timeout |
| `haszno_store_set_product_keywords` | `connectionId`, `productId`, `keywords` (up to 5) | Kept in Haszno; the store does not change. Replaces the earlier ones |
| `haszno_store_sync_products` | `connectionId` | Reads the store into Haszno. Needed once |

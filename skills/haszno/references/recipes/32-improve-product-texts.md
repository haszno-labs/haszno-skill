## Recipe 32: Improve the product texts of a connected store

For „javítsd a termékleírásokat”, "rewrite my product descriptions", SEO titles and meta descriptions, one product or many.
Connected WooCommerce, Medusa and Shopify stores; if the store is refused as unsupported, write the text in the chat and let the
owner paste it. You write the texts yourself. **Saving changes the live shop at once.**

### Read and write the texts

1. `haszno_list_shop_connections`: the `connectionId`. More than one store: ask which.
2. `haszno_store_list_products` with `band: "bad"` (or `"none"`) and `sort: "score-asc"`. Empty with `sync.syncedAt: null`:
   the store was never read; ask, then `haszno_store_sync_products`.
3. `haszno_store_get_product`: the live texts, `format`, `textsVersion` and the missing SEO points. `texts.notEditable` names what
   cannot be saved, for example `no_write_scope`: the Shopify key lacks `write_products`. Tell the owner.
4. Write only from facts the store gives. No invented size, material, price, rating or promise. Keep the format (text or html)
   and the SEO plugin's variables. SEO title up to 60 characters, meta description 120–160. In Shopify only the main language changes.
   No template text with only the name swapped: many such pages can push the whole shop down in Google (scaled content abuse).

### One product

5. **Preview:** `haszno_store_update_product_texts` with the `textsVersion` and the new texts, without `confirm`. Show the old and
   the new text and `undoable`, then ask the owner.
6. **After the yes to these texts:** the same call with `confirm: true`. Changed in the store since: go back to step 3.
7. **Undo:** `haszno_store_get_product` returns the replaced texts as `previous`; preview and save them again. Only the last
   version is kept.

CLI: `haszno stores texts list`, `show` and `save` ([commands](../commands/haszno-stores-connected-shops.md)).

### Many products, up to 50 at once

Without the hosted tools the same steps work with `haszno stores texts bulk preview`, `save`, `status` and `undo` (CLI 0.26.0+,
[commands](../commands/haszno-stores-connected-shops.md)): `save` gets its `--yes` only after the owner's yes to that preview.

5. **Preview:** `haszno_store_preview_text_batch` with `connectionId` and `items` (`productId`, `textsVersion` and the new texts).
   Nothing changes in the store. Show the owner every old and new text, and the products left out (`problems`). Read shortened ones
   (`cutTexts`) with `haszno_store_get_text_batch`. The `operationId` stands for exactly these texts for 24 hours.
6. **Ask the user first. One yes covers this preview only:** then `haszno_store_apply_text_batch` with the `operationId` and
   `confirm: true`. Status `partial`: call it again with the same `operationId`, later if it stopped at `hourly_limit`. No product is
   saved twice. A changed text needs a new preview and a new yes.
7. **After a timeout:** `haszno_store_get_text_batch`. Report saved, refused and waiting products separately.
8. **Undo:** `haszno_store_preview_text_batch` with only `undoOf` (the saved `operationId`), then show, ask and apply as above.
   Possible for 90 days. A product that changed in the store since is left out.

At most 60 saves an hour per store. Did it help? `haszno_google_text_results`, five weeks later at the earliest; it shows what
happened, not why. Promise no Google position. A tool that is missing:
[what to do](../tools/which-server-has-which-tool.md#a-tool-is-missing).

## Recipe 32: Improve the product texts of a connected store

For „javítsd a termékleírásokat”, "rewrite my product descriptions", SEO titles and meta descriptions. Hosted MCP, connected
WooCommerce and Medusa stores only; for another platform (404) write the text in the chat and let the owner paste it. You
write the texts yourself. **Saving changes the live shop at once.**

1. `haszno_list_shop_connections`: the `connectionId`. More than one store: ask which.
2. `haszno_store_list_products` with `band: "bad"` (or `"none"`) and `sort: "score-asc"`. Empty with `sync.syncedAt: null`:
   the store was never read; ask, then `haszno_store_sync_products`.
3. `haszno_store_get_product`: the live texts, `format`, `textsVersion` and the missing SEO points. `texts.notEditable` names what
   cannot be saved: tell the owner.
4. Write the new text only from facts the store gives. No invented size, material, price, rating or promise. Keep the format
   (text or html) and the SEO plugin's variables. SEO title up to 60 characters, meta description 120–160.
5. **Preview:** `haszno_store_update_product_texts` with the `textsVersion` and the new texts, without `confirm`. Show the old and
   the new text and `undoable`, then ask the owner.
6. **After the owner's yes to these texts:** the same call with `confirm: true`. „Changed in the store since”: go back to step 3.
7. **Undo:** `haszno_store_get_product` returns the replaced texts as `previous`; preview and save them again. Only the last
   version is kept, so copy the old text into the chat before a second save.

Several products: show them in small groups, each with its own old and new text. At most 60 saves an hour per store. If a save
times out, read the product first. Promise no Google position.

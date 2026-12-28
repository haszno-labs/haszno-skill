## Packing, labels and the carrier's day (`haszno_packing_*`, `haszno_labels_*`) _(hosted, shop token)_

The order of the steps and what to tell the owner: `haszno-packing` skill. The two lists only read, the others need a `write` key.

| Tool | Parameters | Note |
|---|---|---|
| `haszno_packing_list` | `limit?` (1–500, default 50) | Read only. `total`, `pieces`, `waiting` (oldest first), `packed`: the last ones, at most 10 |
| `haszno_labels_today` | `limit?` | Read only. `toPrint`, `printedToday`, `withoutLabel` (an order without a delivery address is only in `haszno_packing_list`), `labelsInOnePrint` |
| `haszno_labels_print` | `orderIds` (at most 50), `reprint?` | **confirm.** `file` opens only where a member is signed in; `printed`, `failed` with a reason, `left`. Never orders a label |
| `haszno_packing_mark` | `orderIds` (at most 500), `packed` | **confirm.** `false` takes it back; `notChanged` names what was left alone. Nobody is told |
| `haszno_carrier_close_day` | `carrier` (`mpl`) | **confirm.** Final. The preview has `openParcels` and `lastClosing`; then `closed`, `open`, `postingList` |

- **confirm** means a preview without `confirm: true`: show it, ask the user first, then repeat with `confirm: true`.
- A missing label: `haszno_create_order_shipping_label`, one order at a time ([order tools](typed-orders-returns-coupons-and.md)).
- No answer to a print or a mark: read `haszno_labels_today` or `haszno_packing_list` first. No answer to a closing: those do not show it. The call without `confirm` gives `openParcels` and `lastClosing`, or says that no parcel waits; repeat only after a new yes.

## Stocktake (`haszno_stock_count_*`) _(hosted, shop token)_

Only for a connected WooCommerce store. Everything takes its `connectionId`, from `haszno_list_shop_connections`. The same count is open on https://haszno.com/app/leltar.

| Tool | Parameters | Note |
|---|---|---|
| `haszno_stock_count_get` | | Read only. The open count, its items, and `ready` |
| `haszno_stock_count_find` | `q` | Read only. Name or SKU, a barcode only where it is the SKU; more than one match: ask |
| `haszno_stock_count_add` | `items` (`productId`, `variantId?`, `counted`, `mode`; at most 100), `requestId`, `secondsAgo?` | Notes the count, the store does not change. `secondsAgo`: required when it was counted more than a minute ago. `mode`: `set`, `add`, `correct` |
| `haszno_stock_count_remove` | `itemId`, or `all: true` with `countId` | `all` throws the whole count away: ask the user first |
| `haszno_stock_count_check` | | Reads the store: `differences`, `recount` (moved in the store since: count it again), `problems`, and the `version` to save with |
| `haszno_stock_count_save` | `countId`, `version` | **confirm.** Writes the store, and first brings its paid orders into Haszno: letters to suppliers may go out. `partial` with `stopped.code` `time`: again at once; `store_unavailable`: later; `store_read_only`: after the owner gave a key that may write. `version_changed`: check again |
| `haszno_stock_count_undo` | `countId` | **confirm.** Within 24 hours |

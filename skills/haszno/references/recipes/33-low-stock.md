## Recipe 33: What runs out soon, what to reorder

For „mi fogy el?”, „mit rendeljek utána?”, "low stock", "what should I reorder". Read first, a draft only after a yes.

- **MCP:** `haszno_list_restock`. If your list lacks it: `haszno_api_read` with `path: "/api/restock"`, which gives the four lists at once
- **CLI:** `haszno restock --json` ([commands](../commands/haszno-restock-low-stock.md))

| `list` | Meaning |
|---|---|
| `reorder` (default) | Worth ordering now: `suggestedQty`, `orderCostNet`, `supplier` |
| `soon` | Runs out within its delivery time: `stock`, `daysLeft`, `incoming`, `inDraft`, `leadTimeDays` |
| `dontReorder` | Would not reach the shop's own minimum profit |
| `lowData` | Too few sales for a suggestion |

1. **Say what is covered.** `notChecked` and `leftOut` name what is missing: the connected stores' own sales show only to a
   signed-in person, and products a supplier ships are left out. The full list is at https://haszno.com/app/utanrendeles.
2. Connected WooCommerce, Medusa or Shopify store: `haszno_store_list_products` shows `stock` for each product, without a forecast.
3. `next` means the list goes on. A cut answer (`"truncated": true`, or `"incomplete": true` on the command line) is not the whole list either.
4. Show at most ten rows: product, stock, days left, suggested quantity. `null` means unknown.

### Purchase-order drafts

A draft stays in Haszno: nothing is ordered and no supplier is told.

1. `haszno_create_purchase_draft` with `items` (`id` such as `p12`, `quantity`) and without `confirm`, or `haszno restock draft p12=40`:
   one draft per supplier, with `alreadyOnDraft` and `alreadyOrdered`. Show it and ask the user first.
2. After the yes once with `confirm: true` or `--yes`. Do not repeat it: that makes a second draft. After an unclear
   answer look at the drafts first: `haszno_list_supplier_orders`, or `haszno restock orders`.
3. Ordering, and marking a draft as ordered, received or cancelled, is the owner's step on the page.

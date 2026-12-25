## Recipe 33: What runs out soon, what to reorder

For „mi fogy el?”, „mit rendeljek utána?”, "low stock", "what should I reorder". Read only.

- **MCP:** `haszno_api_call` with `method: "GET"`, `path: "/api/restock"`
- **CLI:** `haszno restock --json` ([commands](../commands/haszno-restock-low-stock.md))

| Field | Meaning |
|---|---|
| `summary` | Counts: `toOrder`, `units`, `orderCostNet`, `soon`, `dontReorder`, `lowData`, `missingCost` |
| `soon` | Runs out soon, most urgent first: `stock`, `daysLeft`, `incoming`, `leadTimeDays` |
| `reorder` | Worth ordering: `suggestedQty`, `orderCostNet` |
| `dontReorder` | Would not reach the shop's own minimum profit |
| `lowData` | Too few sales for a suggestion |

1. **Say what is covered.** An agent key sees only products listed in Haszno with the orders Haszno holds. The best sellers of a
   connected store are not in the answer (`stores` is empty), and products a supplier ships are left out (`dropshipped`).
   `stockConnected: false` means the stock is not a synced count. The full list is at https://haszno.com/app/utanrendeles.
2. Connected WooCommerce, Medusa or Shopify store: `haszno_store_list_products` shows `stock` for each product, without a forecast.
3. A long answer can come back cut (MCP: `truncated` with a text `preview`; CLI: `"incomplete": true`). Do not treat it as the
   whole list: send the owner to the page.
4. Show at most ten rows: product, stock, days left, suggested quantity. `null` means unknown.

**Purchase-order drafts** are a separate write; nothing is sent to the supplier. `haszno restock draft p12=40` shows a preview: ask
the user first, then add `--yes`. Over MCP: `POST /api/restock/purchase-orders` with `haszno_api_call` (a `write` route).
Both create the draft at once, without a separate approval by the owner, so do not send it twice. Existing orders:
`haszno restock orders`. Marking one ordered, received or cancelled (`POST /api/restock/purchase-orders/{id}/status`) is a
`confirm` route: it waits for the owner at the `approvalUrl`.

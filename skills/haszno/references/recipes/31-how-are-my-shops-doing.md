## Recipe 31: How are my shops doing, and why did sales drop?

For „hogy mennek a boltjaim?”, „miért esett vissza az eladás?”, "how is my shop doing". Read only, hosted MCP. On the
CLI only step 3 has a route: `haszno api get /orders/sales-comparison --json`.

1. **All stores at once:** `haszno_stores_overview` with `period` (`7`, `30`, `90` or `365`). Per store: orders against the equal
   period before, revenue, `lastDayWithOrders`, Google places and `attention` codes. At most 20 stores; name `omittedStores`.
2. **One store:** `haszno_get_store_stats` with `connectionId` and `period`: days, top products, followed searches.
3. **Look for the cause in this order,** and stop when the evidence is clear:

   | Check | Tool | What it means |
   |---|---|---|
   | Connection | `attention`: `not_connected`, `connection_error`, `sales_not_available` | The figures are missing, not zero. The owner repairs it at https://haszno.com/app/bekotesek |
   | A sudden stop | `daily` of step 2, `lastDayWithOrders` | Orders that end on one day point to checkout, payment or a site fault. Ask the owner to place a test order |
   | Which products | `haszno_compare_sales` with `days` | Falling products with today's stock and listing. It counts only orders Haszno holds: with order sync off, say so and do not blame demand |
   | Page fault | `haszno_google_page_check` for the home page and one falling product page | noindex, wrong canonical, missing price. At most 30 per 10 minutes |
   | Google clicks | `haszno_api_call` `GET /api/search-console/performance`, `query` `{ "domain": "…", "days": "28" }` | Needs a connected Search Console; 409 means it is not connected |

4. **Report:** the figure, the period, what you found, what you could not check. A drop can also be season: compare `365` when
   there is enough data. Never state a cause you did not measure.
5. Offer one next step: product texts ([Recipe 32](32-improve-product-texts.md)), stock ([Recipe 33](33-low-stock.md)), or prices.

In Google places `0` means not among the first `depth` results and `null` means not measured.

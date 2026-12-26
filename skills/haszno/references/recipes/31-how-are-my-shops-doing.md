## Recipe 31: How are my shops doing, and why did sales drop?

For „hogy mennek a boltjaim?”, „miért esett vissza az eladás?”, "how is my shop doing". Read only.

1. **All stores at once:** `haszno_stores_overview` with `period` (`7`, `30`, `90` or `365`), or `haszno stores --period 30 --json`.
   Per store: orders against the equal period before (`changePct`), the same dates a year earlier (`yearEarlier`), revenue,
   `lastDayWithOrders`, Google places and `attention` codes. At most 20 stores; name `omittedStores`.
   A booking site has no revenue: do not write 0 Ft.
2. **One store:** `haszno_get_store_stats` with `connectionId` and `period`, or `haszno stores show <id> --json`.
3. **Why did it change?** `haszno_store_diagnose` with `connectionId` and `period` (`7` or `30`), or
   `haszno stores diagnose <id> --period 30 --json` (CLI 0.26.0+): the evidence in one answer.
   - `findings` are facts with their numbers. `mayMean` is only a possible cause: say „lehet, hogy”.
   - `notChecked` and `cannotTell`: unknown, not fine. Tell the owner.
4. **More detail, or neither of the two at hand:**

   | Check | Tool | What it means |
   |---|---|---|
   | Connection | `attention`: `not_connected`, `connection_error`, `sales_not_available` | The figures are missing, not zero. The owner repairs it at https://haszno.com/app/bekotesek |
   | A sudden stop | `orders_stopped`, `daily` of step 2 | Can be checkout, payment or a site fault. Ask the owner to place a test order |
   | Season | `yearEarlier`, or `haszno_api_read` `GET /api/shop-connections/{id}/commerce` with `query` `{ "period": "30", "compare": "year-earlier" }` | The same drop a year ago points to season. `pending`: ask again in a few minutes. `no-data` is not zero |
   | Which products | `haszno_compare_sales` with `days` | Counts only orders Haszno holds: with order sync off, say so and do not blame demand |
   | Page fault | `haszno_google_page_check` for the home page and one falling product page | noindex, wrong canonical, missing price |
   | Google clicks | `haszno_api_read` `GET /api/search-console/performance`, `query` `{ "domain": "…", "days": "28" }` | 409: Search Console is not connected |
   | Our own text changes | `haszno_google_text_results` with `connectionId` | Clicks and places before and after a saved text. Not a proof of cause |

5. **Report:** the figure, the period, what you found, what you could not check. Never state a cause you did not measure.
6. Offer one next step: product texts ([Recipe 32](32-improve-product-texts.md)), stock ([Recipe 33](33-low-stock.md)), or prices.

In Google places `0` means not among the first `depth` results and `null` means not measured. A tool that is missing:
[what to do](../tools/which-server-has-which-tool.md#a-tool-is-missing).

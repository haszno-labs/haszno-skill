---
description: Find loss-making or badly priced products, compare them with the market and propose a price plan.
argument-hint: "[query: product name, SKU, supplier or what to check]"
---

# /haszno:prices

Query: `$ARGUMENTS` (empty means the whole shop). Reply in the user's language.
This command ends with a plan. It writes nothing.

## Preflight

Haszno must be signed in and the shop known. If not, point to `/haszno:setup` and stop.

## Plan

Read own products, find problems, compare with public market prices, show a table, stop.
For a large shop, the `pricing-advisor` agent can do the reading, only when this session's Haszno tools start with
`mcp__plugin_haszno_haszno__`, `mcp__haszno__` or `mcp__Haszno_MCP__`: it has no others. Otherwise (another connector name, or only the
command line) do the reading here.

## Steps

1. **Read products.** `haszno_catalog_list_products`, or `haszno products list --all --json`.
   CLI filters: `--losing`, `--over-market`. Apply the query to name, SKU or supplier.
2. **Read floors.** `recommended.floorGross` comes with the products in step 1 (the MCP tool gives at most 100
   in one answer, `next` is the following page). No floor for a product: propose no price for it.
3. **Find problems.** Negative or low margin (compare with the shop's minimum in `haszno_get_shop_settings`,
   or `haszno account settings --json`), price above the market, price below the recommended one.
4. **Compare with the market.** Use `marketMinGross` and `marketShop` from the product data.
   `haszno_market_prices` (by EAN) uses Data API credits: say so and ask before calling it.
   Name the source. No market price is „nincs adat”.
5. **Make the plan.** One row per product:

   | Termék | SKU | Ár most | Árrés % | Piaci min. | floorGross | Javasolt ár | Miért |
   |---|---|---|---|---|---|---|---|

   The new price is never below `floorGross`. If the market is below the floor, say the shop cannot match it.
6. **Stop.** Ask which rows to change. Do not apply, propose, update or unlist anything.

## Verification

- Every number is from the shop's own data or a public market price.
- Every proposed price is at or above its floor.
- A shortened list is reported as partial.

## Summary

Counts of checked and problem products, the table (worst first), and what was not checked.

## Next steps

Only after an explicit yes to the shown rows:

- Check automation first (`automationPaused` or `paused` must be exactly `false`), else stop.
- Bulk, to the recommended price: `haszno_catalog_preview_recommended_prices` shows old and new prices and changes
  nothing. After a yes to that preview: `haszno_catalog_apply_recommended_prices` with its `operationId`.
  After a timeout: `haszno_catalog_get_recommended_price_status`, never apply again blindly.
  CLI: `haszno products price-plan --ids <ids>`, `price-apply <operationId> --yes`, `price-status <operationId>`.
- Or submit proposals: `haszno proposals propose`. The owner approves them at
  https://haszno.com/app/jovahagyas. Never approve them yourself.

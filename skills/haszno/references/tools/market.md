## SEO and market data (`haszno_market_*`) _(uses Data API credits)_

Each tool's description says what a call costs (1 to 10 credits): tell the user and get a yes first. `haszno_market_usage`
(hosted) is free: it shows the credits left and the price of every tool, and with `tool` and `arguments` the highest cost of that
one call. `haszno_credits` (hosted, free): all credits, what they buy, and the separate AI budget. Main coverage is Hungary; rankings come from Haszno's own index and are **not Google
rankings**. The answer is `{ source, cost, data }`: name the source with every figure. A missing measurement is an error (stdio) or
`data: null` with a `code` (hosted), never zero.

| Both servers | Input |
|---|---|
| `haszno_market_prices`, `haszno_market_price_history` | `ean` |
| `haszno_market_keyword_metrics` | `keyword` |
| `haszno_market_domain_overview`, `haszno_market_domain_keywords`, `haszno_market_competitors` | `domain` |
| `haszno_market_keyword_gap` | `domain`, `competitor` |
| `haszno_market_shops_by_technology` | `technology` |
| `haszno_market_shop_report` (stdio 0.21.0+): one webshop in one call | `domain`, `sections?`, `estimate?` (free) |
| `haszno_store_market_picture` (free, stdio 0.21.0+): the own store | `part`, `connectionId?` |

| Hosted only | For |
|---|---|
| `haszno_market_find_product` | The barcode of a product known by name (`q`) |
| `haszno_market_offers`, `haszno_market_offers_bulk` | Every known offer by `ean` or `url`; up to 100 `eans` |
| `haszno_market_shop_products`, `haszno_market_changes`, `haszno_market_sold_out` | What a competitor sells, changed, ran out of |
| `haszno_market_price_gaps`, `haszno_market_price_index`, `haszno_market_brand` | Price differences, a category's index, a brand |
| `haszno_market_shop_analysis` | One analysis of another shop: price standing, pricing habit, rivals, range, openings |
| `haszno_market_deal_check` | Whether a discount is real. Not a legal assessment |
| `haszno_market_domain_traffic` | Visits, always an estimate |
| `haszno_market_price_watch` | Watch list. `add` and `remove` are writes |

Following competitors (hosted): `haszno_list_watched_competitors`, `haszno_watch_competitor` (**confirm**). The score is
speed, SEO and page quality, not a price. How: `haszno-market-data` skill.

Stdio only: `haszno_market_keyword_results`, `haszno_market_related_keywords`, `haszno_market_keyword_trend`, `haszno_market_keyword_seasonality`,
`haszno_market_keyword_history`, `haszno_market_first_place`, `haszno_market_ai_shops` (`keyword`), `haszno_market_backlinks`,
`haszno_market_site_audit`, `haszno_market_ai_domain_keywords`, `haszno_market_company_profile` (`domain`),
`haszno_market_observed_prices` (`ean`), `haszno_market_places` (`q`, optional `city`).

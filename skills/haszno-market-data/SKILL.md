---
name: haszno-market-data
description: >
  Outside data through Haszno: public market prices by barcode, competitors and following
  them, what a rival shop sells or changed, SEO keywords, domain data, analysis of a public
  webshop, where a service site stands in its topic, Google page check, Google updates,
  Google clicks before and after a text change, Data API credits. Use for: "Haszno
  market price of this EAN", "who are my competitors, check with Haszno", "Haszno keyword
  data", "why does Google not find my shop", "did the new texts bring Google clicks";
  Hungarian: „mennyiért adják mások?”, „versenytárs-elemzés a Hasznóval”, „milyen
  kulcsszavakra keresnek?”, „Haszno boltelemzés”, „figyeld a konkurens boltot”, „miért nem
  talál meg a Google?”. Not for
  changing the shop's own prices or texts.
---

# Haszno market data

Reading only, but the Data API uses credits. The user's own sales: the main `haszno` skill.

## First calls (read only)

| Need | MCP | CLI |
|---|---|---|
| Market price of an own product (no credits) | `haszno_catalog_get_market_offers` | |
| Barcode of a product known by name | `haszno_market_find_product` (hosted) | |
| Price of an EAN, and its history | `haszno_market_prices`, `haszno_market_price_history` | `haszno data prices <ean>`, `haszno data price-history <ean>` |
| Where the own connected store stands (free) | `haszno_store_market_picture` | |
| Everything about another webshop | `haszno_market_shop_report` with `estimate: true` | `haszno data shop-report <domain>` |
| Keyword | `haszno_market_keyword_metrics` | `haszno data keyword "<word>"` |
| Domain and competitors | `haszno_market_domain_overview`, `haszno_market_competitors` | `haszno data domain <domain>`, `haszno data competitors <domain>` |
| Keywords a competitor has | `haszno_market_keyword_gap` | `haszno data gap <domain> <competitor>` |
| Competitors the shop follows, with their website score | `haszno_list_watched_competitors` (hosted) | |
| What our saved product texts brought in Google | `haszno_google_text_results` (hosted) | |
| Did a Google update hit us? | `haszno_api_read` `GET /api/search-console/updates` with `domain` | |
| Topic of a site that is not a webshop: its searches, its place, who leads | `haszno_site_topic` (hosted, `write` key, up to two minutes) | `haszno google topic <domain>` (CLI 0.26.0+) |
| Check one page for Google | `haszno_google_page_check` | `haszno google check <url>` |
| Credits left, and the price of a call before you make it (free) | `haszno_market_usage` (hosted), with `tool` and `arguments` for one call | `haszno data usage` |

The two servers have different `haszno_market_*` tools, also for a competitor's products, changes and price gaps: [market tools](../haszno/references/tools/market.md). All commands: [data commands](../haszno/references/commands/haszno-data-seo-and-market.md).

## Steps

### Market question

1. Ask for the EAN, keyword or domain if you do not have it. Do not guess an EAN.
2. `haszno_market_usage` with `tool` and `arguments` tells the price. Say it and end your turn: the question itself is not a yes to spending.
3. Report each figure with its `source`. Main coverage is Hungary.

### One webshop in the market

„Elemezd ezt a boltot”, „milyen a versenytársam?”, „hol állok a piacon?”. In Claude Code: `/haszno:market`.

1. The own connected store: `haszno_store_market_picture`, one `part` a call, free. The paid report does not find a connected shop.
2. Another shop: `haszno_market_shop_report` with `estimate: true` and only the `sections` the question needs. Say the price and end your turn.
3. After the yes the same call without `estimate`, once. A lost answer may have been charged: say so, do not repeat it.
4. Answer: the three findings that matter most, each with its number; then prices, rivals, range, service and ratings; last what to look at first.
   Name source and date. Traffic is an estimate. `null` and `missing` are „nincs adat”. Never name a price to set or advise following a rival.

A server without the report: `haszno_market_shop_analysis`, one analysis a call.

### Watch a competitor (hosted MCP only)

„Figyeld a konkurens boltot”: `haszno_watch_competitor` with `action`, `ownDomain` and `competitorDomain`. Without `confirm` it shows what would change; ask the user first, then `confirm: true`. At most ten for each own domain.

- Adding starts no measuring. That is `action: "weekly_on"`, a yes of its own: it measures every week and may e-mail the owner.
- The score (0–100) is speed, SEO and page quality. It is neither a price nor a Google place. `null`: not measured yet.
- Page: https://haszno.com/app/versenytars-figyelo

### Webshop analysis (hosted MCP only)

1. `haszno_analysis_skill` first: it explains each number.
2. `haszno_analysis_site_check` with `domain`, then `haszno_analysis_start`.
3. `haszno_analysis_get` every 10 seconds while the status is `feldolgozas`. Stop at `kesz` or `hiba`. Do not start it again.
4. `haszno_analysis_market` when it is `kesz`.

The site check and the start need a `write` key. Steps and how to read the numbers: [Recipe 30](../haszno/references/recipes/30-analyse-a-webshop.md).

### Google ranking

In the Claude Code plugin `/haszno:google` runs this whole routine and stops before any change.

1. `haszno_google_growth_skill` or `haszno google guide`, and follow it.
2. Several sites: `haszno_stores_overview` or `haszno stores` shows the weekly measured Google places. Start with searches at places 4–20.
3. Check pages. The check reads HTML before JavaScript runs, so look at the loaded page in a browser before you call something fixed or missing. At most 30 checks per shop per 10 minutes.
4. Changing texts is a separate write: products of a connected store with [Recipe 32](../haszno/references/recipes/32-improve-product-texts.md), pages of a Haszno webshop with the `haszno-webshop` skill.

Google updates: `GET /api/search-console/updates` lists the latest ones; `reports` compares the week before and after, only while `watching` is on. The owner switches it on, and connects Search Console, at https://haszno.com/app/boltelemzes#google. A fall after an update does not prove the update caused it.

## Needs a yes

The request itself is not the yes, also when it sounds like an order: show what would happen, end your turn with the question, and write only after the answer.

[Safety rules](../haszno/references/safety.md) apply: calls that cost credits, and any change made because of the findings.

## Common mistakes

- Calling missing data zero. `keyword_not_found`, `domain_not_found` or `data: null` means no data.
- Calling Haszno rankings Google rankings. They come from Haszno's own index, which holds webshops only: for a service site use `haszno_site_topic`. There a place is a Google place only when `source` is "Google".
- Reading `place: null` as „not in Google”. It means not among the `checkedResults` first results; `measured: false` means nobody measured it.
- Calling `trend` or `seasonality` a number of searches. It is relative interest.
- Reading `cheaperCount` in an analysis as a competitor price or a saving. It is neither: see Recipe 30.
- Saying a `matchConfidence: "medium"` item is the same product.
- Promising a Google position.
- Retrying in a loop on "Túl sok elemzési kérés". Wait and tell the user.

## Model answer

„Mennyiért adják mások a Minta kávéfőzőt?” (made-up product and figures: copy the form, not the content)

> 6 boltban találtam meg, 24 900 és 31 500 Ft között, a középső ár 27 900 Ft. Nálad 29 900 Ft, tehát 2 000 Ft-tal drágább.
> Forrás: a Haszno nyilvános árgyűjtése, március 2-i mérés.
> Egy hetedik találat csak a neve alapján hasonló, azt nem számoltam bele. Megnézzem, mennyi az árrésed 27 900 Ft-on?

## More

- [Google tools](../haszno/references/tools/google.md), [Google commands](../haszno/references/commands/haszno-google-google-ranking.md)
- [Daily market research](../haszno/references/recipes/22-napi-piaci-kutatas.md)
- Pricing actions: the `haszno-pricing` skill.

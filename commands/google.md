---
description: Find what holds a webshop or service site back in Google, and propose the first fixes. Read only.
argument-hint: "[domain, or empty for every connected site]"
---

# /haszno:google

Domain: `$ARGUMENTS` (empty means every connected site). Reply in the user's language.
This command ends with a short list of fixes. It changes nothing and spends no credits.

## Preflight

Haszno must answer and be signed in. If not, point to `/haszno:setup` and stop.

## Plan

Read the guide, pick the site and the searches worth the work, check a few pages, propose fixes, stop.
For several sites or many pages, the `google-advisor` agent can do the reading, only when this session's Haszno tools start with
`mcp__plugin_haszno_haszno__`, `mcp__haszno__` or `mcp__Haszno_MCP__`: it has no others. Otherwise (another connector name, or only the
command line) do the reading here.
For a service site run `haszno_site_topic` first (step 4) and put its answer into the brief: the agent cannot call it.

## Steps

1. **Guide.** `haszno_google_growth_skill`, or `haszno google guide`. Follow it.
2. **Sites.** `haszno_stores_overview`, or `haszno stores --json`: sales and weekly measured Google places of every site
   in one answer. If both are missing: `haszno_list_shop_connections`, then `haszno_api_read` with
   `GET /api/shop-connections/<id>/google-ranks` for each connected one. No measurement is „nincs adat”.
3. **Real Google data.** `haszno_api_read` with `GET /api/search-console/status`. Connected: read
   `GET /api/search-console/performance` with `domain` and `days=28` (clicks by day), and
   `GET /api/search-console/rankings` with `domain` (searches and pages). Not connected: the owner connects it in
   Haszno; name this as the first fix, because clicks cannot be measured without it.
4. **Pick at most three searches per site.** First the ones at places 4–20 that people really search for, then the
   ones with demand where the site is not found.
   A service site, not a webshop: section 7 of the guide. `haszno_site_topic` with its domain, or `haszno google topic <domain>` (CLI 0.26.0+), gives up to ten searches of its
   topic, its place and who leads (up to two minutes; it needs a `write` key but changes nothing). Do not look the site up in the
   Haszno index: that holds webshops only.
5. **Check pages.** `haszno_google_page_check`, or `haszno google check <url>`: home, one category or service page,
   one product, and the page that should answer the chosen search. At most 30 checks per 10 minutes for the whole shop.
   Look for: wrong canonical, noindex, missing or repeated h1, h1 that names the shop instead of the page,
   sample or stuffed titles, menu links to a non-canonical address, no own page for a town or a main service.
6. **Stop.** Show the fixes and ask which one to do. Changing a text or a page is a separate, approved step.

## Verification

- Each finding names its URL and what the check returned.
- The check reads the HTML before JavaScript: say „a szerver HTML-jében”, and confirm in a browser before a fix.
- Haszno-index places are not Google places. Say which one a number is, and its date. In `haszno_site_topic` only `source`
  "Google" makes it a Google place.
- `place: null` means not among the checked results (`checkedResults`), not „nincs a Google-ben”. `measured: false` is „nincs adat”.

## Summary

One table, most useful first: site, page, what is wrong, proposed text or change, which search it helps.
Then what was not measured. Never promise a position.
Never propose pages in bulk (one per town, synonym or filter, reworded texts): Google calls it scaled content abuse and can
push the whole domain down. Improve an existing page first.

## Next steps

- Do the first fix (preview, then an explicit yes).
- Measure again after 4 to 6 weeks, with the same source. Texts saved through Haszno: `haszno_google_text_results`.
- Keyword or competitor data from `haszno_market_*` uses credits: ask first.

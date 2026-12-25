## Which server has which tool

The hosted server (`https://haszno.com/api/mcp`, also `/api/v1/mcp`) and the local stdio server (`@haszno/mcp`) expose different
sets. Check the client's tool list; if a tool is missing, use its counterpart or the CLI. A missing tool never relaxes a
[safety rule](../safety.md).

| Server | Tools |
|---|---|
| Both | `haszno_capabilities`, `haszno_docs_*`, `haszno_google_*`, `haszno_shop_*` incl. jobs (hosted has no local file access), `haszno_job_*`, `haszno_jobs_search`, `haszno_booking_*` (other parameters), `haszno_modules_*`, `haszno_repo_*`, part of `haszno_market_*` ([list](market.md)) |
| Hosted only | `haszno_api_*`, `haszno_stores_overview`, `haszno_get_store_stats`, `haszno_compare_sales`, `haszno_store_*` (texts of a connected store), orders, returns, coupons and settings (`haszno_list_orders`, …), most `haszno_catalog_*`, `haszno_webshop_*`, `haszno_analysis_*`, `haszno_blog_*` except `haszno_blog_latest`, `haszno_onboarding_skill` |
| Stdio only | `haszno_ping`, `haszno_account_*`, `haszno_automation_get` / `_set`, `haszno_products_*`, `haszno_proposals_*`, `haszno_rules_*`, `haszno_orders_*`, `haszno_ideas_*`, `haszno_feeds_*`, `haszno_catalogue_search`, `haszno_catalog_list_suppliers` / `_supplier_products` / `_supplier_view`, `haszno_import_list_*`, `haszno_connections_list`, `haszno_peers_*`, `haszno_blog_latest`, `haszno_daily_report`, `haszno_research_brief`, `haszno_post_findings`, `haszno_list_actions`, `haszno_propose_action`, `haszno_withdraw_action` |

### Chat connectors (claude.ai, ChatGPT)

A chat connection lists only a core set: overview, orders, own products and prices, texts of a connected store, docs, and the
finders. A tool that a skill names but your list lacks is not gone. Reach the same function through its route:

1. `haszno_capabilities` with a short `query`: the area, and often the route.
2. `haszno_api_list` with one keyword (`restock`, `coupons`, `booking`): it matches part of the path or summary, so use one English word.
3. `haszno_api_describe` with the `method` and `path`: parameters and `risk`.
4. `haszno_api_call`. A `read` route answers at once. A `write` route runs at once, so ask the user first. A `confirm` route
   is only queued for the owner after `confirm: true`: follow the `actionId` with `haszno_api_call_status`, do not send it again.

| Not in the core list | Route |
|---|---|
| `haszno_compare_sales` | `GET /api/orders/sales-comparison`, `query` `{ "days": "28" }` |
| `haszno_list_dispatch_delay_alerts` | `GET /api/orders/dispatch-delay/alerts` |
| Low stock | `GET /api/restock` |
| Who am I | `GET /api/auth/me` |

A query string goes into `query`, never into `path`.

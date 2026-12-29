## Which server has which tool

The hosted server (`https://haszno.com/api/mcp`, also `/api/v1/mcp`) and the local stdio server (`@haszno/mcp`) expose different
sets. Check the client's tool list; if a tool is missing, use its counterpart or the CLI. A missing tool never relaxes a
[safety rule](../safety.md).

| Server | Tools |
|---|---|
| Both | `haszno_capabilities`, `haszno_docs_*`, `haszno_google_*`, `haszno_shop_*` incl. jobs (hosted has no local file access), `haszno_job_*`, `haszno_jobs_search`, `haszno_jobs_best`, `haszno_booking_*` (other parameters), `haszno_modules_*`, `haszno_repo_*`, part of `haszno_market_*` ([list](market.md)) |
| Hosted only | `haszno_api_*`, `haszno_today`, `haszno_stores_overview`, `haszno_store_diagnose`, `haszno_get_store_stats`, `haszno_compare_sales`, `haszno_google_text_results`, `haszno_site_topic`, `haszno_watch_competitor`, `haszno_watchers_*`, `haszno_credits`, `haszno_ai_visibility_weeks`, `haszno_packing_*`, `haszno_labels_*`, `haszno_carrier_close_day`, `haszno_stock_count_*`, `haszno_shop_uptime`, `haszno_shop_security*`, `haszno_coolify_*`, `haszno_vercel_*`, `haszno_mailer_*`, `haszno_email_template_*`, `haszno_editor_*`, `haszno_store_*` (texts of a connected store), orders, returns, coupons and settings (`haszno_list_orders`, …), restock, letters to buyers, posts and reviews, `haszno_restaurant_*`, `haszno_fitness_*`, `haszno_szamlazo_*`, `haszno_szamlazzhu_*`, most `haszno_catalog_*`, `haszno_webshop_*`, `haszno_upload_url`, `haszno_analysis_*`, `haszno_blog_*` except `haszno_blog_latest`, `haszno_onboarding_skill` |
| Stdio only | `haszno_ping`, `haszno_account_*`, `haszno_automation_get` / `_set`, `haszno_products_*`, `haszno_proposals_*`, `haszno_rules_*`, `haszno_orders_*`, `haszno_ideas_*`, `haszno_feeds_*`, `haszno_catalogue_search`, `haszno_catalog_list_suppliers` / `_supplier_products` / `_supplier_view`, `haszno_import_list_*`, `haszno_connections_list`, `haszno_peers_*`, `haszno_blog_latest`, `haszno_daily_report`, `haszno_research_brief`, `haszno_post_findings`, `haszno_list_actions`, `haszno_propose_action`, `haszno_withdraw_action` |

### A tool is missing

New hosted tools appear with a Haszno release, so this skill can name one that your server does not have yet. Then ask
`haszno_capabilities` with a short `query` and use what it offers. Do not guess a name, and tell the user what you could not check.

From a terminal `haszno tool <name>` (CLI 0.35.0+) calls the hosted tools too: [how](../commands/haszno-tool-any-mcp-tool.md).

### Chat connectors (claude.ai, ChatGPT)

A chat connection lists only a core set: overview, orders, own products and prices, texts of a connected store, docs, and the
finders. A tool that a skill names but your list lacks is not gone. Reach the same function through its route:

1. `haszno_capabilities` with a short `query`, or with the name of the tool: the area, and often the route.
2. `haszno_api_list` with a few words, English or Hungarian (`restock`, „kupon”, `order refund`), or a path: the best match comes first.
3. `haszno_api_describe` with the `method` and `path`: parameters and `risk`.
4. A `read` route: `haszno_api_read`, up to ten at once with `calls`. The others: `haszno_api_call`. A `write` route runs at once, so ask the user first. A `confirm` route
   is only queued for the owner after `confirm: true`: give the owner the `approvalUrl` and follow the `actionId` with
   `haszno_api_call_status`. Do not send it again.

For larger work the owner can connect Haszno again with an address that lists more tools: `https://haszno.com/api/mcp?tools=all` for every
tool (Claude Code on the web, claude.ai/code), or only some areas, for example
`https://haszno.com/mcp?areas=orders,catalog` or `https://haszno.com/mcp?areas=webshop,site`. The address changes the list, not what is allowed.

| Not in the core list | Route |
|---|---|
| `haszno_compare_sales` | `GET /api/orders/sales-comparison`, `query` `{ "days": "28" }` |
| `haszno_list_dispatch_delay_alerts` | `GET /api/orders/dispatch-delay/alerts` |
| `haszno_store_preview_text_batch` | `POST /api/shop-connections/{id}/products/text-batches` |
| `haszno_store_apply_text_batch` | `POST /api/shop-connections/{id}/products/text-batches/{operationId}/apply` (queued for the owner) |
| `haszno_google_text_results` | `GET /api/shop-connections/{id}/products/text-results` |
| `haszno_list_restock` | `GET /api/restock` |
| `haszno_create_purchase_draft` | `POST /api/restock/purchase-orders`, `body` `{ "items": [{ "id": "p12", "quantity": 40 }] }`: makes the draft at once |
| `haszno_webshop_template_list`, `haszno_webshop_design_list` | `GET /api/webshop/templates`, `GET /api/webshop/designs`. To change them connect with `areas=webshop,site`: there the tools show a preview first |
| `haszno_watchers_list` | `GET /api/watchers` |
| `haszno_watchers_set` | `PUT /api/watchers/settings`, `body` `{ "off": ["elfekvo"] }`: `off` is the whole list, a kind left out is switched on. Read it first |
| `haszno_watchers_request_action` | `POST /api/watchers/{kind}/act` (queued for the owner) |
| Who am I | `GET /api/auth/me` |

A query string goes into `query`, never into `path`.

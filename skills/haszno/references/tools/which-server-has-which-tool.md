## Which server has which tool

The hosted server (`https://haszno.com/api/v1/mcp`) and the local stdio server (`@haszno/mcp`) expose
different sets. Check the client's tool list; if a tool is missing, use the CLI. A missing tool never
relaxes a safety rule: a bulk price write needs `automationPaused: false` from `haszno_get_shop_settings` (hosted), or `paused: false`
from `haszno_automation_get` (stdio) or `haszno rules automation --json` (CLI). If none can be read, stop.

| Server | Tools |
|---|---|
| Both | `haszno_capabilities`, `haszno_shop_*` incl. jobs (hosted has no local file access), `haszno_job_*`, `haszno_jobs_search`, `haszno_booking_*`, `haszno_modules_*`, `haszno_repo_*`, `haszno_google_*` (not every name in a family) |
| Hosted only | `haszno_stores_overview`, `haszno_get_store_stats`, `haszno_api_*`, `haszno_blog_*` except `haszno_blog_latest`, the typed order/return/warranty/coupon/settings tools (`haszno_list_orders`, `haszno_ship_order`, …), the typed `haszno_catalog_*` tools for own products, rules, import list, proposals and pricing |
| Stdio only | `haszno_ping`, `haszno_account_*`, `haszno_automation_get` / `_set`, `haszno_products_*`, `haszno_proposals_*`, `haszno_rules_*`, `haszno_orders_*`, `haszno_ideas_*`, `haszno_feeds_*`, `haszno_catalogue_search`, `haszno_catalog_list_suppliers` / `_supplier_products` / `_supplier_view`, `haszno_import_list_*`, `haszno_connections_list`, `haszno_peers_*`, `haszno_blog_latest`, `haszno_daily_report`, `haszno_research_brief`, `haszno_post_findings`, `haszno_list_actions`, `haszno_propose_action`, `haszno_withdraw_action` |

# Haszno MCP Tool Reference

All tools are prefixed `haszno_`. Read-only tools can be called freely.
Many write tools need `confirm: true`, some write at once: ask the user first for both.

> **Prefer a typed tool.** Use `haszno_api_list` / `haszno_api_describe` / `haszno_api_read` / `haszno_api_call`
> only for endpoints not covered by a named tool. See the discovery workflow in
> [`references/agent-api-discovery.md`](agent-api-discovery.md).

Rules for every file below ([all safety rules](safety.md)):

- The hosted and the local server have different tools ([list](tools/which-server-has-which-tool.md)). A missing tool never
  relaxes a safety rule: a bulk price write needs `automationPaused: false` from `haszno_get_shop_settings` (hosted), or
  `paused: false` from `haszno_automation_get` (stdio) or `haszno rules automation --json` (CLI). If none can be read, stop.
- If neither the section nor the [legend](tools/credential-scope-legend.md) says which credential a tool needs, assume a
  legacy key.

## Contents

Open only the file you need. To find a tool by name, search the folder `references/tools/`.

- [Which server has which tool](tools/which-server-has-which-tool.md) (5 KB)
- [Documentation (`haszno_docs_*`) _(hosted and stdio, no extra scope; stdio needs 0.12.0+)_](tools/docs.md) (1 KB)
- [SEO and market data (`haszno_market_*`) _(uses Data API credits)_](tools/market.md) (2 KB)
- [Google ranking of the shop (`haszno_google_*`) _(read-only, no credits; stdio needs 0.15.0+)_](tools/google.md) (1 KB)
- [Credential scope legend](tools/credential-scope-legend.md) (1 KB)
- [Shop / marketplace (`haszno_shop_*`)](tools/shop.md) (18 KB)
- [Utility and account checks](tools/utility-and-account-checks.md) (1 KB)
- [Account & settings (`haszno_account_*`) _(legacy key)_](tools/account.md) (2 KB)
- [Products (`haszno_products_*`) _(legacy key)_](tools/products.md) (2 KB)
- [Catalogue (`haszno_catalog_*`) _(legacy key)_](tools/catalog.md) (2 KB)
- [Proposals (`haszno_proposals_*`)](tools/proposals.md) (3 KB)
- [Rules (`haszno_rules_*`) _(legacy key)_](tools/rules.md) (3 KB)
- [Orders (`haszno_orders_*`) _(legacy key for most; see note)_](tools/orders.md) (1 KB)
- [Ideas (`haszno_ideas_*`) _(legacy key)_](tools/ideas.md) (1 KB)
- [Feeds (`haszno_feeds_*`) _(legacy key)_](tools/feeds.md) (1 KB)
- [Catalogue search (`haszno_catalogue_search`) _(legacy key)_](tools/catalogue-search.md) (1 KB)
- [Import list (`haszno_import_list_*`) _(legacy key)_](tools/import-list.md) (2 KB)
- [Store connections (`haszno_connections_list`) _(legacy key)_](tools/connections-list.md) (1 KB)
- [P2P peer invites (`haszno_peers_*`) _(legacy key)_](tools/peers.md) (1 KB)
- [Blog / market insights (`haszno_blog_latest`) _(legacy key)_](tools/blog-latest.md) (1 KB)
- [Napi piaci menedzser (`haszno_daily_report`, `haszno_research_brief`, `haszno_post_findings`, `haszno_list_actions`, `haszno_propose_action`, `haszno_withdraw_action`)](tools/napi-piaci-menedzser.md) (5 KB)
- [Booking (`haszno_booking_*`) _(shop token)_](tools/booking.md) (2 KB)
- [Products and texts of a connected store (`haszno_store_*`) _(hosted)_](tools/store-products.md) (2 KB)
- [Watchers (`haszno_watchers_*`) _(hosted)_](tools/watchers.md) (2 KB)
- [Own pictures, designs and page templates for the webshop (`haszno_upload_url`, `haszno_webshop_design_*`, `haszno_webshop_template_*`) _(hosted)_](tools/webshop-uploads.md) (6 KB)
- [Generic API tools _(hosted, shop token)_](tools/generic-api-tools.md) (2 KB)
- [Typed orders, returns, coupons, and shop settings _(shop token)_](tools/typed-orders-returns-coupons-and.md) (4 KB)
- [Packing, labels, stocktake (`haszno_packing_*`, `haszno_labels_*`, `haszno_stock_count_*`) _(hosted, shop token)_](tools/packing-and-stocktake.md) (2 KB)
- [Uptime and known vulnerabilities (`haszno_shop_uptime`, `haszno_shop_security*`) _(hosted, shop token)_](tools/uptime-and-security.md) (1 KB)
- [Deployments (`haszno_coolify_*`, `haszno_vercel_*`) _(hosted, shop token)_](tools/deployments.md) (2 KB)
- [Own domain for letters (`haszno_mailer_*`) _(hosted, shop token)_](tools/mailer.md) (1 KB)
- [Check of a Haszno webshop, clicks, review comments (`haszno_webshop_health`, …) _(hosted, shop token)_](tools/webshop-health.md) (2 KB)
- [Haszno Számla (`haszno_szamlazo_*`) _(hosted, shop token)_](tools/szamlazo.md) (2 KB)
- [Számlázz.hu (`haszno_szamlazzhu_*`) _(hosted, shop token)_](tools/szamlazzhu.md) (2 KB)
- [Typed catalog tools — products, import-list, rules, proposals, pricing _(shop token)_](tools/typed-catalog-tools-products-import.md) (4 KB)
- [Linked GitHub repositories (`haszno_repo_*`)](tools/repo.md) (1 KB)
- [Workspace modules (`haszno_modules_*`)](tools/modules.md) (1 KB)
- [Job seeker (`haszno_shop_job_*`)](tools/shop-job.md) (1 KB)

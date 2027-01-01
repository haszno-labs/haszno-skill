# What Haszno can do: from the owner's words to the skill, the tool and the page

Look here when a request does not name its area. Take the row, load the topic skill, start with the tool. The tool in the table only
reads or explains; for the next step ask `haszno_capabilities` with the owner's own words. The last column is the `page` for
`haszno_docs_read`, and the same page for the owner at `https://docs.haszno.com/en/<page>.html` (Hungarian: `/hu/`).

Is a tool of the table not in your list? See [which server has which tool](tools/which-server-has-which-tool.md). Where the table says
`haszno_capabilities`, search with the words in brackets: the tools are newer than this page.

| Area | The owner says | Skill | Start with | Docs page |
|---|---|---|---|---|
| Today | „mi a teendő ma?”, "what should I do today" | `haszno` | `haszno_today` | `first-questions` |
| Sales of the shops | „hogy mennek a boltjaim?”, "why did sales drop" | `haszno` | `haszno_stores_overview` | `first-questions` |
| Orders | „melyik rendelés késik?”, "late orders" | `haszno-orders` | `haszno_list_orders` | `webshop` |
| Returns and warranty | „visszaküldte a vevő”, "refund" | `haszno-orders` | `haszno_list_returns` | `after-sale` |
| Invoices | „állíts ki számlát”, "invoice" | `haszno-szamlazzhu`, `haszno-szamlazo` (test invoices for now) | `haszno_szamlazzhu_overview`, `haszno_szamlazo_overview` | `invoices` |
| Restocking | „mi fogy el, mit rendeljek?”, "low stock" | `haszno` | `haszno_list_restock` | `restock` |
| Packing | „mit kell ma csomagolni?”, "print the labels" | `haszno-packing` | `haszno_packing_list`, `haszno_labels_today` | `restock` |
| Stocktaking | „leltár”, "count the stock" | `haszno-packing` | `haszno_stock_count_get` | `stocktaking` |
| Products and prices | „melyik termékem veszteséges?”, "reprice" | `haszno-pricing` | `haszno_catalog_list_products` | `automations` |
| Price rules, approvals | „árszabály”, „mi vár rám?”, "pricing rule" | `haszno-pricing`; what waits for a yes: `haszno-orders` | `haszno_catalog_list_rules`, `haszno_list_approvals` | `automations` |
| Watchers | „mit találtak a figyelők?”, "daily checks" | `haszno-watchers` | `haszno_watchers_list` | `automations` |
| Supplier catalogue | „mit áruljak?”, "find products to sell" | `haszno` | `haszno_catalog_search_catalogue` | `suppliers` |
| Selling to other shops | „beszállító vagyok”, "I am a wholesaler" | `haszno-supplier` | the steps in the skill | `suppliers` |
| Market prices, competitors | „mennyiért adják mások?”, "market price" | `haszno-market-data` | `haszno_market_prices` (credits) | `data-api` |
| A webshop in the market | „elemezd ezt a boltot”, „hol állok a piacon?” | `haszno-market-data` | `haszno_store_market_picture`, `haszno_market_shop_report` (credits) | `market-picture` |
| Google | „miért nem talál meg a Google?”, "SEO" | `haszno-market-data` | `haszno_google_growth_skill` | `shop-analysis` |
| Webshop editor | „írd át a főoldalt”, "edit my webshop" | `haszno-webshop` | `haszno_site_builder_skill` | `webshop` |
| Connecting a shop | „kösd be a boltomat”, "connect Shopify" | `haszno-connect-shop` | `haszno_list_shop_connections` | `connect-store` |
| Mobile app of the webshop | „legyen appom”, "App Store" | `haszno` | `haszno_mobile_app_skill` | `mobile-apps` |
| Shop up and safe | „elérhető a boltom?”, „fel lehet törni?”, "vulnerabilities" | `haszno-shop-health` | `haszno_shop_uptime`, `haszno_shop_security` | `shop-security` |
| Newsletter, coupons, posts | „küldj hírlevelet”, "abandoned cart" | `haszno-marketing` | `haszno_email_templates_list`, `haszno_social_list_posts` | `marketing` |
| Blog | „írj cikket”, "blog post" | `haszno-webshop` | `haszno_webshop_blog_list` | `marketing` |
| Sending from your own domain | „levélküldés a saját címemről”, "email API" | `haszno-marketing` | `haszno_mailer_overview` | `mail` |
| Studio | „csinálj képet, videót”, "product video" | `haszno` | `haszno_capabilities` (`stúdió`), costs credits | `studio` |
| Booking | „időpontfoglalás”, "booking page" | `haszno-booking` | `haszno_booking_get_setup` | `booking` |
| Restaurant | „étlap, konyha”, "menu" | `haszno-restaurant-gym` | `haszno_restaurant_get_menu` | `restaurant` |
| Gym | „bérlet, beléptetés”, "gym members" | `haszno-restaurant-gym` | `haszno_fitness_search_members` | `gym` |
| Modules | „kapcsold be a modult”, "which modules" | `haszno` | `haszno_modules_manifest` | `modules-prices` |
| Marketplace | „add fel hirdetésnek”, "sell my bike" | `haszno` | `haszno_shop_search_ads` | `modules` |
| Jobs | „állást keresek”, "job ads" | `haszno` | `haszno_jobs_search`, `haszno_jobs_best` | `modules` |
| Linked code | „javítsd a GitHub-kódot”, "open a pull request" | `haszno` | `haszno_repo_list` | `deployments` |
| Deployments | „kint van már az új verzió?”, "redeploy" | `haszno-shop-health` | `haszno_coolify_overview`, `haszno_vercel_overview` | `deployments` |
| A program for the API | „kódot írok a Hasznóhoz”, "API key" | `haszno-api` | `haszno_api_list` | `quickstart` |

A row is a way in, not a permission: the [safety rules](safety.md) hold in every area.

# Haszno CLI Command Reference

Install / run:
```bash
npm install -g @haszno/cli@0.37.0    # global install
# OR install once via the shared installer:
curl -fsSL https://raw.githubusercontent.com/haszno-labs/haszno-skill/main/install.sh | bash
```

**Global flags** (apply to every command):

| Flag | Default | Description |
|---|---|---|
| `--json` | false | Machine-readable JSON output |
| `--api-url <url>` | `$HASZNO_API_URL` | API base URL |
| `--api-key <key>` | `$HASZNO_API_TOKEN` or `$HASZNO_API_KEY` | Bearer token |

**Credential resolution order:**
1. `HASZNO_API_TOKEN` — preferred for per-shop Bearer tokens (`haszno_` prefix)
2. `HASZNO_API_KEY` / `ARFUTAR_API_KEY` — also accepted (shop token or legacy key)
3. `~/.config/haszno/config.json` — written by `haszno login`
4. `~/.config/arfutar/config.json` (silent backwards-compatibility)
5. `HASZNO_BASIC="user:pass"` — HTTP Basic for demo dataset

**Token scope (which commands work with a per-shop Bearer token `haszno_…`):**

| Command | Shop token |
|---|---|
| `tool`, `pack`, `stock`, `security`, `deploy` _(CLI 0.35.0+)_, `szamlazo` _(CLI 0.32.0+)_, `upload` _(CLI 0.31.0+)_, `watchers`, `mail-templates` _(CLI 0.30.0+)_, `today`, `approvals`, `returns`, `reviews` _(CLI 0.26.0+)_, `stores`, `restock`, `orders late`, `shop`, `jobs`, `booking`, `webshop`, `repo`, `data`, `google`, `docs`, `api`, `modules` | ✅ |
| `products list`, `show`, `price-plan`, `price-apply`, `price-status`; `orders list`; `proposals list`, `propose`; `account settings`, `rules list`, `rules automation`, `catalogue search`, `import list`, `connections list`, `blog` | ✅ |
| `proposals approve`, `reject`, `rollback` | ❌ The owner decides in the web UI |
| `account stats`, `impact`, `suppliers`, `settings update`; `products update`, `listing`, `apply-prices`, `describe`; other `rules` commands; `orders ship`; `import add`, `push`; `ideas`, `peers`, `feeds import-*` | ❌ Legacy key. With a shop token use the hosted MCP tools |

Config dir: `~/.config/haszno` (falls back to `~/.config/arfutar` if present).

## Contents

Open only the file you need. To find a command by name, search the folder `references/commands/`.

- [`haszno login` / `logout` / `whoami` — CLI authentication _(READ / WRITE)_](commands/haszno-login-logout-whoami-cli.md) (3 KB)
- [`haszno shop` — Marketplace (free, no plans)](commands/haszno-shop-marketplace.md) (13 KB)
- [`haszno shop profile` — Seller profile (one-time setup)](commands/haszno-shop-profile-seller-profile.md) (1 KB)
- [`haszno jobs` — álláskeresés, és álláshirdetések cégként _(READ / WRITE)_](commands/haszno-jobs-allashirdetesek-cegkent.md) (3 KB)
- [`haszno tokens` — API token management](commands/haszno-tokens-api-token-management.md) (1 KB)
- [`haszno account` — Account & settings](commands/haszno-account-account-settings.md) (1 KB)
- [`haszno products` — Own shop products](commands/haszno-products-own-shop-products.md) (2 KB)
- [Network suppliers (no typed command)](commands/network-suppliers.md) (1 KB)
- [`haszno proposals`, `haszno approvals` — Price proposals, what waits for the owner](commands/haszno-proposals-price-proposals.md) (2 KB)
- [`haszno rules` — Automation rules](commands/haszno-rules-automation-rules.md) (2 KB)
- [`haszno stores` — all connected shops and their product texts _(CLI 0.25.0+)_](commands/haszno-stores-connected-shops.md) (2 KB)
- [`haszno restock` — what runs out, what to order _(CLI 0.25.0+)_](commands/haszno-restock-low-stock.md) (2 KB)
- [`haszno pack` — packing, labels, end of the day _(CLI 0.35.0+)_](commands/haszno-pack-parcels.md) (1 KB)
- [`haszno stock count` — stocktake from a list or a scanner _(CLI 0.35.0+)_](commands/haszno-stock-count.md) (1 KB)
- [`haszno security` — known vulnerabilities, also in CI _(CLI 0.35.0+)_](commands/haszno-security-vulnerabilities.md) (1 KB)
- [`haszno deploy` — the owner's own Coolify and Vercel _(CLI 0.35.0+)_](commands/haszno-deploy-coolify-vercel.md) (2 KB)
- [`haszno feedback`, `haszno star` — a word to the Haszno team _(CLI 0.27.0+)_](commands/haszno-feedback-and-star.md) (2 KB)
- [`haszno orders`, `haszno returns`, `haszno reviews` — Orders and what comes after](commands/haszno-orders-orders.md) (1 KB)
- [`haszno ideas` — Product ideas](commands/haszno-ideas-product-ideas.md) (1 KB)
- [`haszno feeds` — Import/export feeds](commands/haszno-feeds-import-export-feeds.md) (1 KB)
- [Catalogue search (`haszno catalogue`)](commands/catalogue-search.md) (1 KB)
- [Import list (`haszno import`)](commands/import-list.md) (1 KB)
- [Store connections (`haszno connections`)](commands/store-connections.md) (1 KB)
- [P2P peer invites (`haszno peers`)](commands/p2p-peer-invites.md) (1 KB)
- [Blog / market insights (`haszno blog`)](commands/blog-market-insights.md) (1 KB)
- [`haszno data` — SEO and market data _(READ, uses Data API credits, CLI 0.19.0+)_](commands/haszno-data-seo-and-market.md) (1 KB)
- [`haszno google` — Google ranking of the shop _(read-only, no credits, CLI 0.24.0+)_](commands/haszno-google-google-ranking.md) (1 KB)
- [Setup and monitoring, `haszno today` _(CLI 0.19.0+)_](commands/setup-and-monitoring.md) (1 KB)
- [Napi piaci menedzser (`haszno report`, `haszno research`, `haszno actions`)](commands/napi-piaci-menedzser.md) (3 KB)
- [haszno booking — Időpontfoglaló (appointment booking)](commands/haszno-booking-idopontfoglalo.md) (3 KB)
- [`haszno szamlazo` — Haszno's own invoicing _(CLI 0.32.0+)_](commands/haszno-szamlazo.md) (3 KB)
- [`haszno szamlazzhu` — the shop's own Számlázz.hu account _(CLI 0.29.0+)_](commands/haszno-szamlazzhu.md) (3 KB)
- [`haszno docs` — Documentation _(read-only, no API key)_](commands/haszno-docs-documentation.md) (1 KB)
- [`haszno api` — Generic API client _(any auth)_](commands/haszno-api-generic-api-client.md) (2 KB)
- [`haszno tool` — any MCP tool from the terminal _(CLI 0.35.0+)_](commands/haszno-tool-any-mcp-tool.md) (2 KB)
- [`haszno ads` — Google Ads a helyi gépről _(READ / WRITE — CLI ≥ 0.13.0)_](commands/haszno-ads-google-ads-a.md) (4 KB)
- [`haszno repo` — linked GitHub repositories](commands/haszno-repo-linked-github-repositories.md) (1 KB)
- [`haszno watchers` — the shop's watchers (figyelők) _(CLI 0.30.0+)_](commands/haszno-watchers-figyelok.md) (2 KB)
- [`haszno mail-templates` — e-mail templates of Haszno Mail _(CLI 0.30.0+)_](commands/haszno-mail-templates-levelsablonok.md) (3 KB)
- [`haszno upload` — a picture from this machine into the shop _(CLI 0.31.0+)_](commands/haszno-upload-pictures.md) (1 KB)
- [`haszno webshop` — edit the hosted webshop, own templates and HTML designs](commands/haszno-webshop-edit-the-hosted.md) (4 KB)
- [`haszno modules` — workspace modules](commands/haszno-modules-workspace-modules.md) (1 KB)
- [`haszno oneletrajz` — job-seeker profile (alias: `haszno jobseeker`)](commands/haszno-oneletrajz-job-seeker-profile.md) (1 KB)

# Haszno CLI Command Reference

Install / run:
```bash
npm install -g @haszno/cli@0.24.0    # global install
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

> **Note:** the CLI source (`haszno-labs/haszno-cli`) is not in this reference checkout.
> Rows marked ⚠️ are based on the API endpoint behaviour and are provisionally documented;
> confirm with the CLI maintainer or by running the command before relying on them in production agents.

| Command group | Per-shop token | Legacy key | Source |
|---|---|---|---|
| `haszno shop *` | ✅ | ✅ | API: `/api/v1/shop/*` passes `isPublicPath` |
| `haszno proposals list` | ✅ | ✅ | API: `GET /api/v1/agent/proposals` |
| `haszno proposals propose` | ⚠️ ✅ write-scope (provisional) | ✅ | API: `POST /api/v1/agent/proposals` exists; CLI command unverified |
| `haszno proposals approve / reject / rollback` | ❌ 403 | ✅ | API: `rejectBearerOnApproval` middleware |
| `haszno products list` | ⚠️ ✅ (provisional — via agent route) | ✅ | API: `GET /api/v1/agent/products` exists; CLI routing unverified |
| `haszno orders list` | ⚠️ ✅ (provisional — via agent route, last 20) | ✅ | API: `GET /api/v1/agent/orders` exists; CLI routing unverified |
| `haszno account / rules / catalogue / feeds` | ❌ | ✅ | API: blocked for Bearer tokens on haszno.com |

Config dir: `~/.config/haszno` (falls back to `~/.config/arfutar` if present).

## Contents

Open only the file you need. To find a command by name, search the folder `references/commands/`.

- [`haszno login` / `logout` / `whoami` — CLI authentication _(READ / WRITE)_](commands/haszno-login-logout-whoami-cli.md) (3 KB)
- [`haszno shop` — Marketplace (free, no plans)](commands/haszno-shop-marketplace.md) (13 KB)
- [`haszno shop profile` — Seller profile (one-time setup)](commands/haszno-shop-profile-seller-profile.md) (1 KB)
- [`haszno jobs` — Álláshirdetések cégként _(READ / WRITE)_](commands/haszno-jobs-allashirdetesek-cegkent.md) (3 KB)
- [`haszno tokens` — API token management](commands/haszno-tokens-api-token-management.md) (1 KB)
- [`haszno account` — Account & settings](commands/haszno-account-account-settings.md) (1 KB)
- [`haszno products` — Own shop products](commands/haszno-products-own-shop-products.md) (2 KB)
- [Network suppliers (no typed command)](commands/network-suppliers.md) (1 KB)
- [`haszno proposals` — Price proposals](commands/haszno-proposals-price-proposals.md) (2 KB)
- [`haszno rules` — Automation rules](commands/haszno-rules-automation-rules.md) (2 KB)
- [`haszno orders` — Orders](commands/haszno-orders-orders.md) (1 KB)
- [`haszno ideas` — Product ideas](commands/haszno-ideas-product-ideas.md) (1 KB)
- [`haszno feeds` — Import/export feeds](commands/haszno-feeds-import-export-feeds.md) (1 KB)
- [Catalogue search (`haszno catalogue`)](commands/catalogue-search.md) (1 KB)
- [Import list (`haszno import`)](commands/import-list.md) (1 KB)
- [Store connections (`haszno connections`)](commands/store-connections.md) (1 KB)
- [P2P peer invites (`haszno peers`)](commands/p2p-peer-invites.md) (1 KB)
- [Blog / market insights (`haszno blog`)](commands/blog-market-insights.md) (1 KB)
- [`haszno data` — SEO and market data _(READ, uses Data API credits, CLI 0.19.0+)_](commands/haszno-data-seo-and-market.md) (1 KB)
- [`haszno google` — Google ranking of the shop _(read-only, no credits, CLI 0.24.0+)_](commands/haszno-google-google-ranking.md) (1 KB)
- [Setup and monitoring _(CLI 0.19.0+)_](commands/setup-and-monitoring.md) (1 KB)
- [Napi piaci menedzser (`haszno report`, `haszno research`, `haszno actions`)](commands/napi-piaci-menedzser.md) (3 KB)
- [haszno booking — Időpontfoglaló (appointment booking)](commands/haszno-booking-idopontfoglalo.md) (6 KB)
- [`haszno docs` — Documentation _(read-only, no API key)_](commands/haszno-docs-documentation.md) (1 KB)
- [`haszno api` — Generic API client _(any auth)_](commands/haszno-api-generic-api-client.md) (2 KB)
- [`haszno ads` — Google Ads a helyi gépről _(READ / WRITE — CLI ≥ 0.13.0)_](commands/haszno-ads-google-ads-a.md) (4 KB)
- [`haszno repo` — linked GitHub repositories](commands/haszno-repo-linked-github-repositories.md) (1 KB)
- [`haszno webshop` — edit the hosted webshop](commands/haszno-webshop-edit-the-hosted.md) (2 KB)
- [`haszno modules` — workspace modules](commands/haszno-modules-workspace-modules.md) (1 KB)
- [`haszno oneletrajz` — job-seeker profile (alias: `haszno jobseeker`)](commands/haszno-oneletrajz-job-seeker-profile.md) (1 KB)

## Credential scope legend

These labels are about the **local server and the CLI**. The hosted server works with a shop token throughout. Each section is
marked with the minimum credential required:

| Label | Meaning |
|---|---|
| _(shop token)_ | Works with a per-shop Bearer token (`haszno_` prefix, `HASZNO_API_TOKEN`) |
| _(legacy key)_ | Requires a legacy API key (`x-api-key`) or HTTP Basic — **shop tokens return 403** |
| _(any auth)_ | Works with both shop tokens and legacy keys |

If the label is absent, assume _(legacy key)_ — unknown tools default to requiring full access.

**Quick reach table (per-shop Bearer token):**

| What you can do | Tool(s) |
|---|---|
| Connectivity / authentication / identity | `haszno_ping`, `haszno_account_doctor`, `haszno_account_whoami` |
| List own products + margins | `haszno_products_list` (other `haszno_products_*` = legacy key) |
| Read last 20 orders | `haszno_orders_list` (other `haszno_orders_*` = legacy key) |
| List pending proposals | `haszno_proposals_list` |
| **Submit** a price proposal | `haszno_proposals_propose` _(write-scope required)_ |
| All `haszno_shop_*` marketplace tools | _(any auth)_ |

> **Important**: `haszno_proposals_approve`, `haszno_proposals_reject`, and
> `haszno_proposals_rollback` are **legacy key only**. Per-shop Bearer tokens
> will get `403 "Az ügynök-token nem hagyhat jóvá árjavaslatokat."` A human must
> approve proposals through the web UI at haszno.com/app/jovahagyas.

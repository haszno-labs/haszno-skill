> A rövid [SKILL.md](../SKILL.md) biztonsági és eszközválasztási szabályai érvényesek ezekre a receptekre is.

# Haszno workflows and domain rules

Detailed workflows for using `@haszno/mcp` and the `haszno` CLI.

Detailed references live in `references/`:
- [`references/authentication.md`](authentication.md) — all credential modes with reach table
- [`references/endpoints.md`](endpoints.md) — API endpoints accessible to per-shop Bearer tokens
- [`references/error-codes.md`](error-codes.md) — error codes, recovery steps, 401/403 diagnosis
- [`references/tools.md`](tools.md) — full MCP tool catalogue (with per-tool credential scope)
- [`references/commands.md`](commands.md) — full CLI command catalogue
- [`references/recipes.md`](recipes.md) — step-by-step workflow recipes (Recipe 23 *(béta)*: Webshop-admin API nélkül: Haszno + ego-browser)
- [`references/agent-api-discovery.md`](agent-api-discovery.md) — API discovery workflow, risk levels, generic tools, CLI, pricing business rules, compact tool table

---

## Quick-start

### Authentication — which credential do I have?

**Use this table first.** The credential type determines what operations are available.

| Credential | Format | Env var | What it unlocks |
|---|---|---|---|
| **Per-shop Bearer token** | `haszno_<43 chars>` | `HASZNO_API_TOKEN` (preferred) or `HASZNO_API_KEY` | Agent routes (products, orders, proposals), marketplace (`haszno_shop_*`), identity |
| **Legacy API key** | any other string | `HASZNO_API_KEY` | Everything: account, settings, rules, catalog, feeds, peers, blog, plus all of the above |
| **HTTP Basic** | `user:pass` | `HASZNO_BASIC` | Demo dataset on haszno.com; full access on self-hosted |
| **Session cookie** | — | — | Human-only: approve/reject proposals, billing, team, GDPR |

```bash
# Per-shop Bearer token (recommended for agents): approve it in the browser, nothing to copy.
haszno login
# CI only: the job's secret store sets HASZNO_API_TOKEN (takes precedence over HASZNO_API_KEY).

# Legacy API key (self-hosted or full access), read from a hidden prompt:
haszno configure --api-key -

# Demo HTTP Basic:
export HASZNO_BASIC="demo:password"

# Silent fallback (accepted without warning):
# ARFUTAR_API_KEY, ~/.config/arfutar/config.json
```

Never print, log, or echo credentials.

**Credential reach table:**

| Operation | Per-shop token | Legacy key |
|---|---|---|
| Check identity (`GET /api/v1/auth/me`) | ✅ | ✅ |
| List products + margins (`haszno_catalog_list_products`) | ✅ | ✅ |
| List orders — all statuses (`haszno_list_orders`) | ✅ | ✅ |
| Approve / reject / cancel order (`haszno_approve_order` etc.) | ✅ (confirm-risk) | ✅ |
| Returns and warranty claims | ✅ | ✅ |
| Coupons | ✅ | ✅ |
| Shop settings + shipping rules | ✅ | ✅ |
| Search supplier catalogue (`haszno_catalog_search_catalogue`) | ✅ | ✅ |
| Stage + push products to shop | ✅ | ✅ |
| Automation rules (`haszno_catalog_list_rules`, `haszno_catalog_run_rule`) | List; run only if discovery explicitly allows it for this token and the owner confirms | Check discovery before running |
| List pricing proposals (`haszno_catalog_list_proposals`); owner decisions in the UI | ✅ (list only) | ✅ (list only in this workflow) |
| Dynamic pricing strategy (`haszno_catalog_set_shop_pricing`, `haszno_catalog_reprice_shop`) | ✅ (confirm-risk) | ✅ |
| Discover any endpoint (`haszno_api_list` / `haszno_api_describe` / `haszno_api_call`) | ✅ | ✅ |
| List / submit proposals | ✅ (submit = write-scope) | ✅ |
| **Approve / reject / roll back price proposals** | Owner in the web UI | Owner in the web UI |
| All `haszno_shop_*` marketplace tools | ✅ | ✅ |
| Read settings, rules, catalogue, import list, connections (CLI 0.21.0+ or the hosted tools) | ✅ | ✅ |
| Account stats, rule and settings changes with the CLI or the stdio server | ❌ | ✅ |
| Feeds; import list changes with the CLI or the stdio server | ❌ | ✅ |
| Billing, team, GDPR | ❌ | ❌ (session cookie only) |

### Via MCP (Claude Desktop / Claude Code)

If the Haszno plugin is installed (its tools are listed as `plugin:haszno:haszno` in `/mcp`), nothing has to be added: sign in
through `/mcp`. A second server would only list every tool twice.

Otherwise add it with one command:
```bash
claude mcp add haszno --scope user -- node ~/.haszno/haszno-mcp/dist/index.js
```

Or the `npx` variant in a project's `.mcp.json`. Sign in once with `haszno login`: the server uses that saved key, so none
has to be in the file:

```json
{
  "mcpServers": {
    "haszno": {
      "command": "npx",
      "args": ["-y", "@haszno/mcp@0.14.0"],
      "env": {
        "HASZNO_API_URL": "https://haszno.com"
      }
    }
  }
}
```

Then use the `haszno_*` tools described in `references/tools/` (contents: `references/tools.md`).

### Via CLI (Codex / Cursor / shell)

```bash
npm install -g @haszno/cli@0.21.0    # one-time global install
# OR run without install (after npm link in ~/.haszno/haszno-cli):
haszno account stats --json
haszno products list --all --json
```

The installer at `install.sh` in this repo handles both — run it once, get both.

---

## MCP vs CLI — when to use which

The skill **prefers MCP tools** when they are available (i.e. in an interactive
Claude Desktop / Claude Code conversation where the `haszno_*` tools are connected).
Fall back to the `haszno` CLI when MCP is unavailable (Codex, Cursor, shell, cron).

| Situation | Prefer |
|---|---|
| Interactive Claude Desktop / Claude Code conversation — MCP connected | **MCP** (`haszno_*` tools) |
| Shell script, cron job, Codex agent, Cursor terminal | **CLI** (`haszno <domain> <cmd>`) |
| Programmatic TypeScript / Node integration | **HTTP client** directly (vendored in CLI/MCP) |
| Decide on a batch of price proposals | Owner in the web UI; no agent tool |

The MCP server exposes the same operations as the CLI; they share the same vendored
HTTP client under the hood. Use whichever is natural for your surface.

CLI and MCP also share the same API key and config directory (`~/.config/haszno`),
so `haszno login` (or setting `HASZNO_API_KEY`) once configures both.

---

## API discovery — when no typed tool exists

The Haszno server publishes its entire live route table at `GET https://haszno.com/api/openapi.json`.
Three generic MCP tools let an agent discover and call any endpoint without a new MCP release.

**Always prefer a typed tool first.** The generic tools are for endpoints not yet covered by a named
tool (e.g. `haszno_shop_*`, `haszno_booking_*`, `haszno_list_orders`, `haszno_catalog_*`).

### Discovery workflow

```
1. haszno_api_list(query="…")           → find the route (method, path, risk)
2. haszno_api_describe(method, path)    → inspect params + schemas
3. haszno_api_call(method, path, body,  → execute
                   confirm=true)          (confirm:true required for risk=confirm)
```

CLI equivalent: `haszno api ls [query]` → `haszno api describe <M> <path>` → `haszno api <M> <path> [--yes]`

### Risk levels

| Level | Meaning | Rule |
|---|---|---|
| `read` | Safe GET; no side-effects | Call freely |
| `write` | Modifies data; reversible | Show diff, get user confirmation, then call |
| `confirm` | High-impact: money, publish, e-mail, irreversible delete | **Ask human first**; only pass `confirm: true` after they say yes |
| `blocked` | Admin / cron / auth-bootstrap route | Refuse immediately; never try to work around it |

Without `confirm: true`, `haszno_api_call` returns a dry-run description and stops.
`blocked` paths are refused before any network call — the registry excludes them.

### Pricing business rules (apply to ALL pricing tools, typed or generic)

- **Absolute price floor**: the API never prices below `effectiveWholesaleNet + minimum profit`.
  A price below the floor returns `422`. Never retry with a lower price.
- **Per-shop isolation**: each shop's pricing is computed from that shop's own cost + its own
  rules + public market prices only. Never use or expose another reseller's prices or rules.
  Copy must say "minden bolt a saját árszabálya szerint áraz" — never "összehangolt" or "közös ár".
- **Confirm gate**: `haszno_catalog_reprice_shop` and `haszno_catalog_push_to_shop` are
  `confirm`-risk — always ask the human before executing. Price-proposal approval is refused for
  API keys (403, by design): the owner approves proposals in the UI.
- **Order approval** (`haszno_approve_order`) triggers stock reservation and supplier forwarding:
  `confirm`-risk, human-in-the-loop by design.

Full workflow details and compact tool table: [`references/agent-api-discovery.md`](agent-api-discovery.md)

---

## Hard rules — read before ANY call

1. **Proposals are ALWAYS pending — a human approves, never the agent.**
   `POST /api/v1/agent/proposals` (or `haszno_proposals_propose`) always returns
   `status: "pending"`. No credential lets an agent approve a proposal.
   `haszno_proposals_approve`, `haszno_proposals_reject`, and `haszno_proposals_rollback`
   return `403 "Az ügynök-token nem hagyhat jóvá árjavaslatokat."` for per-shop Bearer
   tokens — permanently, by design. Direct the user to haszno.com/app/jovahagyas.

2. **Price floor is absolute.** A proposal's `proposedPriceGross` must be ≥
   `recommended.floorGross` from `GET /api/v1/agent/products`. Submitting below the
   floor → 422. Never round down to get under the floor.

3. **Only your shop's data.** Every agent route is scoped to the token's `shopId`.
   Attempting to read or modify another shop's data is not possible — 404 is returned
   for products/orders belonging to other shops (indistinguishable from "not found").

4. **Never claim access the token does not have.** Proposal decisions are for the
   owner in the UI. Before running a rule, verify explicit support for the current
   credential in discovery. For billing or any denied operation, direct the owner
   to the UI; do not retry using another credential.

5. **Read-only by default.** Call read tools freely, without asking. For writes:
   show the user what will change, get explicit confirmation, then act.

6. **Every write requires explicit confirmation.** Writes: post/edit/delete ad,
   reserve, complete reservation, counter-offer, review, propose a price change,
   mark sold, send message/inquiry, **accept the ÁSZF/adatkezelés on signup
   (`haszno signup --accept-terms`)**, **publish, edit, close or reopen a job ad
   (`haszno jobs post|edit --yes`, `haszno jobs close|reopen`)**.
   Use `confirm: true` only after user says yes.

7. **Check the automation kill switch before bulk pricing writes.**
   Before running rules or repricing: `haszno_get_shop_settings` → `automationPaused` (hosted), or
   `haszno_automation_get` (stdio, legacy key), or `haszno rules automation --json` (CLI 0.21.0+, any key) → `paused`.
   It must be `false`. If true, missing or unreadable, report and stop.

8. **Never pass negative prices.** All prices are positive whole forints (gross, integer).
   `proposedPriceGross` must be ≥ 1 (enforced by API; `floorGross` is typically higher).

9. **Partner catalogue is aggregated.** `haszno_catalog_supplier_view` returns
   aggregated stats only — do not infer or expose individual shop margins.

10. **Nonce must be unique per proposal.** Reusing a nonce returns 409. If the agent
    retries after a network error, check `haszno_proposals_list` first before submitting
    again — the original may have been created.

11. **Agent actions are propose-only.** An agent (Bearer `haszno_…` token) may
    call `POST /api/agent/actions` to propose an action, and `POST …/:id/reject`.
    It may NOT call `/approve`, `/undo`, or `PUT /api/agent/autopilot` — these
    return 403. The owner approves in the UI at `/app/napi-jelentes`.

12. **Antitrust rule.** Every report item and action proposal must be computed
    from THIS shop's own data plus publicly available market prices only. Never
    use or expose another reseller's prices, costs, or rules — even indirectly.

13. **Rollback is an owner decision.** Show the owner the batch ID and impact and
    direct them to the web UI; do not call price-proposal rollback tools.

14. **Demo environment is read-mostly.** Read-only GETs against the demo URL are
    fine for smoke tests. Never POST writes to the demo unless the user explicitly
    asks and confirms this is intentional.

---

## Safe workflows

### 1 — Check products and margins (per-shop Bearer token)

Goal: list products and find ones with low margins.

```
HTTP:  GET https://haszno.com/api/v1/agent/products
       Authorization: Bearer haszno_...
       → array of { id, sku, name, listed, priceGross, stock, supplierName,
                     current: {marginNet, marginPct}, recommended: {priceGross, floorGross} }

CLI:   haszno products list --all --json
       | jq '[.[] | select(.current.marginPct < 10) | {id,name,sku,margin:.current.marginPct,recommended:.recommended.priceGross}]'
```

Fields: `recommended.floorGross` is the absolute price floor (never submit below this).
Report to user: `name | SKU | current margin% | recommended price | floor`. Never auto-fix.

### 2 — Submit a price proposal (per-shop Bearer token, write-scope required)

Goal: propose a new price for a product. The proposal is always PENDING — a human approves.

```
1. Read products:  GET /api/v1/agent/products  → note id, recommended.floorGross
2. Choose a price: must be ≥ recommended.floorGross; integer gross HUF
3. Compose reason: 1–500 chars, e.g. "Piaci minimumhoz igazítás: versenytárs 4 490 Ft"
4. Generate nonce: UUID or timestamp-based, e.g. "2026-11-14T15:30:00Z-prod42"

5. MCP:  haszno_proposals_propose(
           productId=42, proposedPriceGross=4490, reason="...", nonce="..."
         )
   HTTP: POST /api/v1/agent/proposals
         Content-Type: application/json
         Authorization: Bearer haszno_...
         { productId: 42, proposedPriceGross: 4490, reason: "...", nonce: "..." }

6. Response: { id, status: "pending", createdAt }
   → Tell the user: "Javaslat beküldve (#42). Jóváhagyáshoz: haszno.com/app/jovahagyas"
```

**Never call `haszno_proposals_approve` as an agent. The owner decides in the web UI.**

### 3 — Review recent orders (per-shop Bearer token)

Goal: see the last 20 orders and check for errors.

```
HTTP:  GET https://haszno.com/api/v1/agent/orders
       Authorization: Bearer haszno_...
       → { id, externalId, customerName, status, totalGross, createdAt, items[] }
       Status values: received | forwarded | shipped | error
       Limit: always last 20, no pagination

CLI:   haszno orders list --json | jq '[.[] | select(.status=="error")]'
```

### 4 — Review pending price proposals for the owner

List pending proposals with a supported read tool and show the count, average
change and largest increases/decreases. Only the owner approves or rejects
proposals in the [web UI](https://haszno.com/app/jovahagyas). Do not invoke
approval or rejection tools with any credential.

### 5 — Pick products to add in a category (legacy key required)

Goal: browse the partner catalogue and find products worth listing.

```
1. List suppliers:        haszno_catalog_list_suppliers
2. Get catalogue:         haszno_catalog_supplier_products(supplier_id=<id>, limit=100), every page up to `pages`
   Filter by: stock > 0, potentialMargin.marginPct >= minMarginPct, category match
3. Cross-check:           haszno_products_list(all=true) — skip already-listed SKUs
4. Present shortlist to user
5. If user approves listing:
   haszno_products_set_listing(id=<id>, listed=true, confirm=true)
```

Do not list products automatically. Always confirm the shortlist first.

### 6 — Push import-list items to a connected store (legacy key required)

Goal: push staged import-list items to a connected webshop (WooCommerce, Shopify, etc.).

```
1. Check the connection:  haszno_connections_list  →  use id where status = "kapcsolva"
2. List staged items:     haszno_import_list_list(status="varakozik")
3. Confirm with user: which item IDs to push, which connection to use
4. Push to connected store (returns {pushed, failed, errors}):
   haszno_import_list_push(ids=[...], targetConnectionId=<id>, confirm=true)
   OR push to local product list only (returns {pushed}):
   haszno_import_list_push(ids=[...], confirm=true)   # no targetConnectionId
5. Report pushed count; if failed > 0, show errors to the user
```

**Two API paths — both require confirm=true:**
- With `targetConnectionId` → `POST /api/connect/stores/:id/push` → returns `{ pushed, failed, errors }`
- Without `targetConnectionId` → `POST /api/import-list/push` → returns `{ pushed }` only
Never dereference `failed`/`errors` unless `targetConnectionId` was given.

### 7 — Daily dropshipping check (per-shop Bearer token variant)

Goal: surface the most important issues in one pass, using only a per-shop token.

```
1. GET /api/v1/agent/products         → count total, filter losing (marginPct < 10)
2. GET /api/v1/agent/proposals?status=pending  → count pending proposals
3. GET /api/v1/agent/orders           → find any with status="error"
```

Report: "N termék, X veszteséges. Y függőben lévő javaslat. Z stuck rendelés."
Ask which item to drill into. Direct the user to the web UI for approval.

### 8 — Daily dropshipping check (legacy key variant)

```
1. haszno_account_get_stats      → products, losing, overMarket, toFix, orders
2. haszno_automation_get         → confirm not paused
3. haszno_proposals_list(status="pending")  → count + preview
4. haszno_orders_list            → last N orders, any in 'error' status?
5. haszno_account_get_impact     → profit impact last 30 days
```

Report a brief summary: overall health, pending proposals count, any stuck orders,
profit impact. Ask the user which item to drill into.

### 6 — Napi piaci kutatás (daily market research)

Goal: post agent-side market findings and action proposals to the daily report.

```
1. haszno_research_brief
   → day, shopFocus[], questions[], postTo

2. For each question in questions[]:
   - Web search (public sources only — no other resellers' private data)
   - Verify every fact against its source URL before including it

3. haszno_post_findings(day, headline, summary, items[3–10])
   → DailyReport (confirms items persisted with origin="agent")

4. haszno_propose_action(type, payload, reason, reportItemId) × ≤5
   → AgentAction { status: "javasolt" }
      (may be "vegrehajtva" if autopilot auto-ran it — check the response)

5. Tell the owner: N findings posted, M actions await approval at /app/napi-jelentes
```

**Agent rules for this workflow:**
- Never fabricate source URLs or prices. If you cannot verify, omit the number.
- Never say an action was "executed" unless the server returned `status: "vegrehajtva"`.
- Never use another shop's prices, margins, or rules as an input or source.
- POST `/api/agent/actions` only — `/approve`, `/undo`, and autopilot PUT are
  blocked for API tokens (403). Approval is for humans.
- An `'ar'` action is refused (400) if the product has no known cost — do not retry.

Full step-by-step: **[Recipe 22](recipes/22-napi-piaci-kutatas.md)**

---

## Haszno Shop (free marketplace)

The Haszno Shop is a free P2C/P2P classified-ads marketplace built into Haszno.
There are no plans or paid tiers for using the Shop.

### CLI vs MCP

| Surface | Prefer |
|---|---|
| Interactive Claude Desktop / Claude Code (MCP connected) | **MCP** (`haszno_shop_*` tools) |
| Shell script, cron, Codex, Cursor | **CLI** (`haszno shop <cmd>`) |

### One-time login

```bash
haszno login          # the owner approves in the browser; saves token to ~/.config/haszno
```

After that both CLI and MCP share the same token automatically — no further setup.

### Golden rules

**(a) The Shop is completely free.** Never mention prices, plans, or subscription tiers
when talking about using the Shop.

**(b) Posting an ad, sending an inquiry, and reserving are real, visible actions.**
Always compose the full draft and show it to the user; get an explicit "yes" before
calling any write endpoint. Use `--dry-run` (CLI) or omit `confirm: true` (MCP) to
preview first.

**(c) Reserving is not paying.** A reservation is a buyer signalling intent; payment
and handover happen directly between buyer and seller outside Haszno. Never state or
imply that money changed hands via the platform.

**(d) Never invent attributes, prices, or photos.** Ask the user for missing required
attributes. Use `haszno shop price-hint` / `haszno_shop_price_hint` for a price
suggestion, and label it as a suggestion. Use `--from-photos` / `haszno_shop_suggest_from_photos`
for AI-generated draft text, and label that as a suggestion too.

**(e) Never put the user's phone number or e-mail into the ad text or into any
free-text field** (reservation messages, inquiry replies, review comments) on their
behalf without asking explicitly. Use the dedicated `--contact-phone` / `contactPhone`
field, which is revealed to the other party only after a reservation is accepted.

**(f) Always show and confirm a counter-offer amount before sending.** A counter-offer
(`haszno_shop_counter_offer` / `haszno shop reservation counter`) is immediately visible
to the buyer and cannot be unsent. Show the exact amount ("Ellenajánlatot küldök:
195 000 Ft. Megerősíted?") and wait for an explicit "yes".

**(g) Always show and confirm a review before submitting.** A review is permanent and
publicly associated with the reviewer's account. Show the star rating and comment text,
ask the user to confirm, then pass `confirm: true`.

**(h) Always dry-run bulk posting first.** Before `haszno shop post-bulk --yes` or any
batch ad creation loop, run with `--dry-run`, show the preview table to the user, and
get an explicit "yes". The command stops on the first error.

### Status state machine (reservations)

```
fuggoben → elfogadva (accept) → teljesitve (complete)
fuggoben → elutasitva (decline, or when ad sold/paused/deleted)
elfogadva → elutasitva (when ad sold/paused/deleted)
elfogadva → lejart (when the 48-hour hold expires without completion)
fuggoben/elfogadva → visszavonva (cancel by buyer)
```

Accepted reservations hold for **48 hours** from acceptance (server-set; not caller-configurable).
`effectiveStatus` returns `"lejart"` at read time if status is `"elfogadva"` and
`heldUntil` has passed — no DB write required for display.

Contact details (phone, e-mail) become visible to the other party only after acceptance.

---

## Domain → endpoint → package map

| Domain | Key read operations | Key write operations |
|---|---|---|
| `account` | `get_stats`, `get_impact`, `get_settings`, `list_suppliers` | `update_settings` |
| `products` | `list` (own shop) | `update`, `set_listing`, `apply_prices`, `ai_description` |
| `catalog` | `list_suppliers`, `get_products`, `supplier_view` | — (read-only) |
| `catalogue` | `haszno_catalogue_search` | `haszno_import_list_add` |
| `importList` | `haszno_import_list_list` | `haszno_import_list_push` (confirm required) |
| `connections` | `haszno_connections_list` | — |
| `peers` | `haszno_peers_invite_list` | `haszno_peers_invite_create` (confirm required), `haszno_peers_invite_accept` (confirm required) |
| `blog` | `haszno_blog_latest` | — (public read-only) |
| `manager` | `haszno_daily_report`, `haszno_research_brief`, `haszno_list_actions` | `haszno_post_findings` (agent findings), `haszno_propose_action` (propose only — no confirm flag; never self-approve), `haszno_withdraw_action` (withdraw own proposal) |
| `booking` | `haszno_booking_get_setup`, `haszno_booking_list_appointments` | `haszno_booking_apply_setup` _(confirm or dryRun)_, `haszno_booking_set_theme`, `haszno_booking_upsert_service`, `haszno_booking_delete_service` _(confirm)_, `haszno_booking_upsert_resource`, `haszno_booking_delete_resource` _(confirm)_, `haszno_booking_set_hours`, `haszno_booking_add_closure`, `haszno_booking_publish` _(confirm)_ |
| `shop` | `haszno_shop_list_categories`, `haszno_shop_search_ads`, `haszno_shop_get_ad`, `haszno_shop_price_hint`, `haszno_shop_list_my_ads`, `haszno_shop_list_inquiries`, `haszno_shop_list_favorites`, `haszno_shop_list_reservations`, `haszno_shop_suggest_from_photos`, `haszno_shop_list_messages`, `haszno_shop_list_saved_searches`, `haszno_shop_get_draft` | `haszno_shop_upload_image`, `haszno_shop_create_ad`, `haszno_shop_update_ad`, `haszno_shop_set_ad_status`, `haszno_shop_mark_sold`, `haszno_shop_renew_ad`, `haszno_shop_send_inquiry`, `haszno_shop_reply_inquiry`, `haszno_shop_set_favorite`, `haszno_shop_reserve_ad`, `haszno_shop_respond_reservation`, `haszno_shop_cancel_reservation`, `haszno_shop_complete_reservation`, `haszno_shop_counter_offer`, `haszno_shop_accept_counter`, `haszno_shop_send_message`, `haszno_shop_review` _(confirm)_, `haszno_shop_save_search`, `haszno_shop_delete_saved_search`, `haszno_shop_watch_price`, `haszno_shop_import_from_url`, `haszno_shop_save_draft`, `haszno_shop_clear_draft`, `haszno_shop_remove_background` |
| `proposals` | `list` _(any auth)_ | `propose` _(shop token write-scope)_; owner-only approval/rejection |
| `rules` | `list`, `list_templates`, `list_runs`, `automation_get` _(legacy key)_ | `create`, `update`, `delete`, `run`, `run_all`, `trigger`, `automation_set` _(legacy key)_ |
| `orders` _(legacy)_ | `list` | `ship`, `receive` |
| `orders` _(typed)_ | `haszno_list_orders`, `haszno_get_approval_threshold`, `haszno_list_returns`, `haszno_get_return`, `haszno_list_warranty_claims`, `haszno_get_warranty_claim`, `haszno_list_coupons`, `haszno_list_shop_connections`, `haszno_get_shipping_rules`, `haszno_get_shop_settings`, `haszno_get_notification_prefs` | `haszno_ship_order`, `haszno_set_approval_threshold`, `haszno_create_coupon`, `haszno_update_coupon`, `haszno_update_shop_settings`, `haszno_set_shipping_rules`, `haszno_update_notification_prefs`; `haszno_approve_order`, `haszno_reject_order`, `haszno_cancel_order`, `haszno_delete_coupon` _(confirm)_ |
| `catalog` _(typed)_ | `haszno_catalog_list_products`, `haszno_catalog_search_catalogue`, `haszno_catalog_list_import_list`, `haszno_catalog_list_rules`, `haszno_catalog_list_proposals`, `haszno_catalog_get_shop_pricing` | `haszno_catalog_update_product`, `haszno_catalog_toggle_listing`, `haszno_catalog_add_to_import_list`, `haszno_catalog_create_rule`, `haszno_catalog_update_rule`, `haszno_catalog_set_shop_pricing`; `haszno_catalog_push_to_shop`, `haszno_catalog_discard_import_list`, `haszno_catalog_delete_rule`, `haszno_catalog_run_rule`, `haszno_catalog_reprice_shop` _(confirm)_; proposal decisions are owner-only in the UI |
| `api discovery` | `haszno_api_list`, `haszno_api_describe` | `haszno_api_call` _(risk varies)_ |
| `ideas` | `list` | `fill_keywords` |
| `feeds` | — | `import_supplier`, `import_market` |

Full signatures: `references/tools.md` (MCP) and `references/commands.md` (CLI).
Compact tool table with risk levels: `references/agent-api-discovery.md`.

---

## Packages

| Package | Description |
|---|---|
| `@haszno/mcp` | MCP server (stdio) — exposes `haszno_*` tools to Claude Desktop / Claude Code |
| `@haszno/cli` | Node CLI — `haszno` command with `--json` flag |

## API reference

See the Haszno documentation at https://docs.haszno.com/en/

# Haszno workflows and domain rules

The [safety rules](safety.md) hold for everything here. More: [authentication](authentication.md), [recipes](recipes.md),
[MCP tools](tools.md), [CLI commands](commands.md), [API discovery](agent-api-discovery.md), [error codes](error-codes.md).

## Quick-start

Use the `haszno_*` MCP tools when they are connected, else the `haszno` CLI. Both sign in with `haszno login`; the hosted server
signs in through `/mcp`. Which key reaches what: [authentication](authentication.md#credential-reach-summary).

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
      "args": ["-y", "@haszno/mcp@0.15.0"],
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
npm install -g @haszno/cli@0.25.1    # one-time global install
# OR run without install (after npm link in ~/.haszno/haszno-cli):
haszno account stats --json
haszno products list --all --json
```

The installer at `install.sh` in this repo handles both: run it once, get both.

---

## Hard rules — read before ANY call

The general rules are in [safety](safety.md). For these workflows also:

1. **Proposals are always pending.** `haszno_proposals_propose` returns `status: "pending"`. Only the owner decides, at
   https://haszno.com/app/jovahagyas. Rolling back a batch is the owner's decision too.
2. **Check the automation switch before bulk price writes.** Read `haszno_get_shop_settings` → `automationPaused` (hosted), or
   `haszno_automation_get` (stdio, legacy key), or `haszno rules automation --json` → `paused`.
   It must be `false`. If true, missing or unreadable, report and stop.
3. **Prices are positive whole forints,** gross, and never below `recommended.floorGross`.
4. **Another shop's data is a 404,** the same as an id that does not exist.
5. **`haszno_catalog_supplier_view` is aggregated.** Do not infer a single shop's margin from it.
6. **Agent actions are proposals.** `haszno_propose_action` is allowed; approving, undoing and the autopilot are the owner's, at
   https://haszno.com/app/napi-jelentes.
7. **Accepting terms** (`haszno signup --accept-terms`) and **publishing a job ad** need their own yes.
8. **On demo data** only read, unless the user asked for a test write.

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
4. MCP:   haszno_proposals_propose(
           productId=42, proposedPriceGross=4490, reason="..."
         )
   HTTP: POST /api/v1/agent/proposals
         Content-Type: application/json
         Authorization: Bearer haszno_...
         { productId: 42, proposedPriceGross: 4490, reason: "...", nonce: "<unique, only for direct HTTP>" }

5. Response: { id, status: "pending", createdAt }
   → Tell the user: "Javaslat beküldve (#42). Jóváhagyáshoz: haszno.com/app/jovahagyas"
```

**Never call `haszno_proposals_approve` as an agent. The owner decides in the web UI.**

### 3 — Review recent orders (per-shop Bearer token)

Hosted: `haszno_list_orders` (a period with `from` and `to`) and `haszno_get_order`.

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

### 5 — Pick products to add in a category (local server, legacy key)

Hosted: [Recipe 4](recipes/04-pick-new-products-to-list.md).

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
3. Ask the user and wait for an explicit yes: which item IDs to push, which connection to use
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

### 7 — Daily check

The [daily routine](routines.md) and [Recipe 1](recipes/01-daily-dropshipping-health-check.md).

### 8 — Napi piaci kutatás (daily market research)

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

## API reference

See the Haszno documentation at https://docs.haszno.com/en/

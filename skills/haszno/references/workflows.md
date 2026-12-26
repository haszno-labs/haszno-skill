# Haszno workflows and domain rules

The [safety rules](safety.md) hold for everything here. More: [authentication](authentication.md), [recipes](recipes.md),
[MCP tools](tools.md), [CLI commands](commands.md), [API discovery](agent-api-discovery.md), [error codes](error-codes.md).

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

### Other tasks

| Task | Where |
|---|---|
| Orders, late or in `error` | [Recipe 6](recipes/06-catch-and-retry-stuck-orders.md), [Recipe 34](recipes/34-late-dispatches.md) |
| Pending price proposals, read for the owner | [Recipe 3](recipes/03-review-price-proposals-for-the.md) |
| Pick products from a supplier | [Recipe 4](recipes/04-pick-new-products-to-list.md) |
| Send import-list items to a store | [Import list](commands/import-list.md) |
| Daily check | [Daily routine](routines.md) |
| Daily market research | [Recipe 22](recipes/22-napi-piaci-kutatas.md) |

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

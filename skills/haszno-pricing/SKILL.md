---
name: haszno-pricing
description: >
  Prices and margins of the user's own Haszno shop: loss-making products, recommended prices,
  bulk price plan, price rules and automation, price proposals. Use for: "which products lose
  money", "reprice my Haszno shop", "Haszno margin", "pending price proposals", "Haszno
  pricing rule"; Hungarian: „melyik termékem veszteséges?”, „veszteséges termékek”, „árazd át a boltomat”, „mennyi az
  árrésem?”, „függő árjavaslatok”, „Haszno árszabály, automatika”. Not for general VAT or
  price maths, and not for market research without the own shop.
---

# Haszno pricing

## First calls (read only)

| Need | MCP (hosted / local) | CLI |
|---|---|---|
| Products, margin, recommended price | `haszno_catalog_list_products` / `haszno_products_list` | `haszno products list --all --json` |
| Open proposals | `haszno_catalog_list_proposals` / `haszno_proposals_list` | `haszno proposals list --status pending --json` |
| Rules | `haszno_catalog_list_rules` / `haszno_rules_list` | `haszno rules list --json` |
| Automation paused? | `haszno_get_shop_settings` / `haszno_automation_get` | `haszno rules automation --json` |
| One product | `haszno_catalog_get_market_offers`, `haszno_catalog_get_price_history` (hosted) | `haszno products show <id>` |
| „Mi lenne, ha 5%-kal olcsóbb lenne?” | `haszno_catalog_price_trial` (hosted); it saves nothing | |
| Price strategy of a connected store | `haszno_catalog_get_shop_pricing` with `connectionId` (hosted) | |

The hosted list holds at most 100 products in one answer: `view: "losing"` gives the loss-making ones (not those without a purchase cost), `next` the following page. Say what you did not see. Some local tools and commands need a legacy key.

## Steps

1. Read the products. Show the loss-making or low-margin ones with current price, recommended price and margin. Money is whole forints, gross includes VAT. `null` cost means unknown: say so, do not compute a margin.
2. Pick the action with the user:
   - **One price:** hosted `haszno_catalog_update_product` with `id` and `priceGross`. It writes at once.
   - **One proposal:** `haszno_proposals_propose` (local) or `haszno proposals propose --product-id <id> --price <gross> --reason "<why>"`. It stays pending. Needs a `write` key.
   - **Bulk price plan:** see below.
   - **Rule:** show trigger, conditions and action, and get the yes first. Hosted `haszno_catalog_create_rule` saves at once; it previews only a rule that lists or unlists by itself. CLI: `haszno rules templates`, then `haszno rules create --template <key> --name <name>`, which only previews without `--yes`.
3. Show the result and say what is still pending.

### Bulk price plan

Show the preview and ask the user first. Apply only after a yes.

Hosted MCP: `haszno_catalog_preview_recommended_prices`, after a yes `haszno_catalog_apply_recommended_prices` with the `operationId`, after a timeout `haszno_catalog_get_recommended_price_status`. To put a batch back: `haszno_catalog_preview_price_undo`, show it, ask again, then apply its new `operationId`. CLI:

```bash
haszno products price-plan --ids 12,34        # or --supplier 3,7; not both. Changes nothing
haszno products price-apply <operationId> --yes   # only after a yes to that preview
haszno products price-status <operationId>    # the result, also after a timeout
```

Before any bulk price write check the automation switch. `automationPaused` (or `paused`) must be exactly `false`. If it is paused, missing or unreadable, stop. Do not resume it and do not switch keys. Send the owner to the web app.

## Needs a yes

The request itself is not the yes, also when it sounds like an order: show what would happen, end your turn with the question, and write only after the answer.

[Safety rules](../haszno/references/safety.md) apply. Ask the user first for:

- Every proposal, price change, listing change, rule create, update or run, and pricing strategy change. Show old and new values first. A yes covers only what you showed.
- `haszno_catalog_toggle_listing` with `listed: true` also sets the recommended price.
- You can neither approve nor reject a price proposal, also after a yes in chat. The owner decides at https://haszno.com/app/jovahagyas.
- Never price below `recommended.floorGross`. After a refused price do not try a lower one.

## Common mistakes

- Running `price-plan` again before `price-status` answered.
- Calling `apply-prices` with a shop token. It needs a legacy key; use `price-plan`.
- Reporting `haszno products impact` as real profit. It is an estimate.
- Promising a sales or ranking effect.

## Model answer

„Melyik termékem veszteséges?” (made-up shop and figures: copy the form, not the content)

> 84 termékből 2 veszteséges:
>
> | Termék | Ár most | Árrés | Javasolt ár |
> |---|---|---|---|
> | Minta bögre | 2 490 Ft | −8% | 2 990 Ft |
> | Minta tál | 5 900 Ft | −3% | 6 690 Ft |
>
> 3 terméknek nincs beszerzési ára, azokról nem tudom megmondani. Semmit nem módosítottam. Megmutassam a két új ár előnézetét?

## More

- [Review proposals](../haszno/references/recipes/03-review-price-proposals-for-the.md)
- [Margin guard rule](../haszno/references/recipes/05-create-a-margin-guard-automation.md)
- [Product commands](../haszno/references/commands/haszno-products-own-shop-products.md), [proposal commands](../haszno/references/commands/haszno-proposals-price-proposals.md), [rule commands](../haszno/references/commands/haszno-rules-automation-rules.md)
- [Rule tools](../haszno/references/tools/rules.md), [catalog tools](../haszno/references/tools/typed-catalog-tools-products-import.md)
- Market prices: the `haszno-market-data` skill.

---
description: Show which products run out soon and what to reorder from whom, and prepare purchase-order drafts after a yes.
argument-hint: "[product, SKU or supplier, or empty for the whole shop]"
---

# /haszno:restock

Query: `$ARGUMENTS` (empty means the whole shop). Reply in the user's language.
This command orders nothing. At most it makes drafts, after a yes.

## Preflight

Haszno must answer and be signed in. If not, point to `/haszno:setup` and stop.

## Plan

Read what runs out, group it by supplier, show quantities and cost, make drafts if the user wants them.

## Steps

Full recipe: `${CLAUDE_PLUGIN_ROOT}/skills/haszno/references/recipes/33-low-stock.md`.

1. **Read.** `haszno_list_restock`, or `haszno restock --json`. Then the same with `list: "soon"`. Apply the query to name, SKU or
   supplier.
2. **What is already on its way?** `haszno_list_supplier_orders`, or `haszno restock orders`. Count `inDraft` and `incoming` in.
3. **Show one table per supplier:**

   | Termék | SKU | Készlet | Hány napra elég | Úton | Javasolt darab | Nettó költség |
   |---|---|---|---|---|---|---|

   Total per supplier. Unknown cost or stock is „nincs adat”.
4. **Ask** which rows and quantities go into a draft. Ordering costs money, so the user decides every quantity.
5. **Draft.** `haszno_create_purchase_draft` without `confirm`, show it with `alreadyOnDraft` and `alreadyOrdered`, ask the user
   first, then once with `confirm: true`. Or `haszno restock draft p12=40`, then the same with `--yes`.

## Verification

- Say what the list does not cover (`notChecked`, `leftOut`).
- After a draft read `haszno_list_supplier_orders` with `status: "draft"`. Never repeat a confirmed call: it makes a second draft.

## Summary

Per supplier: products, units, net total, and whether a draft exists. Say plainly that nothing was sent to the supplier.

## Next steps

- The owner orders from the supplier and marks the draft as ordered: https://haszno.com/app/utanrendeles.
- `/haszno:prices` for a product whose purchase price went up.

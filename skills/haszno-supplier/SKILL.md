---
name: haszno-supplier
description: >
  For wholesalers and makers who sell through other shops on Haszno: apply as a supplier, put products up,
  see the demand for them and the own delivery score, invite resellers, answer them, prepare parcels from order
  letters. Use for: "I want to supply Haszno shops", "how many shops took my products"; Hungarian:
  „beszállító vagyok”, „nagykereskedő vagyok, hogyan csatlakozom?”, „hány bolt vette fel a termékeimet?”,
  „miből van hiány nálam?”, „hívj meg viszonteladókat”, „mit kell ma feladnom a viszonteladóknak?”. Not for a
  shop that looks for a supplier or reorders stock (haszno), and not for the shop's own buyers (haszno-orders).
---

# Haszno for suppliers

The user asks from the other side: who sells my products, what do I have to send. If it is not clear which side they are on, ask.

## Start

- **Not a supplier yet:** they apply at https://haszno.com/partner-regisztracio with company data, categories, delivery days and the address of their product feed. EU companies only. A person at Haszno approves it; do not promise a date.
- **`supplier_approval_required`:** the approval is missing or belongs to another account. The owner signs in with the approved account or writes to Haszno. No way round it.

## First calls (read only)

| Need | Call |
|---|---|
| The own supplier id | `haszno_catalog_find_suppliers` with `q`: the company's name |
| Public profile: products, stock, score, delivery hours | `haszno_api_read` `GET /api/partners/{id}/profile` |
| Demand: how many shops took a product, units sold, how often it ran out, categories missing from the range | `haszno_api_read` `GET /api/network/supplier-insights/{id}` |
| Messages | `haszno_incoming_messages`; resellers are `source: "company_chat"` |

Read only the user's own id. A long product list comes back cut: say so and give https://haszno.com/app/beszallitoi-nezet.

- `importCount: null` means fewer than five shops, `salesUnits: null` not enough data. Neither is 0.
- No delivery score yet: there were too few orders.
- `GET /api/network/supplier-view/{id}` also has reseller prices. They are sample data today: do not quote them.

## Orders to send out

Haszno e-mails the resellers' orders to the supplier; no tool lists them. Say so, and do not show `haszno_list_orders` instead: that is the own shop's orders. From the letters the user pastes, make a packing list: order number, product, SKU, quantity, delivery method. Leave the addressees' data in the letters.

## Products

- **From the feed:** stock and prices come from the feed the supplier gave. A wrong stock is corrected there; no tool changes it.
- **One product with pictures:** `haszno supplier upload --target bazaar --input @product.json` (an ad in the marketplace) or `--target webshop` (a draft in the supplier's own Haszno webshop). Without `--yes` it only checks.
- After a network error look first whether it is there; never send it twice.

## Resellers

- **Invite:** `POST /api/peers/invites` with `supplierId` and `expiresAt` through `haszno_api_call`. The owner approves it; the answer has a code, which the owner passes on. Nothing is sent.
- **Answer:** in `haszno_incoming_messages` a reseller is `source: "company_chat"`: only that is read with `haszno_get_conversation_messages` and answered with `haszno_reply_to_conversation`. Any other `source`: the tool or page that `openWith` names. Name the recipient (`from`), show the text, send after a yes. Promise no stock or date the user did not state.
- **Prices:** every shop sets its own price. Never write a reseller, or suggest to the user, what a product must cost in a shop: fixing resale prices is unlawful (Tpvt. 11. §). A recommended price is only a recommendation.
- The supplier's own purchase cost is private. Do not put it into a message or a product text.

## Needs a yes

The request itself is not the yes, also when it sounds like an order: show what would happen, end your turn with the question, and write only after the answer.

[Safety rules](../haszno/references/safety.md) apply: show it and ask the user first before every upload, invitation and message.

## Model answer

„Hogy mennek a termékeim a boltoknál?” (made-up products and figures: copy the form, not the content)

> **Legtöbben a Minta bögrét vették fel:** 14 bolt, összesen 96 darab fogyott.
> **Hiány:** a Minta tál 30 nap alatt háromszor elfogyott nálad.
> **Nem látszik:** a Minta váza, mert 5-nél kevesebb bolt vette fel.
> **Ami hiányzik a kínálatodból:** konyhai tároló, ezt keresik a boltok.
>
> Megnézzem, melyik termékednél a legsürgősebb a készlet?

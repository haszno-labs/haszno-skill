---
name: haszno-packing
description: >
  The daily work with parcels and the shelf in a shop on Haszno: what has to be packed today, which order has no label yet,
  today's labels in one PDF, orders marked packed, the carrier's day closed (MPL posting list), and a stocktake that writes the
  counted stock into a WooCommerce store. Use for: "what do I pack today", "print today's labels", "mark these packed", "close the
  MPL day", "let's count the stock"; Hungarian: „mit kell ma csomagolni?”, „melyik rendelésnek nincs még címkéje?”, „nyomtasd ki a mai
  címkéket”, „becsomagoltam, jelöld késznek”, „zárd le az MPL-napot”, „leltározzunk”, „megszámoltam a polcot”. Not for late or stuck
  orders, returns and invoices (haszno-orders), and not for what to reorder (haszno).
---

# Haszno packing and stocktake

Only orders the shop sends from its own stock, of the last 30 days. What a supplier sends is not here: `haszno-orders` skill.

## First calls (read only)

| Need | MCP (hosted) | CLI (0.35.0+) |
|---|---|---|
| What to pack, piece by piece | `haszno_packing_list` | `haszno pack --json` |
| Labels to print, printed today, and orders without one | `haszno_labels_today` | `haszno pack labels --json` |
| What was counted so far | `haszno_stock_count_get` with `connectionId` | |

`orderId` is Haszno's own number (the first column of the CLI), not the order number the buyer sees. Show the order number, send the `orderId`.
`takenBy`: someone is packing that order now. A list can be shorter than its total: raise `limit` before you name every order.

## A packing day, in this order

1. **Missing label.** Orders under `withoutLabel` get theirs one by one: `haszno_create_order_shipping_label`. It uses the shop's own carrier account, which may charge: say so and ask for each.
2. **Print.** `haszno_labels_print` with the `orderIds`, at most 50 at once. `failed` says which are left out and why, `left` who comes next. The file opens only in a browser where a member of the shop is signed in: give the address, do not fetch it.
3. **Pack.** A person does it.
4. **Mark packed:** `haszno_packing_mark` with `packed: true`. Print before this: a packed order is no longer on the list of labels to print. It tells nobody and leaves the status of the order alone; `packed: false` takes it back.
5. **Close the carrier's day,** the very last: `haszno_carrier_close_day`. Only `mpl` has a closing today. It is final: a closed parcel can no longer be changed and its label not cancelled. Name the number of parcels and ask whether every one is ready.

From the command line: `haszno pack labels --print`, `haszno pack done <id...>`, `haszno pack close mpl` only preview; the same with `--yes` after the yes.

- `practice: true` is a practice label. No carrier takes that parcel: say so.
- Cancelling a label is for the signed-in person, at the order on https://haszno.com/app/rendelesek. A key is refused: do not look for another way.
- Ticking the pieces off one by one happens on the page: https://haszno.com/app/rendelesek/csomagolas.

## Stocktake (WooCommerce store only)

**Say this before anyone counts:** WooCommerce takes ordered pieces off the stock at once. Pieces that are ordered but still on the shelf must not be counted, or the stock becomes too high.

1. `haszno_stock_count_get`. `ready: false`: the products are not in Haszno yet, `haszno_store_sync_products` first.
2. „A kék bögréből 14 van”: `haszno_stock_count_find`, then `haszno_stock_count_add`. More than one match: ask which. `mode`: `set` the count, `add` more of the same from another shelf, `correct` a mistake. Counted more than a minute ago: say how long in `secondsAgo`. A new `requestId` for each sentence. No answer came? Read the count first; is it missing, send the same with the same `requestId`.
3. `haszno_stock_count_check`: show the differences and `problems`. `recount`: the stock moved since, or a number that came late differs from the store: have it counted again.
4. Before the yes say it too: the save first brings the store's paid orders into Haszno, so their usual letters to suppliers may go out. Then `haszno_stock_count_save` with the `version` of that check and `confirm: true`. `version_changed`: check and show it again.
   `status: "partial"`: go by `stopped.code`. `time`: the same call again at once. `store_unavailable`: later, not in a loop. `store_read_only`: only after the owner connected the store again with a key that may write.
5. `haszno_stock_count_undo` puts the old numbers back within 24 hours.

### From a scanner or a table (CLI 0.35.0+)

Ask first when it was counted: a file carries no time, its numbers are taken as counted now, and what sold since is not in them. Sold meanwhile or not known: count those products again.

`haszno stock count <storeId> leltar.csv`, lines `code;pieces`. It previews, names the columns it read, and gives the command that writes (`next`, with `--list-version`): use exactly that one after the yes. Codes are matched to the SKU only; an unknown one is listed, never guessed.

## Needs a yes

The request itself is not the yes, also when it sounds like an order: show what would happen, end your turn with the question, and write only after the answer.

[Safety rules](../haszno/references/safety.md) apply: ask the user first before a label, a print, a packed mark, a day's closing, a count written into the store and its undo. A yes to printing is not a yes to closing the day.

## Common mistakes

- Repeating a print or a save after a timeout. Read the list or the count first: it shows what happened.
- Repeating a closing after a timeout. No list shows it: call `haszno_carrier_close_day` without `confirm`, tell the owner `openParcels` and `lastClosing`, and close again only after a new yes.
- Writing 0 for a product nobody counted. Not counted is not zero.
- Reading a buyer's address or name into the chat. The order number is enough.

## Model answer

„Mit kell ma csomagolni?” (made-up orders: copy the form, not the content)

> **6 csomag, 11 darab vár.** A legrégebbi az MK-2210, tegnapelőtti.
> - 5 címke nyomtatható egyben.
> - Az **MK-2217**-nek még nincs címkéje. Az a saját futárfiókodból megy, pénzbe kerülhet.
>
> Megrendeljem az MK-2217 címkéjét? Utána mind a hatot egy PDF-ben kapod.

## More

[Tools](../haszno/references/tools/packing-and-stocktake.md), [`haszno pack`](../haszno/references/commands/haszno-pack-parcels.md), [`haszno stock count`](../haszno/references/commands/haszno-stock-count.md)

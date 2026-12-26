---
name: haszno-watchers
description: >
  The watchers (figyelők) of a shop on Haszno: seventeen daily checks for a stuck parcel, a product about to run out, an ad or product
  that loses money, a purchase price that went up, lost Google clicks, almost first page, missing category texts or picture descriptions, a coming season, frequent returns, dead stock. Read what
  they found, switch each on or off, set the payment fee and shipping cost they count with, look again now, put a finding aside,
  ask the owner to act on it. Use for: "what did the watchers find", "turn off the dead stock watcher"; Hungarian: „mit találtak a
  figyelők?”, „kapcsold ki az elfekvő figyelőt”, „melyik figyelő van bekapcsolva?”, „futtasd le most a figyelőket”, „ezt most
  nem, tedd félre”. Not for following a rival shop (haszno-market-data), price alerts on marketplace ads, or automation rules.
---

# Haszno watchers

A watcher looks through the shop's own data once a day. It only finds and suggests: nothing changes until a person decides.

## First calls (read only)

| Need | MCP (hosted) | CLI (0.30.0+) |
|---|---|---|
| What they found, which are on | `haszno_watchers_list` | `haszno watchers --json` |
| One watcher only (the six kinds from `kozel` to `kepleiras`: CLI 0.31.0+) | the same with `kind` | `haszno watchers list --kind elfekvo --json` |

In the answer: `watchers` (`on`, `open` findings, `mayAct`, `failed`), `findings` with their `id`, `total`, `costs`, `checkedAt`. `page`
is the address for the owner. A watcher that is off shows no findings, and a `failed` one could not look: neither means „minden rendben”.

## The seventeen kinds

| `kind` | Finds | What can follow |
|---|---|---|
| `csomag` | The courier reported nothing new for at least 3 working days | Tells only: write to the buyer or the courier |
| `utanrendeles` | Runs out before new stock could arrive | Request: a purchase-order draft per supplier. `value`: quantity |
| `hirdetes` | Ad money on a sold-out or loss-making product or campaign | Request, only where `stop` is `feed`: the product leaves the shop's Google feed. `campaign`: the owner pauses it on the page. Missing: only in the ad account |
| `haszon` | Loses money over 90 days with ads, returns, payment fee and shipping counted in | Request: the new price. `value`: its `neededGross`. Missing: no price helps |
| `dragulas` | The purchase price went up and the profit shrank | Request: the new price. `value`: its `neededGross` |
| `google` | A product of a connected store lost at least 30% of its Google clicks in 4 weeks | Tells only: better texts, main `haszno` skill |
| `kulcsszo` | A product of a connected store whose page does not say the words people search for it with | Tells only: the owner has the text written on the page, or better texts, main `haszno` skill |
| `kozel` | A product of a connected store at places 11–20 in Google, shown at least 100 times in 28 days | Tells only: the owner has new texts written on the page. Never promise a place |
| `kategoria` | A category of a WooCommerce or Medusa store that many search for, with no proper introduction, or without the searched word in its Google title or short description | Tells only: the owner has it written on the page, and can undo it |
| `hianyzo` | Often searched, fits the range, not in the shop, in stock at a partner | Tells only: the owner puts it on the import list on the page |
| `bolti_kereses` | Searched at least 3 times in 14 days in the shop's Haszno webshop, with no result | Tells only: the owner ties a product to the word on the page |
| `eredmeny` | Four weeks after a product text was rewritten in Haszno: more or fewer visitors from Google | Tells only: where it got worse, the owner can put the old text back on the page |
| `kepleiras` | A product of a WooCommerce or Shopify store whose pictures have no description (alt text) | Tells only: the owner has them written on the page, for at most 10 products at once |
| `szezon` | A holiday or season within six weeks, with at least 3 products for it | Tells only: the owner prepares the sale on the page; newsletter: `haszno-marketing` skill |
| `visszakuldes` | At least 3 returns, and at least 10% came back | Tells only: the most frequent reason |
| `kifogyott_masnal` | In stock here, sold out in other shops | Tells only |
| `elfekvo` | Not sold for 90 days, still in stock | Request: a sale that starts the next day. `percent`: 10, 15, 20 or 30 |

„On the page” is https://haszno.com/app/figyelok: the signed-in person presses the button there, no tool does it. `haszno_watchers_request_action`
does not take a kind that tells only, and its route answers 403 `watch_person_only`: give the address and stop.

## Changes

Show it, ask, and write only after the yes. MCP: the call without `confirm` is the preview, then the same with `confirm: true`. CLI: without
`--yes` a preview, then the same with `--yes`.

| Task | MCP (hosted) | CLI (0.30.0+) |
|---|---|---|
| Switch on or off | `haszno_watchers_set` with `on`, `off`: lists of kinds | `haszno watchers on <kind...>`, `haszno watchers off <kind...>` |
| Costs that `haszon` counts with | `haszno_watchers_set` with `costs`: `paymentFeePct` (0–20), `shippingCostNetPerUnit` (net Ft, 0–50 000) | `haszno watchers costs --payment-fee <pct> --shipping <Ft>` |
| Look again now (no preview: ask first) | `haszno_watchers_run` | `haszno watchers run` |
| „Most nem”: put aside for 30 days | `haszno_watchers_dismiss` with `ids` | `haszno watchers dismiss <id...>` |
| Do what it suggests | `haszno_watchers_request_action` with `kind`, `items`, `percent` | `haszno watchers act <kind> <id[=value]...> [--percent <n>]` |

- **Off** stops the search and hides what that watcher found. Name each watcher by its Hungarian name from the list, and say what the shop will not hear about.
- **Costs** are the shop's own figures. Ask for them, never estimate: the statistics use them too, and prices are worked out from them.
- **Run** answers `watch_too_soon` within 10 minutes of the last look. Wait, do not repeat it.
- **Request** never acts by itself. After the yes it waits for the owner: give the `approvalUrl`, follow it with
  `haszno_api_call_status` and the `actionId`, and do not send it again. Say „a jóváhagyásodra vár”, never „kész”.
- `value` for a price is exactly the `neededGross` of the finding. Another price is a price proposal: `haszno-pricing` skill.
- Changed meanwhile (`watch_changed`)? Read the list again and show the new figures.

Switching needs `maySwitch: true`, everything but reading a write sign-in. After a 403 stop.

## Needs a yes

The request itself is not the yes, also when it sounds like an order: show what would happen, end your turn with the question, and write only after the answer.

[Safety rules](../haszno/references/safety.md) apply: ask the user first before every switch, cost, run, put aside and request. A yes to
one finding is not a yes to the others. The owner alone approves on the Jóváhagyás page.

## Common mistakes

- Reading `total` as the number of findings you got: raise `limit` (at most 100) before you say „minden”.
- Switching a watcher off because it found too much. Offer to put those findings aside first.
- Repeating a buyer's name from another tool next to a stuck parcel. The order number is enough.

## Model answer

„Mit találtak a figyelők?” (made-up products and figures: copy the form, not the content)

> **Veszteséges:** a Minta lámpa darabonként 340 Ft-ot visz el. 6 490 Ft-os áron maradna rajta haszon.
> **Elfogyhat:** a Minta bögre 5 napra elég; 40 darabot javasol utána.
> **Elfekvő:** 3 termék 90 napja nem kelt el.
> **Nem nézett rá:** a hirdetésfigyelő, mert ki van kapcsolva.
>
> Kérjem a Minta lámpa új árát? A tulajdonos hagyja jóvá, addig semmi nem változik.

## More

[Tools](../haszno/references/tools/watchers.md), [commands](../haszno/references/commands/haszno-watchers-figyelok.md). Page: https://haszno.com/app/figyelok

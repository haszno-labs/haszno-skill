---
name: haszno-szamlazo
description: >
  Work with the Haszno Számla (earlier name: Haszno számlázó), Haszno's own invoicing that reports to NAV by
  itself: read its state and invoices, issue a test invoice, reverse one, and settle a rejected NAV report.
  For now it makes test invoices only. Use for: "try the Haszno invoicing", "issue a test invoice with
  Haszno", "why did NAV reject this Haszno invoice"; Hungarian: „Haszno Számla”, „állíts ki egy tesztszámlát
  a Haszno Számlával”, „lehet már a Hasznóval éles számlát kiállítani?”, „elfogadta a NAV a számlámat?”,
  „sztornózd a Haszno-számlát”. Not for the shop's own Számlázz.hu account (haszno-szamlazzhu), not for
  Billingo, and not for the invoice of a webshop order (haszno-orders).
---

# Haszno Számla

## When to use

Haszno itself issues the invoice and reports it to NAV. **For now it makes test invoices only** (`TESZT-…`): not valid invoices, never to be given to a buyer. `liveAvailable` in the overview says whether live ones are possible yet. If the user needs a real invoice today, say this first and offer what the shop has: Számlázz.hu (`haszno-szamlazzhu`) or the invoicing set for its orders (`haszno-orders`).

The user says only „számla”? Ask which one, unless the shop has only one of them.

## First calls (read only)

| Need | MCP | CLI (0.32.0+) |
|---|---|---|
| Test or live, seller, NAV access, rejected reports | `haszno_szamlazo_overview` | `haszno szamlazo status --json` |
| Invoices and their state at NAV | `haszno_szamlazo_list_invoices` with `q` | `haszno szamlazo list --json` |
| One invoice, NAV's messages | `haszno_szamlazo_get_invoice` | `haszno szamlazo show <id> --json` |
| Company name and address by tax number | `haszno_szamlazo_get_taxpayer` | `haszno szamlazo taxpayer <number> --json` |
| The PDF | the page: https://haszno.com/app/fejlesztoknek/szamlazo | `haszno szamlazo pdf <id> --out <file>` |

## Issue an invoice

1. **Overview.** `seller` is there, and `environment` is what the user means.
2. **Facts.** Buyer with full Hungarian address, lines, net or gross, VAT, payment method, delivery date. Ask for what is missing. Never guess the VAT rate or a tax number. A company needs its full tax number.
3. **Preview.** `haszno_szamlazo_issue_invoice` without `confirm`, with a new `idempotencyKey`. Show the buyer, the totals, and that it is a test invoice. Do not add up the amounts yourself.
4. **After a clear yes:** the same call, same `idempotencyKey`, with `confirm: true`.
5. **Check.** Say the number and `nav.status`: `accepted` or `warning` is done; `queued`, `submitted`, `uncertain` means that NAV has not answered yet. Haszno asks again by itself.

On the command line `haszno szamlazo issue` gives the preview and a key; the same command with `--env test --key <key> --yes` issues it, only after the yes: [commands](../haszno/references/commands/haszno-szamlazo.md).

An issued invoice cannot be changed or deleted. Wrong: `haszno_szamlazo_storno`, then a new one with a new key.

## When it goes wrong

| What you see | What to do |
|---|---|
| No answer, or a server error | The same call with the **same** key: if the invoice was made it comes back, no second is made |
| `nav.status` is `rejected` | The invoice stays issued: do not make it again. Tell the owner what `nav.messages` says. When the cause is settled: `haszno_szamlazo_report_to_nav` |
| `no_credentials` | The owner enters the NAV technical user on the page |
| `szamlazo_no_seller` | The owner fills in the seller on the page |
| `szamlazo_live_off` | Live invoices are not possible yet. Say so; a test invoice does not replace a real one |
| `szamlazo_other_environment` | The owner switches between test and live on the page. Ask which one the user means |
| `szamlazo_order_invoiced` | The order has a valid invoice. Do not leave out `orderId` to get around it |
| `szamlazo_key_conflict` | The key belongs to another invoice. Look in the list; only a really different one gets a new key |
| `szamlazo_vat_aam_only`, `szamlazo_vat_no_aam` | The VAT does not fit the seller. Do not change it to get through: ask the owner |
| `szamlazo_already_stornoed`, `szamlazo_storno_of_storno` | Nothing to do |

What it does not do: foreign buyers, other currencies, pro formas, receipts, corrective invoices, e-mail to the buyer.

## Only the owner, in the browser

Seller data, the NAV user, test or live, and the export are at https://haszno.com/app/fejlesztoknek/szamlazo (Beállítások). An agent gets 403 there: do not look for another way. Never ask for the NAV password or keys, and never accept them in the chat.

A developer who tries the API makes a test key on the same page; its invoices are made up (`PROBA-…`). It works on the command line and in the API, not with the hosted MCP server.

## Needs a yes

The request itself is not the yes, also for a test invoice: show the preview, end your turn with the question. This goes for issue, storno and the report to NAV, one by one ([safety rules](../haszno/references/safety.md)). A buyer's address or tax number stays out of the answer unless it belongs to the preview.

## Common mistakes

- Saying „kész a számla” about a `TESZT-…` one without saying that it is not valid.
- A new `idempotencyKey` after a timeout.
- A second invoice because NAV rejected the report of the first.

## Model answer

„Állíts ki egy tesztszámlát a Haszno Számlával” (made-up names and figures: copy the form, not the content)

> **Tesztszámla, előnézet, még nem készült el:**
> - Vevő: Minta Anna, 1011 Budapest, Példa utca 1.
> - 2 db póló, nettó 7 858 Ft + 27% áfa = **bruttó 9 980 Ft**
> - Bankkártya, teljesítés: december 27.
>
> Ez próba: nem érvényes számla, vevőnek nem adható. Kiállítsam?

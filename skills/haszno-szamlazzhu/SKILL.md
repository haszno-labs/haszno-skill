---
name: haszno-szamlazzhu
description: >
  Work with the shop's own Számlázz.hu account through Haszno: issue invoices, pro formas, prepayment,
  final and corrective invoices and receipts, reverse them, record payments, find documents, see incoming
  invoices, and settle Számlázz.hu errors. Use for: "issue an invoice in Számlázz.hu", "send a pro forma",
  "reverse this invoice", "Számlázz.hu error 54"; Hungarian: „állíts ki számlát a Számlázz.hu-n”, „küldj
  díjbekérőt”, „sztornózd a számlát”, „adj róla nyugtát”, „kifizették a számlát”, „előlegszámla és
  végszámla”, „milyen bejövő számláim vannak?”, „elkészült ez a számla?”. Not for the Haszno számlázó,
  where Haszno itself issues and reports the invoice, not for Billingo, and not for the invoice of a
  webshop order that Haszno makes with the order (haszno-orders).
---

# Számlázz.hu through Haszno

## When to use

The owner invoices with their own Számlázz.hu account. Számlázz.hu issues the document, reports it to NAV and keeps it; Haszno sends the request. In the **Haszno számlázó** (`szamlazo`) Haszno does this itself, with other numbers and another page: `haszno-szamlazo` skill. The user says only „számla”? Look at `usedForOrders` in the overview, and ask if it is still not clear.

An invoice and a receipt are real tax documents. They cannot be deleted, only reversed.

## First calls (read only)

| Need | MCP | CLI |
|---|---|---|
| Connected? Defaults, uncertain documents | `haszno_szamlazzhu_overview` | `haszno szamlazzhu status --json` |
| Documents made here | `haszno_szamlazzhu_list_documents` with `q`, `kind` | `haszno szamlazzhu list --json` |
| One document, lines, payments | `haszno_szamlazzhu_get_document` | `haszno szamlazzhu show <id> --json` |
| Made elsewhere, or „is there one already?” | `haszno_szamlazzhu_lookup` | `haszno szamlazzhu lookup --order <number> --json` |
| Company name and address by tax number | `haszno_szamlazzhu_get_taxpayer` | `haszno szamlazzhu taxpayer <number> --json` |
| Incoming invoices, bank items | `haszno_szamlazzhu_list_feed` | `haszno szamlazzhu feed --kind incoming --json` |

Not connected: the owner does it in the browser at https://haszno.com/app/fejlesztoknek/szamlazzhu. Never ask for the Agent key and never accept it in the chat.

## Issue a document

1. **Overview.** Connected, and no uncertain documents. Settle those first with `haszno_szamlazzhu_refresh_document`.
2. **Is there one already?** Look it up by order number.
3. **Facts.** Buyer with full address, lines, net or gross, VAT, payment method, dates. Ask for what is missing. Never guess the VAT rate or a tax number: [VAT codes](../haszno/references/szamlazzhu-vat.md), [fields](../haszno/references/szamlazzhu-fields.md).
4. **Amounts.** `haszno_szamlazzhu_amounts` computes the totals by the rounding rules of Számlázz.hu. Do not add them up yourself.
5. **Preview.** `haszno_szamlazzhu_issue_document` without `confirm`, with a new `idempotencyKey`. Show the kind, the buyer, the totals and whether the buyer gets an e-mail. Ask the user first.
6. **After a clear yes:** the same call, same `idempotencyKey`, with `confirm: true`.
7. **Check.** `status` must be `issued`; `uncertain` or `pending` is not done yet. Say the number and where the PDF is.

On the command line `haszno szamlazzhu issue` gives the preview and a key; the same command with `--key <key> --yes` issues it, only after the yes: [commands](../haszno/references/commands/haszno-szamlazzhu.md).

## Which document

| Situation | Document |
|---|---|
| Sold and delivered, or paid in full | `invoice` |
| The buyer pays first, no tax document yet | `proforma`, always with an `orderId` or `orderNumber`. After the payment: „A paid pro forma” below |
| Part of the price arrived before delivery | `prepayment`, later one `final` for the rest. One prepayment has exactly one final invoice |
| Wrong amount or item on an issued invoice | `corrective` with `correctedNumber`, only the difference |
| The whole invoice is wrong or the sale fell through | `haszno_szamlazzhu_storno`, then a new invoice if needed |
| A pro forma is not needed | `haszno_szamlazzhu_delete_proforma` |
| Goods leave without an invoice | `delivery_note`; it is invoiced or voided only on the website of Számlázz.hu |
| Private buyer who asks for no invoice | `haszno_szamlazzhu_issue_receipt`; the prefix may not be one used for invoices |

### A paid pro forma

Számlázz.hu may make the invoice of a paid pro forma **by itself** (a setting there, on by default). A second one bills the buyer twice.

1. Refresh the pro forma, then look up its `orderNumber` at Számlázz.hu.
2. An invoice comes back whose `proformaNumber` is this pro forma and whose `stornoed` is not `true`: say its number, issue nothing, and offer to add it to the list (`haszno_szamlazzhu_import_document`). Another invoice, or a reversed one: ask the owner.
3. No invoice comes back (only the pro forma itself, another document or nothing), or there is no order number: the owner looks at Számlázz.hu. Only when they say that there is none: an `invoice` with `proformaNumber`, and the `orderId` of the pro forma if it has one. With an `orderId` the owner first also marks at the pro forma on the Haszno page that no invoice was made of it.

Never delete the pro forma to get past a refusal.

### Payments and e-mail

Paid later: `haszno_szamlazzhu_record_payments`. It is added to the earlier ones, and it moves no money. On a pro forma it can start that automatic invoice: say so before the yes. The payment may be on the new invoice already, so refresh that one and look at `paidAmount` before you record anything on it. A pro forma that is gone after an unclear payment was probably paid: the owner looks at Számlázz.hu. The shop paid a supplier's invoice from the feed: `haszno_szamlazzhu_pay_incoming_invoice`. E-mail a receipt: `haszno_szamlazzhu_send_receipt`. An invoice is e-mailed when it is issued, with `sendEmail: true`.

## When it goes wrong

| What you see | What to do |
|---|---|
| `uncertain` or `pending` (HTTP 202) | **Not a success:** the document may exist. Say so, and call `haszno_szamlazzhu_refresh_document`. Never a new key |
| Still `uncertain` after the refresh | Only the owner can settle it: they look at Számlázz.hu, and if it is not there, mark it on the Haszno page |
| `szamlazzhu_proforma_unclear` | Számlázz.hu may have made an invoice of the paid pro forma by itself. Do not leave out `orderId` to get around it. The owner looks, then marks the pro forma (`documentId`) on the page |
| `szamlazzhu_proforma_other_order` | The pro forma in `documentId` belongs to another order. Ask which order is meant. Do not leave out `orderId` (the other order would be billed) or `proformaNumber` (it stays open and can become a second invoice) |
| `two_bills` on an issued document | The order has more than one valid bill. Tell the owner and ask which one to keep; reverse another only after a yes |
| No answer at all | Look for it in the list, then refresh it. Not there: the same call with the **same** key |
| `szamlazzhu_payment_unclear` | Refresh and look at the payments. Record it again only if it is not there: sent twice, it counts twice. An incoming invoice cannot be refreshed: the owner looks at Számlázz.hu |
| `szamlazzhu_overpaid` | More than what is left of the incoming invoice. Say what is left and ask whether it is recorded already. `allowOverpay: true` only when the user says it is a further payment |
| `szamlazzhu_payment_running` | Nothing was recorded now. Wait two minutes and have the user look at the invoice at Számlázz.hu; record it again only if it is not there |
| `szamlazzhu_key_conflict` | The key belongs to a request with other content. Look in the list whether that document was made. Only a really different document gets a new key |
| `szamlazzhu_busy` on a storno | An earlier storno is not settled: refresh the document in `documentId`, not the original. Send no other storno |
| `szamlazzhu_too_many_attempts` | With `documentId` it may exist: issue nothing new, the owner looks and marks it on the page |
| `szamlazzhu_other_account` | Made with another Agent key. Do not make it again: the owner saves the earlier key |
| `refused` | It was surely not made. Correct what the error names, show a new preview with a new key |
| 71, 152: the order number is used | Look it up: the invoice is probably there. Otherwise ask the owner, who can change the setting at Számlázz.hu |
| 54: no e-invoice in the package | Ask the owner: a paper invoice (`eInvoice: false`) or another package |
| 136: account locked | The package expired or a fee is unpaid. The owner signs in at szamlazz.hu and settles it |
| 202: prefix not registered | The owner adds it at Számlázz.hu (Beállítások, Előtagok), or use one that exists |
| 491: „új KATA” protection | A business cannot be invoiced from this account. Never leave out the tax number to get around it: the owner decides |
| 3: key refused; 135: signed in elsewhere | The owner checks the key on the Haszno page; signs out of Számlázz.hu in the browser |
| 1: maintenance | Try once more later; refresh an uncertain document first |

**Never repeat in a loop.** Számlázz.hu allows five sendings of the same request, all together, and may ban who sends more. Stop after the second same error and ask the owner.

## Trying it out

Use a Számlázz.hu test account: its documents are samples and are not reported to NAV ([how to get one](https://tudastar.szamlazz.hu/gyik/teszt-api-hozzaferes)). `isTest: true` marks them. On a live account nothing is a trial.

## Only the owner, in the browser

Connecting and removing the key, saying that an uncertain document was not made, default settings, payment notices, the financial data connection, self-billing. An agent gets 403 there: do not look for another way.

## Needs a yes

The request itself is not the yes, also when it sounds like an order: show the preview, end your turn with the question, and issue only after the answer. [Safety rules](../haszno/references/safety.md) apply, document by document: issue, receipt, reverse, record payments, delete, e-mail. A yes to the pro forma is not a yes to the invoice. A buyer's address or tax number stays out of the answer unless it belongs to the preview.

## Common mistakes

- A new `idempotencyKey` after a timeout: that is how a buyer gets two invoices.
- An invoice for a paid pro forma without looking first: Számlázz.hu may have made it already.
- Sending net prices as gross. Ask which one the price list shows.
- Saying „kiment a vevőnek” when `sendEmail` was not set.
- Taking `paidAmount: null` for unpaid. It means never read: refresh it.

## Model answer

„Küldj számlát a Minta Kft.-nek a két székről” (made-up names and figures: copy the form, not the content)

> **Számla, előnézet, még nem készült el:**
> - Vevő: Minta Kft., 1011 Budapest, Példa utca 1.
> - 2 db szék, nettó 40 000 Ft + 27% áfa = **bruttó 50 800 Ft**
> - Átutalás, határidő: január 5.
> - E-mailt kap: igen, a megadott címre
>
> Kiállítsam? Utána már csak sztornózni lehet.

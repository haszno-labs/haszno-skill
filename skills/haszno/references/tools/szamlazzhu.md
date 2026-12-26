## Számlázz.hu (`haszno_szamlazzhu_*`) _(hosted, shop token)_

The shop's own Számlázz.hu account. Steps, which document to choose, and errors: `haszno-szamlazzhu` skill. Fields:
[document](../szamlazzhu-fields.md), [VAT](../szamlazzhu-vat.md).

| Tool | Parameters | Note |
|---|---|---|
| `haszno_szamlazzhu_overview` | none | `connected`, `settings`, `usedForOrders`, `counts.uncertain`. Call it first |
| `haszno_szamlazzhu_list_documents` | `q?`, `kind?`, `cursor?` | Newest first. `error` on an issued one: say it (`two_bills`: the order is billed twice) |
| `haszno_szamlazzhu_get_document` | `id` | Lines, buyer, payments as last read, the `idempotencyKey` it was made with, `related` documents with their `status`; `notMadeFrom`: from when the owner can settle an unclear one; `released`: the owner has said that no invoice was made of this pro forma |
| `haszno_szamlazzhu_lookup` | one of `number`, `orderNumber`, `ownId`; `receipt?` | Asks Számlázz.hu, also for documents made elsewhere |
| `haszno_szamlazzhu_get_taxpayer` | `taxNumber` | Hungarian company |
| `haszno_szamlazzhu_amounts` | `lines`, `pricesAre`, `currency?` | Totals. Nothing is sent |
| `haszno_szamlazzhu_list_feed` | `kind?`, `cursor?`, `id?` | `incoming`, `outgoing`, `bank`, `receipt`; with `id` one item in full; of an incoming invoice also `paid`: `recorded` from here, `receivable` left to pay |
| `haszno_szamlazzhu_refresh_document` | `id` | Settles `uncertain` and `pending`. Issues nothing, but needs `write` scope |
| `haszno_szamlazzhu_import_document` | as lookup | Adds a document made elsewhere to the list |
| `haszno_szamlazzhu_issue_document` | the document, `idempotencyKey` | **confirm.** Real tax document |
| `haszno_szamlazzhu_issue_receipt` | the receipt, `idempotencyKey` | **confirm.** |
| `haszno_szamlazzhu_storno` | `id`, `idempotencyKey`, `email?`, `note?`, `deliveryDate?`, `taxNumber?`, `euTaxNumber?` | **confirm.** Cannot be undone |
| `haszno_szamlazzhu_record_payments` | `id`, `payments`, `additive?` | **confirm.** At most five in a call. Moves no money |
| `haszno_szamlazzhu_pay_incoming_invoice` | `id` from the feed, `payments`, `additive?`, `allowOverpay?` | **confirm.** The shop paid a supplier's invoice. Moves no money. More than what is left is refused |
| `haszno_szamlazzhu_delete_proforma` | `id` | **confirm.** |
| `haszno_szamlazzhu_send_receipt` | `id`, `email` | **confirm.** The buyer gets a letter |

**confirm.** means: without `confirm: true` only a preview comes back. Show it, ask the user, then repeat the same call. Keep the
`idempotencyKey` for that document. `done: false` with status `uncertain` or `pending` is not a success: refresh the document. No tool can say that a document
was not made: the owner does that on the page below. A tool cannot hand over the PDF. The user opens it at
https://haszno.com/app/fejlesztoknek/szamlazzhu. On the command line `haszno szamlazzhu pdf <id>` saves it.

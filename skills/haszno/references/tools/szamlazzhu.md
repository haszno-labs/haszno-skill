## Számlázz.hu (`haszno_szamlazzhu_*`) _(hosted, shop token)_

The shop's own Számlázz.hu account. Steps, which document to choose, and errors: `haszno-szamlazzhu` skill. Fields:
[document](../szamlazzhu-fields.md), [VAT](../szamlazzhu-vat.md).

| Tool | Parameters | Note |
|---|---|---|
| `haszno_szamlazzhu_overview` | none | `connected`, `settings`, `usedForOrders`, `counts.uncertain`. Call it first |
| `haszno_szamlazzhu_list_documents` | `q?`, `kind?`, `cursor?` | Newest first |
| `haszno_szamlazzhu_get_document` | `id` | Lines, buyer, payments as last read, and the `idempotencyKey` it was made with |
| `haszno_szamlazzhu_lookup` | one of `number`, `orderNumber`, `ownId`; `receipt?` | Asks Számlázz.hu, also for documents made elsewhere |
| `haszno_szamlazzhu_get_taxpayer` | `taxNumber` | Hungarian company |
| `haszno_szamlazzhu_amounts` | `lines`, `pricesAre`, `currency?` | Totals. Nothing is sent |
| `haszno_szamlazzhu_list_feed` | `kind?`, `cursor?`, `id?` | `incoming`, `outgoing`, `bank`, `receipt`; with `id` one item in full |
| `haszno_szamlazzhu_refresh_document` | `id` | Settles `uncertain` and `pending`. Issues nothing |
| `haszno_szamlazzhu_import_document` | as lookup | Adds a document made elsewhere to the list |
| `haszno_szamlazzhu_issue_document` | the document, `idempotencyKey` | **confirm.** Real tax document |
| `haszno_szamlazzhu_issue_receipt` | the receipt, `idempotencyKey` | **confirm.** |
| `haszno_szamlazzhu_storno` | `id`, `idempotencyKey`, `email?`, `note?`, `taxNumber?`, `euTaxNumber?` | **confirm.** Cannot be undone |
| `haszno_szamlazzhu_record_payments` | `id`, `payments`, `additive?` | **confirm.** At most five in a call. Moves no money |
| `haszno_szamlazzhu_pay_incoming_invoice` | `id` from the feed, `payments`, `additive?` | **confirm.** The shop paid a supplier's invoice. Moves no money |
| `haszno_szamlazzhu_delete_proforma` | `id` | **confirm.** |
| `haszno_szamlazzhu_send_receipt` | `id`, `email` | **confirm.** The buyer gets a letter |

**confirm.** means: without `confirm: true` only a preview comes back. Show it, ask the user, then repeat the same call. Keep the
`idempotencyKey` for that document. `done: false` with status `uncertain` or `pending` is not a success: refresh the document. No tool can say that a document
was not made: the owner does that on the page below. A tool cannot hand over the PDF. The user opens it at
https://haszno.com/app/fejlesztoknek/szamlazzhu. On the command line `haszno szamlazzhu pdf <id>` saves it.

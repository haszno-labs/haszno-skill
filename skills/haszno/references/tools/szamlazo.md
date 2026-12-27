## Haszno számlázó (`haszno_szamlazo_*`) _(hosted, shop token)_

Haszno's own invoicing with NAV reporting. **Test invoices only for now** (`liveAvailable` in the overview). Steps and errors: `haszno-szamlazo` skill.

| Tool | Parameters | Note |
|---|---|---|
| `haszno_szamlazo_overview` | none | `environment`, `liveAvailable`, `seller`, `nav`, `waiting`, `rejected`. Call it first |
| `haszno_szamlazo_list_invoices` | `q?`, `cursor?` | Newest first, with `nav.status` |
| `haszno_szamlazo_get_invoice` | `id` | Buyer, lines, totals, `nav.messages`, `related` |
| `haszno_szamlazo_get_taxpayer` | `taxNumber` | Hungarian company. Needs the shop's NAV user |
| `haszno_szamlazo_issue_invoice` | `environment`, `buyer`, `lines`, `pricesAre`, `deliveryDate`, `dueDate?`, `paymentMethod`, `paid?`, `note?`, `orderId?`, `idempotencyKey` | **confirm.** Reported to NAV by itself |
| `haszno_szamlazo_storno` | `id`, `idempotencyKey` | **confirm.** Cannot be undone |
| `haszno_szamlazo_report_to_nav` | `id` | **confirm.** A rejected report again, or NAV's answer now |

- `buyer`: `kind` (`private`, `company` with `taxNumber`, `other`), `name`, `address` (`zip`, `city`, `street`), `email?`. Hungarian buyers only.
- `lines[]`: `name`, `qty`, `unit?`, `unitPrice` in forints, `vat` (`27`, `18`, `5`, `AAM`). `paymentMethod`: `transfer`, `card`, `cash`, `cod`, `other`.

**confirm.** means: without `confirm: true` only a preview comes back. Show it, ask the user, then repeat the same call with the same `idempotencyKey`.
A tool cannot hand over the PDF: the user opens it at https://haszno.com/app/fejlesztoknek/szamlazo, or `haszno szamlazo pdf <id>` saves it.

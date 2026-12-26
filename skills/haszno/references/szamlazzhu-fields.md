# Számlázz.hu: fields of a document

For `haszno_szamlazzhu_issue_document` and the JSON file of the command line. Steps: `haszno-szamlazzhu` skill. **Bold** is
required. An unknown field is refused, so do not invent one.

## Document

| Field | Meaning |
|---|---|
| `type` | `invoice` (default), `proforma`, `delivery_note`, `prepayment`, `final`, `corrective` |
| **`buyer`** | **`name`, `zip`, `city`, `street`**, `country`, `taxNumber`, `euTaxNumber`, `groupTaxNumber`, `taxpayer`, `email`, `sendEmail` (default `false`), `postal`, `phone`, `note`, `externalId` |
| **`lines`** | 1–500 of **`name`, `qty`, `unitPrice`, `vat`**, `unit` (default `db`), `sku`, `note` |
| **`pricesAre`** | `net` or `gross`: what `unitPrice` is |
| **`paymentMethod`** | Free text: átutalás, készpénz, bankkártya, utánvét, PayPal, SZÉP kártya |
| `paid` | `true` when it is already paid |
| `issueDate`, `deliveryDate`, `dueDate` | `YYYY-MM-DD`. Default: today; the due date follows the settings |
| `currency`, `exchange` | Default `HUF`. For another currency `{ "bank": "MNB" }` takes the current MNB rate, or give `rate` too. A receipt always needs both |
| `language`, `eInvoice`, `prefix` | Default: the settings |
| `orderNumber`, `orderId` | The printed order number; the id of the Haszno order. One order has one valid invoice. A `proforma` always gets one of them: its automatic invoice is found by it |
| `proformaNumber`, `prepaymentNumber`, `correctedNumber` | The document it follows |
| `note` | Printed on the document |
| **`idempotencyKey`** | 8–80 letters, digits, `-` or `_`. One per intended document |

`taxpayer`: `-1` private person, `1` has a Hungarian tax number, `6` company in the EU, `7` company outside the EU, `0` unknown.

Rare fields go into `more` of the MCP tool, or beside the others in a file: `euVat`, `showSku` (prints the `sku` of the lines), `simpleItems`, `template`, `payableCorrection`,
`extraLogo`, `seller`, `waybill`, `attachments` (at most five, only when the buyer is e-mailed).

## Rules that surprise

- A discount is a line with a negative `unitPrice`. A negative `qty` is only for a corrective invoice and for the deduction line of a final one.
- A final invoice lists the full price and takes the prepayment off with a negative line.
- On a HUF invoice every line is rounded to whole forints. Small differences between net and gross input are normal.
- `eInvoice: true` needs a package that contains e-invoices (error 54).
- `euVat: true` is for foreign (OSS) VAT and is not reported to NAV. Only when the owner or their accountant says so.
- `simpleItems` hides the price and VAT of the lines (tour operators): at most two lines, never on a corrective invoice.

## Receipt

`haszno_szamlazzhu_issue_receipt`: **`lines`**, **`paymentMethod`**, **`idempotencyKey`**, `pricesAre` (default `gross`), `payments` (mixed payment, the sum equals the total),
`prefix`, `currency`, `exchange`, `note`, `orderNumber`, `orderId`, and in `more`: `template` (`A` A4, `N` 80 mm, `J` ticket, `L` ticket with logo), `ledgerCustomer`. It has no buyer.

## Storno and payment

- Storno: **`idempotencyKey`**, `note`, `email` (only then is the buyer e-mailed), and for invoices only `deliveryDate`, and the buyer's `taxNumber` and `euTaxNumber`.
- Payment: `payments`, 1–5 of **`date`, `method`, `amount`**, `note`; `additive` (default `true`; `false` puts them in place of the earlier ones). For an incoming
  invoice also `allowOverpay`: `true` only when the user says that it is really more than what is left.

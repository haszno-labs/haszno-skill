## `haszno szamlazzhu` — the shop's own Számlázz.hu account _(CLI 0.29.0+)_

Needs a shop token; writing, `refresh`, `amounts` and the preview of `issue` need `write` scope. Also `haszno szamlazz`. Steps: `haszno-szamlazzhu` skill.

| Command | Type | Description |
|---|---|---|
| `haszno szamlazzhu status` | read | Connected or not, defaults, uncertain documents |
| `haszno szamlazzhu list [--q <text>] [--kind <kind>] [--cursor <n>]` | read | Documents known to Haszno, newest first |
| `haszno szamlazzhu show <id>` | read | As last read |
| `haszno szamlazzhu refresh <id>` | write scope | Read again from Számlázz.hu. Issues nothing |
| `haszno szamlazzhu lookup --number <number>` | read | Find it at Számlázz.hu; also `--order`, `--own-id`, `--receipt` |
| `haszno szamlazzhu import --number <number>` | write | Add a document made elsewhere to the list. Issues nothing |
| `haszno szamlazzhu pdf <id> [--out <file>]` | read | Save the PDF. Never overwrites a file |
| `haszno szamlazzhu taxpayer <number>` | read | Company by tax number |
| `haszno szamlazzhu feed [--kind incoming]`, `haszno szamlazzhu feed show <id>` | read | Incoming and outgoing invoices, bank items, receipts; one of them |
| `haszno szamlazzhu amounts` | write scope | Totals of the lines. Flags as for `issue` |
| `haszno szamlazzhu issue`, `haszno szamlazzhu receipt` | write | Without `--yes` a preview with a key |
| `haszno szamlazzhu storno <id> [--email <address>]` | write | Without `--yes` a preview with a key |
| `haszno szamlazzhu pay <id> --amount <n> --method <text> --date <day> [--replace]` | write | Without `--yes` a preview |
| `haszno szamlazzhu feed pay <id> --amount <n> --method <text> --date <day> [--replace] [--allow-overpay]` | write | The shop paid an incoming invoice. Without `--yes` a preview |
| `haszno szamlazzhu delete-proforma <id>`, `haszno szamlazzhu send-receipt <id> --email <address>` | write | Without `--yes` a preview |

```bash
# Preview: show it and ask the user first
haszno szamlazzhu issue --name "Minta Kft." --zip 1011 --city Budapest --street "Példa utca 1." --tax-number 12345678-1-42 \
  --line "Szék;2;20000;27" --net --payment átutalás
# Only after the yes: the same command with the key of the preview
haszno szamlazzhu issue --name "Minta Kft." --zip 1011 --city Budapest --street "Példa utca 1." --tax-number 12345678-1-42 \
  --line "Szék;2;20000;27" --net --payment átutalás --key <key> --yes
```

- `--line` is `name;quantity;unit price;VAT[;unit]`. Prices without thousands separators, with a decimal point.
- `--type proforma`, `prepayment`, `final`, `corrective`, `delivery_note`. Every other field: `--file` with the [JSON fields](../szamlazzhu-fields.md).
- Not HUF: `--currency EUR --bank MNB` takes the current rate, or `--bank <bank> --rate <rate>`; a receipt needs both.
- `--show-sku` prints the `sku` of the lines (from the file). `receipt --template A|N|J|L`. `storno --tax-number`, `--eu-tax-number`: the buyer's.
- `feed show` tells what was recorded from here and what is left to pay. More than that is refused (`szamlazzhu_overpaid`): `--allow-overpay` only when the user says it is a further payment.
- `szamlazzhu_busy` with a `documentId` in the JSON: `haszno szamlazzhu refresh <documentId>`, not the original. With other codes a refresh does not help: see the table of the `haszno-szamlazzhu` skill.
- A paid pro forma may have its invoice already: look before `issue --proforma` (same skill).
- `uncertain` or `pending` is no success (`"certain": false` in the JSON): run `haszno szamlazzhu refresh <id>`, never `issue` with a new key.
- After a lost answer look at the list first. Not there: the same command with the same `--key`. After an unclear `pay` always `refresh` first; after an unclear `feed pay` the owner looks at Számlázz.hu.
- The buyer is e-mailed only with `--send-email` (`issue`) or `--email` (`storno`).

Exit codes: 0 done or preview, 1 API error, or the document was refused or is uncertain (it is still printed), 2 bad value. `refresh`: 1 while it is uncertain, 0 once it is known, also when it was refused.

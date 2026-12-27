## `haszno szamlazo` — Haszno's own invoicing _(CLI 0.32.0+)_

**Test invoices only for now** (`status` says whether live ones are possible yet). Needs a shop token; writing and the preview of `issue` need `write` scope. A test key
(`haszno_teszt_…`) works too: its invoices are made up. Steps: `haszno-szamlazo` skill.

| Command | Type | Description |
|---|---|---|
| `haszno szamlazo status` | read | Test or live, seller, NAV access, waiting and rejected reports |
| `haszno szamlazo list [--q <text>] [--cursor <n>]` | read | Invoices and stornos with the state at NAV, newest first |
| `haszno szamlazo show <id>` | read | Buyer, lines, totals, NAV's messages |
| `haszno szamlazo pdf <id> [--out <file>]` | read | Save the PDF. Never overwrites a file |
| `haszno szamlazo taxpayer <number>` | read | Company by tax number |
| `haszno szamlazo issue` | write | Without `--yes` a preview with a key |
| `haszno szamlazo storno <id>` | write | Without `--yes` a preview with a key |
| `haszno szamlazo report <id>` | write | A rejected report again, or NAV's answer now. Without `--yes` a preview |

```bash
# Preview: show it and ask the user first
haszno szamlazo issue --name "Minta Anna" --zip 1011 --city Budapest --street "Példa utca 1." \
  --line "Póló;2;4990;27" --gross --payment card --delivery-date 2026-12-27
# Only after the yes: the same command with the environment and the key of the preview
haszno szamlazo issue --name "Minta Anna" --zip 1011 --city Budapest --street "Példa utca 1." \
  --line "Póló;2;4990;27" --gross --payment card --delivery-date 2026-12-27 --env test --key <key> --yes
```

- `--line` is `name;quantity;unit price;VAT[;unit]`; VAT is 27, 18, 5 or AAM. `--payment`: `transfer`, `card`, `cash`, `cod`, `other`.
- `--tax-number 12345678-1-42` makes the buyer a company, `--other` an organisation without a tax number. More: `--due`, `--paid`, `--note`, `--order-id`, `--email` (kept, nothing is sent), `--file` with the JSON fields of the [tool](../tools/szamlazo.md).
- With a test key: `--env sandbox`, and `--simulate rejected` (`accepted`, `warning`, `unavailable`) chooses the answer of the made-up NAV.
- After a lost answer: the same command with the same `--key`. An invoice that was made comes back.
- `"valid": false` in the JSON: a test invoice, not to be given to a buyer. `"willBeRefused"` in a preview: say why, do not try it.

Exit codes: 0 done or preview, 1 server error or refusal, 2 bad value. A report that NAV rejected is not an error of the command: read `nav.status`.

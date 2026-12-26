# Számlázz.hu: VAT rates and codes

`vat` of a line is a rate or a code. The seller or their accountant decides which one: ask, and never derive it from the product's
name. The Hungarian rates are `27`, `18`, `5` and `0`. The others (`7`, `19`, `20`, `21`, `25.5` …) are for foreign VAT.

| Code | Meaning |
|---|---|
| `AAM` | The seller is exempt (alanyi adómentes) |
| `TAM` | The supply itself is exempt (tárgyi adómentes) |
| `F.AFA` | Reverse charge inside Hungary (fordított adózás) |
| `K.AFA` | Margin scheme (különbözeti adózás) |
| `TAHK`, `ATK` | Outside the scope of VAT |
| `EUT`, `EUKT` | Within the EU, outside the EU (older codes) |
| `KBAET` | „Intra-Community supply of goods to ET” |
| `KBAUK` | „Intra-Community supply of goods to UK” |
| `EAM` | Export of goods to a country outside the EU |
| `NAM` | Exempt for another international reason |
| `EUFAD37` | Service in another EU country, reverse charge, section 37 of the VAT Act |
| `EUFADE` | In another EU country, reverse charge, not under section 37 |
| `EUE` | In another EU country, not reverse charge |
| `HO` | In a country outside the EU |

- **`KBAET` and `KBAUK`:** the table holds the words of the Számlázz.hu documentation, which does not explain ET and UK. Do not take UK for the
  United Kingdom, which is no longer in the EU: ask the accountant which of the two it is.
- **`K.AFA`:** the invoice names the scheme, so the line's `name` or the `note` holds the fitting words: „használt cikk”, „utazási iroda”,
  „műalkotás”, „gyűjteménydarab” or „régiség”. Second-hand goods, art and antiques: one line with the full sale price, its VAT is 0 and
  gross equals net. Tour operators have rules of their own: ask the accountant.
- The VAT number of a buyer in the EU goes into `euTaxNumber`, a Hungarian one or one from outside the EU into `taxNumber`.

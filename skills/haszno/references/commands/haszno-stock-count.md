## `haszno stock count` — stocktake from a list or a scanner _(CLI 0.35.0+)_

Writes counted stock into a connected WooCommerce store. Needs a shop token with `write` scope. What to say before counting: `haszno-packing` skill.

| Command | Type | Description |
|---|---|---|
| `haszno stock count <storeId> [file\|-]` | write | Reads lines `code;pieces` (at most 500 items), notes them and shows the differences. The store does not change |
| `haszno stock count <storeId> --scan` | write | A person scans at the terminal. Not for an agent |
| `haszno stock count <storeId> --yes --list-version <v>` | write | Writes the differences that were shown into the store |

```bash
haszno stock count 7 leltar.csv                 # preview: show it and ask the user first
haszno stock count 7 --yes --list-version <v>   # only after the yes; the preview prints this line
```

- `<storeId>` comes from `haszno stores`. Changed since the preview: it writes nothing, show the new one.
- A code is matched to the SKU only. Unknown codes are listed: ask, do not guess.
- Two columns are enough. In a wider file the pieces need a heading such as `darab`, `számolt`, `quantity` or `counted`: „készlet” or `stock` can be the book stock there: beside a `számolt` column it is ignored, and without one the file is refused. The output names the columns it read (`columns`): check them.
- The rows go into the open count, which colleagues share. Save with the `next` line of the preview and nothing else: `--yes` without `--list-version` only goes on with an interrupted save, and a file with `--yes` writes nothing when the count holds other rows too.
- Taking it back within 24 hours: https://haszno.com/app/leltar or `haszno_stock_count_undo`.

Exit codes: 0 done or preview, 1 error or something was left out, 2 bad input, 130 stopped with Ctrl+C.

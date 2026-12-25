## `haszno restock` — what runs out, what to order _(CLI 0.25.0+)_

Needs a shop token; `draft --yes` needs `write` scope. Steps: [Recipe 33](../recipes/33-low-stock.md).

| Command | Type | Description |
|---|---|---|
| `haszno restock [--list reorder\|soon\|dont\|low-data] [--limit <n>]` | read | What runs out and how much to order |
| `haszno restock orders [--status draft\|ordered\|received\|cancelled]` | read | The shop's purchase orders, newest first |
| `haszno restock draft <id[=qty]>… [--yes]` | write | A purchase-order draft per supplier. Without `--yes` a preview |

```bash
haszno restock draft p12=40 p15          # preview: show it and ask the user first
haszno restock draft p12=40 p15 --yes    # only after the yes; nothing is sent to the supplier
```

- The ids come from `haszno restock`. Without a quantity the suggested one is used.
- With a token the connected shops' own sales are not included.
- `"incomplete": true` in the JSON (`HIÁNYOS LISTA` in the text) means a cut list: never report it as the whole.
- `draft --yes` creates the drafts at once; no owner approval follows. After an unclear answer look at `haszno restock orders` before you run it again.

Exit codes: 0 done or preview, 1 API error, 2 bad value.

## `haszno stores` — all connected shops and their product texts _(CLI 0.25.0+)_

Needs a shop token (`haszno login`); `texts save` needs `write` scope, also for the preview. Steps:
[Recipe 31](../recipes/31-how-are-my-shops-doing.md), [Recipe 32](../recipes/32-improve-product-texts.md).

| Command | Type | Description |
|---|---|---|
| `haszno stores [--period 7\|30\|90\|365]` | read | Every shop: orders against the period before, revenue, Google places, what needs attention |
| `haszno stores show <id> [--period <days>]` | read | One shop: sales, best sellers, every measured search |
| `haszno stores texts list <storeId> [--q <text>] [--band all\|good\|ok\|bad\|none] [--sort name\|score-asc\|score-desc] [--page <n>]` | read | Products with SEO score, 25 per page |
| `haszno stores texts show <storeId> <productId>` | read | Live texts, what to improve, `textsVersion`, the replaced texts |
| `haszno stores texts save <storeId> <productId> …` | write (**live shop**) | Without `--yes` a preview with old and new texts |

```bash
haszno stores texts save 3 17 --seo-title "…" --description @new.txt          # preview: show it and ask the user first
haszno stores texts save 3 17 --seo-title "…" --description @new.txt --texts-version <v> --yes   # only after the yes
```

- Text options: `--description` (text, `@file` or `-`), `--seo-title`, `--seo-description`, `--clear-seo-title`, `--clear-seo-description`.
- `--yes` needs `--texts-version`: take it from the preview the owner saw. `texts_changed` means the shop changed: read and preview again.
- A missing figure is shown as missing, not as 0. A Google place of 0 means measured and not found.
- One product per save. Many products at once: the hosted tools in [Recipe 32](../recipes/32-improve-product-texts.md).

Exit codes: 0 done or preview, 1 API error or refused write, 2 bad value.

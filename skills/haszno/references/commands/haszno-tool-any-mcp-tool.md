## `haszno tool` — any MCP tool from the terminal _(CLI 0.35.0+)_

Calls a tool of the hosted server by its name, also one that has no command of its own and one that is newer than the CLI. Needs a shop token.

| Command | Type | Description |
|---|---|---|
| `haszno tool ls [word...]` | read | The tools this key can use, by name or by what they do |
| `haszno tool describe <name>` | read | Inputs, whether it writes, and whether it previews without `--yes` |
| `haszno tool <name> [field=value...] [--args <json\|@file\|->] [--yes]` | read or write | Calls it. `haszno_` in front of the name may be left out |

```bash
haszno tool ls stock --json
haszno tool describe haszno_credits --json
haszno tool haszno_shop_uptime --json
haszno tool haszno_packing_mark --args '{"orderIds":[1204],"packed":true}'          # preview: show it and ask the user first
haszno tool haszno_packing_mark --args '{"orderIds":[1204],"packed":true}' --yes    # only after the yes
```

- A tool that reads runs at once. A tool that writes runs only with `--yes`; `confirm=true` alone is not enough.
- Without `--yes` a tool that can preview shows the preview (`previewsWithoutYes` in `describe --json`). For any other nothing is called: `confirmation_required`.
- A tool that costs credits (most `haszno_market_*`) counts as a write here: without `--yes` it is not called and shows no price, with it the credits are spent at once. Say the price first: `haszno_market_usage` is free. The `haszno data` commands ask nothing at all.
- `--yes` gives no right that the key does not have, and what waits for the owner still waits for the owner.
- A command of its own (`haszno orders`, `haszno pack`, …) gives shorter answers: take that first.

Exit codes: 0 done or preview, 1 error or `--yes` missing, 2 unknown tool or bad input.

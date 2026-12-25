## `haszno products` — Own shop products

### `haszno products list [--all] [--json]`

List products. `--all` includes unlisted.

**JSON output fields:** `id`, `sku`, `name`, `listed`, `priceGross`, `costNet`,
`stock`, `current.marginPct`, `recommended.priceGross`, `marketMinGross`.

```bash
# Find loss-making products:
haszno products list --all --json \
  | jq '[.[] | select(.current.marginPct < 10) | {id,name,sku,marginPct:.current.marginPct}]'
```

---

### `haszno products update <id> [--price <gross>] [--market-min <gross>] [--market-shop <name>]`

Update market data or manual price override. **Write — prompts for confirmation.**

---

### `haszno products listing <id> --on|--off [--yes]`

List or unlist a product. **Write — prompts for confirmation.**

---

### `haszno products apply-prices [--ids <id,...>]`

Apply recommended prices. **Write — prompts for confirmation.**
Omit `--ids` to apply to all products.

---

### `haszno products price-plan` / `price-apply` / `price-status` — bulk pricing with a preview

The way to apply recommended prices with a shop token (`apply-prices` needs a legacy key).

```bash
haszno products price-plan --ids 12,34        # or --supplier 3,7; not both. Changes nothing, prints an operationId
haszno products price-apply <operationId> --yes   # applies exactly that preview, once
haszno products price-status <operationId>    # the result, also after a timeout
```

Show the user the old and new prices from the preview, ask, and wait for a clear yes to that preview. After a timeout run
`price-status`; do not apply again and do not make a new plan before you know the result.

---

### `haszno products show <id>` / `stats` / `impact [--days <n>]`

Read-only: one product in detail, the totals of the product dashboard, and the estimated extra profit from the
recommended prices (last 30 days by default). `impact` is an estimate: say so.

---

### `haszno products describe <id>`

Generate AI product description. **Write — prompts for confirmation.**
Prints the generated text.

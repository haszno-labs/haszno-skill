## `haszno rules` — Automation rules

### `haszno rules templates [--json]`

List built-in rule templates.

---

### `haszno rules list [--json]`

List all rules with status, trigger, conditions, actions. Works with an API key from CLI 0.21.0; creating, changing and running
rules does not.

---

### `haszno rules create --template <key> --name <n> [--disabled] [--yes]`

Create a rule from a template (keys: `haszno rules templates`). **Write — without `--yes` it only prints what it would create.**

### `haszno rules create --name <n> --trigger <t> --action <a> [--condition '<field> <op> <number>'] [--yes]`

An own rule, instead of `--template`. `--condition` and `--action` can be repeated. **Write — without `--yes` only a preview.**

- `--trigger`: `feed_import`, `market_price`, `manual`
- `--condition` fields: `stock`, `marginPct`, `priceGross`, `costNet`, `marketMinGross`, `supplierId`, `recommendedChange`; operators:
  `lt`, `lte`, `gt`, `gte`, `eq`, `neq`, `changed` (no number)
- `--action`: `propose_price` (with `--strategy quote|floor`, `--max-change-pct <n>`), `unlist`, `list`, `notify` (with `--text`)

```bash
haszno rules create --name "Margin guard <8%" --trigger market_price --condition 'marginPct lt 8' --action propose_price --strategy floor
```

---

### `haszno rules update <id>`

Update a rule with `--name`, `--trigger`, `--enable` or `--disable` (at least one). **Write — without `--yes` it only prints a preview.**

---

### `haszno rules delete <id>`

Delete a rule permanently. **Write — without `--yes` it only prints a preview.**

---

### `haszno rules run <id>`

Manually run a single rule. **Write — without `--yes` it only prints a preview.**
Prints `applied`, `skipped`, `errors`.

---

### `haszno rules run-all`

Run all enabled rules. **Write — without `--yes` it only prints a preview.**

---

### `haszno rules trigger <name>`

Fire a named event trigger. **Write — without `--yes` it only prints a preview.**

---

### `haszno rules runs [--limit <n>] [--json]`

Show rule execution log (default last 50 runs).

---

### `haszno rules automation`

Show automation kill switch state (`paused`).

---

### `haszno rules automation pause`

Pause automation (set `paused = true`). **Write — without `--yes` it only prints a preview.**

---

### `haszno rules automation resume`

Resume automation (set `paused = false`). **Write — without `--yes` it only prints a preview.**

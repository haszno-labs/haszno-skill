## Recipe 2: Find and fix loss-making products

With a shop token (hosted server, or `haszno login`) use the `haszno-pricing` skill: `haszno_catalog_list_products` with `view: "losing"`,
then the bulk price plan with its preview. The steps below are for the local server and the CLI with a legacy key.

### Step 1 — identify

```bash
# CLI: products below 10% margin
haszno products list --all --json \
  | jq '[.[] | select(.current.marginPct < 10) | {id,name,sku,margin: .current.marginPct,recommended: .recommended.priceGross}]'
```

MCP: call `haszno_products_list(all=true)`, filter client-side on `current.marginPct < settings.minMarginPct`.

### Step 2 — present to user

Show a table: `name | SKU | current margin% | recommended price | market minimum`.
Never auto-fix. Ask: "Apply recommended prices to these N products?"

### Step 3 — apply (if user approves)

For direct edits only with an already authorized legacy connection, never
to bypass a pending proposal. With a shop token stop this recipe here: the price plan of the `haszno-pricing` skill is the way.
Do not switch credentials or submit proposals instead. A separate proposal
request needs a new preview and confirmation; only the owner approves in the UI.
For authorized direct edits, check
`haszno_automation_get`, `haszno_get_shop_settings` (`automationPaused`) or `haszno rules automation --json` immediately before
writing. Stop unless the value is explicitly false. Never go below `recommended.floorGross`.

**MCP:**
```
haszno_products_apply_prices(ids=[1, 2, 3], confirm=true)
```

**CLI:**
```bash
haszno products apply-prices --ids 1,2,3
# CLI will prompt: "Apply recommended prices to 3 products? [y/N]"
```

### Step 4 — verify

Re-run `haszno_products_list` for the same ids and confirm margins improved.

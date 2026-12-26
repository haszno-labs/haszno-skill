## Recipe 5: Create a margin-guard automation rule

Goal: after each market-price refresh, propose a higher price for products whose margin is below 8%.

Hosted server: `haszno_catalog_create_rule`, `haszno_catalog_list_rules` and `haszno_catalog_run_rule` take the same values. There this rule is
**saved at once, without a preview**: `haszno_catalog_create_rule` previews only rules that list or unlist products. Show the owner the
trigger, condition and action, and get the yes before the call.

### Step 1 — browse templates

**MCP:** `haszno_rules_list_templates`
**CLI:** `haszno rules templates --json`

The closest template is `veszteseg_riasztas`: after a supplier feed import it alerts on loss-making products and
proposes the floor price. For another limit, such as 8%, create the rule as below.

The floor price comes from the shop's own `minMarginPct`, not from the rule's limit. Read the account settings
first and use this rule only when `minMarginPct` is at least the limit (here 8); with a lower setting the
proposal could lower a price.

### Step 2 — create rule

**MCP:**
```
haszno_rules_create(
  name="Margin guard <8%",
  trigger="market_price",
  conditions=[{ field: "marginPct", op: "lt", value: 8 }],
  actions=[{ type: "propose_price", params: { strategy: "floor", maxChangePct: null } }],
  confirm=true
)
```

**CLI** (without `--yes` a preview; add it after the user's explicit yes):
```bash
haszno rules create --name "Margin guard <8%" --trigger market_price \
  --condition 'marginPct lt 8' --action propose_price --strategy floor
```

If the shop approves proposals automatically, the new prices go live during the run. Tell the owner before you create the rule.

### Step 3 — verify

**MCP:** `haszno_rules_list` — confirm the new rule appears with `enabled: true`.

### Step 4 — test-run (optional)

**MCP:** `haszno_rules_run(id=<newRuleId>, confirm=true)`
**CLI:** `haszno rules run <id>` only prints a preview; add `--yes` after approval to run it.

Then `haszno_proposals_list(status="pending")` to see what it generated.

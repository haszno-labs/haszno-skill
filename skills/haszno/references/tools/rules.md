## Rules (`haszno_rules_*`) _(legacy key)_

> Rules and automation management require a legacy API key. Per-shop Bearer tokens
> cannot reach the `/api/rules/*` endpoints — they are behind the HTTP Basic wall.

### `haszno_rules_list_templates` _(read-only)_

List built-in rule templates (starting points for new rules).

**Returns:** array of `RuleTemplate` with `key`, `name`, `description`.

---

### `haszno_rules_list` _(read-only)_

List all rules.

**Returns:** array of `Rule` with `id`, `name`, `enabled`, `trigger`,
`conditions` (`[{ field, op, value }]`), `actions` (`[{ type, params }]`), `template`.

---

### `haszno_rules_create` _(write — confirm required)_

Create a new rule.

**Parameters:**
- `name` _(string)_
- `trigger` _(string)_ — e.g. `"feed_import"`, `"market_price"` or `"manual"`; the demand templates use `"watch"`; no event fires any other name
- `conditions` _(RuleCondition[])_
- `actions` _(RuleAction[])_
- `template` _(optional string)_
- `confirm` _(boolean, must be `true`)_

---

### `haszno_rules_update` _(write — confirm required)_

Update an existing rule.

**Parameters:**
- `id` _(integer)_
- Partial rule fields (`name`, `enabled`, `conditions`, `actions`, …)
- `confirm` _(boolean, must be `true`)_

---

### `haszno_rules_delete` _(write — destructiveHint — confirm required)_

Delete a rule permanently.

**Parameters:**
- `id` _(integer)_
- `confirm` _(boolean, must be `true`)_

---

### `haszno_rules_run` _(write — confirm required)_

Manually trigger a single rule.

**Parameters:**
- `id` _(integer)_
- `confirm` _(boolean, must be `true`)_

**Returns:** `RunResult` with `applied`, `skipped`, `errors`.

---

### `haszno_rules_run_all` _(write — confirm required)_

Run all enabled rules, whatever their trigger. They can change listings and create price proposals.

**Parameters:**
- `confirm` _(boolean, must be `true`)_

---

### `haszno_rules_trigger` _(write — confirm required)_

Fire a named event trigger (runs all rules subscribed to that trigger).

**Parameters:**
- `trigger` _(string)_ — `"feed_import"`, `"market_price"` or `"manual"`
- `confirm` _(boolean, must be `true`)_

---

### `haszno_rules_list_runs` _(read-only)_

Rule execution log.

**Parameters:**
- `limit` _(optional integer, default 20)_

**Returns:** array of `RuleRun` with `id`, `ruleId`, `ruleName`, `status`, `appliedCount`, `createdAt`.

---

### `haszno_automation_get` _(read-only)_

Get the automation kill switch state.

**Returns:** `{ paused: boolean, autoApprove?: boolean }`. Stop bulk writes unless `paused` is explicitly false.

---

### `haszno_automation_set` _(write — idempotentHint — confirm required)_

Pause or resume the automation engine.

**Parameters:**
- `paused` _(boolean)_
- `confirm` _(boolean, must be `true`)_

## Recipe 3: Review price proposals for the owner

### Step 1 — list pending proposals

This review is read-only. It does not require automation to be running.

**MCP:** `haszno_catalog_list_proposals` with `status` `pending` (hosted), `haszno_proposals_list(status="pending")` (local)
**CLI:** `haszno proposals list --status pending --json`

Compute and show:
- Count
- Average price change (Ft and %)
- Largest individual increase / decrease
- Any proposal that would push margin below `minMarginPct`

### Step 2 — hand off to the owner

Send the owner to https://haszno.com/app/jovahagyas to decide. Never approve
proposals or promotions as an agent, even after a chat confirmation. Do not
switch credentials, call a generic write endpoint or apply the prices directly.

### Step 3 — verify on request

Read the proposal statuses again. Report only confirmed outcomes; an item
disappearing from the pending list alone does not prove approval.

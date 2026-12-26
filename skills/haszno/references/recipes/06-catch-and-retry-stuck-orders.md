## Recipe 6: Catch and retry stuck orders

### Step 1 — find stuck orders

**MCP:** `haszno_list_orders` with `status` `error` (hosted), `haszno_orders_list` (local)
**CLI:** `haszno orders list --json | jq '[.[] | select(.status == "error")]'`

### Step 2 — find the reason

Hosted: `haszno_order_diagnostics_skill`, then `haszno_get_order`. Show the events of the order to the user.

### Step 3 — only after the user's yes to that order

Ask the user first, for each order by its number. „Küldd el újra” in the request is not that yes: show the reason of the failure,
the items and the total (`haszno_forward_order` without `confirm`), and end your turn.

- Send it to the supplier again: `haszno_forward_order` with `confirm: true` (hosted). It is a purchase.
- The supplier already shipped it: `haszno_ship_order` with `confirm: true` (hosted, only from `forwarded`), or
  `haszno orders ship <id>`. It cannot be undone.

After a timeout read the order first. Orders that wait too long at the supplier: [Recipe 34](34-late-dispatches.md).

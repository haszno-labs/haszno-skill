## Recipe 34: Late dispatches

For „mely rendelések késnek?”, „nem adta fel a beszállító”, "late orders". Read first, then ask. Returns, warranty and
unpaid parcels: `haszno-orders` skill.

1. `haszno_list_dispatch_delay_alerts` (`status`: `open`, `resolved`, `all`), `haszno orders late --json` (CLI 0.25.0+,
   `--all` for closed ones too), or in a chat connector `haszno_api_call` with `GET /api/orders/dispatch-delay/alerts`.
   Each row: `orderId`, `externalId`, `supplierName`, `forwardedAt`, `deadlineHours`.
   An empty list means no alert, not that every parcel left: orders not yet forwarded are not here.
2. Orders that never reached the supplier: `haszno_list_orders` with `status` `error`, and `haszno_list_pending_orders`.
3. One order in detail: `haszno_get_order`. Forwarding errors: read `haszno_order_diagnostics_skill` first.
4. Show the list oldest first: order number, supplier, hours late. No customer data unless asked.
5. Possible next steps, ask the user first, for each order by its number:
   - The owner asks the supplier. Draft the message; do not send it.
   - The parcel did leave: `haszno_ship_order` with `confirm: true`. It cannot be undone.
   - Handled: `haszno_resolve_dispatch_delay_alert` with `alertId`. It closes only the alert and asks nothing back.
   - An order in `error`: `haszno_forward_order` with `confirm: true` sends it again and is a purchase.

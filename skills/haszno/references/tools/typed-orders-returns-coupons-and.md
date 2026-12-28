## Typed orders, returns, coupons, and shop settings _(hosted, shop token)_

The tool's own schema is the reference for every parameter; this page holds what is easy to get wrong. A write marked
**confirm** returns a preview without `confirm: true`: show it, ask the user first, then repeat with `confirm: true`.
Lists page the same way: `next` is the ready call for the following page (`null`: the end), `limit` sets the size, and `fields` names the
only fields you want back. How the work goes: `haszno-orders` skill.

### Orders

| Tool | Parameters | Note |
|---|---|---|
| `haszno_list_orders` | `from?`, `to?` (`YYYY-MM-DD`), `status?`, `cats?`, `orderId?`, `limit?` (100), `fields?` | Newest first; `total` counts every match |
| `haszno_get_order` | `orderId`, `fields?` | Any one order, with note, invoice, shipment and tracking |
| `haszno_list_pending_orders` | none | Orders held by the approval threshold |
| `haszno_approve_order` | `orderId` | **confirm.** Sends the order to the supplier: a purchase |
| `haszno_reject_order` | `orderId` | **confirm.** The order is not fulfilled |
| `haszno_forward_order` | `orderId` | **confirm.** Sends an order in `received` or `error` again: a purchase |
| `haszno_cancel_order` | `orderId` | **confirm.** Restores stock, may e-mail the customer |
| `haszno_ship_order` | `orderId` | **confirm.** Only from `forwarded`; cannot be undone; takes no tracking number |
| `haszno_create_order_shipping_label` | `orderId` | **confirm.** The shop's own carrier account, may be charged; `mockMode: true` is practice |
| `haszno_create_order_invoice` | `orderId` | **confirm.** A legal document, cannot be withdrawn here; `mockMode: true` is practice |
| `haszno_set_order_note` | `orderId`, `note`, `replace?` | **confirm.** Internal; adds a line, `replace: true` overwrites |
| `haszno_list_unpaid_cod` | `minDays?`, `runId?` | Read only. An order without an uploaded courier statement counts as unpaid |
| `haszno_mark_order_cod_refused` | `orderId` | **confirm.** Counts in later cash-on-delivery risk checks |
| `haszno_list_approvals` | none | Everything that waits for the owner, in one answer; cannot approve |
| `haszno_get_approval_threshold` | none | `manualApprovalThresholdGross`, `null` = off |
| `haszno_set_approval_threshold` | `manualApprovalThresholdGross` | **confirm** for a higher number or `null`; lower runs at once |
| `haszno_list_dispatch_delay_alerts` | `status?` (`open`, `resolved`, `all`) | [Recipe 34](../recipes/34-late-dispatches.md) |
| `haszno_resolve_dispatch_delay_alert` | `alertId` | Runs at once; closes only the alert |

### How the shops do

| Tool | Parameters | Note |
|---|---|---|
| `haszno_today` | none | At most 5 to-dos over every store, most urgent first. `calm: true` only when nothing waits and everything answered; `notChecked` is unknown, not empty. `note` says what else it cannot tell, such as packages no vulnerability database knows |
| `haszno_stores_overview` | `period?` (`7`, `30`, `90`, `365`) | Every connected store in one answer, with `yearEarlier`. [Recipe 31](../recipes/31-how-are-my-shops-doing.md) |
| `haszno_get_store_stats` | `connectionId`, `period?` | One store: days, top products, Google places |
| `haszno_store_diagnose` | `connectionId?`, `period?` (`7`, `30`) | Why one store changed: `findings` are facts, `mayMean` only a possible cause |
| `haszno_compare_sales` | `days?` (1–180) | Two equal periods, from orders Haszno holds |
| `haszno_get_daily_report` | `day?` (`YYYY-MM-DD`) | The newest report without `day` |

### Returns, warranty, coupons

| Tool | Parameters | Note |
|---|---|---|
| `haszno_list_returns`, `haszno_get_return` | `limit?`, `offset?` / `id` | `pending` waits for a decision; then `approved`, `label_sent`, `returned`, `refunded`, or `rejected` |
| `haszno_decide_return` | `returnId`, `decision` (`approve`, `reject`, `received`), `reason?`, `labelUrl?` | **confirm.** The buyer sees it, no undo. A refund is recorded by the owner |
| `haszno_list_warranty_claims`, `haszno_get_warranty_claim` | `orderId?`, `status?` (`nyitott`, `beszallitonal`, `lezarva`, `elutasitva`) / `id` | Read only |
| `haszno_list_coupons` | none | |
| `haszno_create_coupon` | `code`, `type` (`percent`, `fixed`), `value`, `minBasketGross?`, `usageLimit?`, `expiresAt?` | **confirm** |
| `haszno_update_coupon` | `id`, then `active?`, `usageLimit?`, `expiresAt?` | `active: false` alone runs at once, anything else is **confirm** |
| `haszno_delete_coupon` | `id` | **confirm.** Permanent |

### Settings

| Tool | Parameters | Note |
|---|---|---|
| `haszno_list_shop_connections` | none | The `connectionId` of each store |
| `haszno_update_shop_settings` | `undercutPct?`, `minMarginPct?`, `vatPct?`, `shippingMarkets?` | **confirm.** Reprices the whole shop |
| `haszno_get_shipping_rules` | `connectionId` | |
| `haszno_set_shipping_rules` | `connectionId`, `freeShippingThresholdFt?`, `weightBands?`, `carrierPrices?`, `defaultFeeFt?` | **confirm.** Replaces everything: a field you leave out is emptied |
| `haszno_get_notification_prefs`, `haszno_update_notification_prefs` | none / the categories to change | **confirm** to switch a category off |

### `haszno_get_shop_settings` _(read-only)_

**Returns:** `undercutPct`, `minMarginPct`, `vatPct`, `shippingMarkets`, `automationPaused`. Stop bulk price writes unless `automationPaused` is exactly `false`.

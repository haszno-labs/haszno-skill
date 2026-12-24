## Typed orders, returns, coupons, and shop settings _(shop token)_

These tools call the new orders/settings API layer. They work with a per-shop Bearer
token (`haszno_` prefix) and do NOT require a legacy key.

> Returns/warranty **write** operations (approve, refund) require `x-admin-token` and are
> not exposed here — those are platform-admin actions.

---

### `haszno_list_orders` _(read-only)_

Browse recent orders. Returns up to 50, truncated.

**Parameters:**
- `status` _(string, optional)_ — `received | forwarded | shipped | error | cancelled | rejected | pending_approval`
- `cats` _(string, optional)_ — comma-separated supplier category keys

**Returns:** `{ orders, total, truncated }`
Each order includes: `id, externalId, customerName, customerEmail, address, status,
supplierOrderId, trackingNumber, totalGross, paymentMethod, codRisk, createdAt,
forwardingStartedAt, items[{name, sku, qty, priceGross}]`.

---

### `haszno_ship_order` _(write)_

Mark an order as shipped. Idempotent.

**Parameters:** `id` _(integer)_, `trackingNumber` _(string, optional)_

---

### `haszno_approve_order` _(write — confirm required)_

Approve a `pending_approval` order and forward it to the supplier.
Triggers stock reservation and supplier notification. Confirm-risk.

**Parameters:** `id` _(integer)_, `confirm` _(boolean — must be `true`)_

---

### `haszno_reject_order` _(write — confirm required)_

Reject a `pending_approval` order and notify the customer. Confirm-risk.

**Parameters:** `id` _(integer)_, `reason` _(string, optional)_, `confirm` _(boolean — must be `true`)_

---

### `haszno_cancel_order` _(write — confirm required)_

Cancel an order. May e-mail the customer. Confirm-risk.

**Parameters:** `id` _(integer)_, `reason` _(string, optional)_, `confirm` _(boolean — must be `true`)_

---

### `haszno_get_approval_threshold` _(read-only)_

Read the per-shop manual-approval threshold (orders above this amount are held as `pending_approval`).

**Returns:** `{ thresholdGross: number | null }`

---

### `haszno_set_approval_threshold` _(write)_

Set or clear the manual-approval threshold.

**Parameters:** `thresholdGross` _(number | null)_

---

### `haszno_list_returns` _(read-only)_

List return/withdrawal requests for this shop. Returns up to 50.

**Returns:** `{ returns, total, truncated }`
Each return: `id, orderId, type, status, reason, createdAt`.

---

### `haszno_get_return` _(read-only)_

Get a single return/withdrawal request.

**Parameters:** `id` _(integer)_

---

### `haszno_list_warranty_claims` _(read-only)_

List warranty/guarantee claims for this shop. Returns up to 50.

**Returns:** `{ claims, total, truncated }`

---

### `haszno_get_warranty_claim` _(read-only)_

Get a single warranty/guarantee claim.

**Parameters:** `id` _(integer)_

---

### `haszno_list_coupons` _(read-only)_

List coupons for this shop.

**Returns:** `{ coupons }` — each with `id, code, discountType, discountValue, active, usageLimit, usageCount, expiresAt`.

---

### `haszno_create_coupon` _(write)_

Create a new coupon.

**Parameters:** `code`, `discountType` (`percent | fixed`), `discountValue`, `usageLimit?`, `expiresAt?`, `active?`

---

### `haszno_update_coupon` _(write)_

Update a coupon's `active`, `usageLimit`, or `expiresAt`.

**Parameters:** `id` _(integer)_, then any subset of `active`, `usageLimit`, `expiresAt`.

---

### `haszno_delete_coupon` _(write — confirm required)_

Delete a coupon permanently. Confirm-risk.

**Parameters:** `id` _(integer)_, `confirm` _(boolean — must be `true`)_

---

### `haszno_get_shop_settings` _(read-only)_

Read pricing rules and shipping markets for this shop.

**Returns:** `{ pricingRules, shippingMarkets, automationPaused, … }`. Stop bulk price writes unless `automationPaused` is exactly `false`.

---

### `haszno_update_shop_settings` _(write)_

Write pricing rules and/or shipping markets.

**Parameters:** any subset of `pricingRules`, `shippingMarkets`.

---

### `haszno_get_notification_prefs` _(read-only)_

Read e-mail notification preferences.

---

### `haszno_update_notification_prefs` _(write)_

Update e-mail notification preferences.

---

### `haszno_list_shop_connections` _(read-only)_

List webshop connections for this shop. Used to discover IDs for shipping rules.

---

### `haszno_get_shipping_rules` _(read-only)_

Get shipping-fee rules for a specific shop connection.

**Parameters:** `connectionId` _(integer)_

---

### `haszno_set_shipping_rules` _(write)_

Replace shipping-fee rules for a specific shop connection.

**Parameters:** `connectionId` _(integer)_, `rules` _(array)_

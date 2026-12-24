## Account & settings (`haszno_account_*`) _(legacy key)_

> These tools call session-gated or legacy-key-only endpoints on haszno.com.
> Per-shop Bearer tokens (`haszno_` prefix) **cannot** reach them — they return 403
> or fall through to a Basic-auth gate. Use a legacy key or the web UI for these.

### `haszno_account_get_stats` _(read-only — legacy key)_

Dashboard summary.

**Returns:**
```json
{
  "products": 42,
  "losing": 3,
  "overMarket": 1,
  "toFix": 4,
  "orders": 12
}
```

Fields:
- `losing` — products whose current price yields a margin below `minMarginPct`
- `overMarket` — products priced above the market minimum (losing sales)
- `toFix` — `losing + overMarket`

---

### `haszno_account_get_impact` _(read-only — legacy key)_

Profit impact of pricing automation.

**Parameters:**
- `days` _(optional, default 30)_ — look-back window

**Returns:**
```json
{
  "days": 30,
  "extraProfit": 45200,
  "baseline": 320000,
  "pctGain": 14.1,
  "orders": 18,
  "autoForwardedOrders": 15
}
```

---

### `haszno_account_get_settings` _(read-only — legacy key)_

Current pricing rules (singleton row).

**Returns:**
```json
{
  "id": 1,
  "undercutPct": 1,
  "minMarginPct": 10,
  "vatPct": 27,
  "automationPaused": false
}
```

---

### `haszno_account_update_settings` _(write — confirm required — legacy key)_

Update pricing rules.

**Parameters:**
- `undercutPct` _(integer 0–50)_ — % to undercut market minimum
- `minMarginPct` _(integer 0–90)_ — minimum net margin the engine maintains
- `vatPct` _(integer 0–50)_ — VAT rate for all margin calculations
- `confirm` _(boolean, must be `true`)_

---

### `haszno_account_list_suppliers` _(read-only — legacy key)_

List the shop's own configured suppliers (not the network).

**Returns:** array of `Supplier` objects with `id`, `name`, `orderMode`, `network`, `category`, `country`.

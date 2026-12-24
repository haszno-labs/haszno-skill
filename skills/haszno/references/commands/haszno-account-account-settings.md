## `haszno account` — Account & settings

### `haszno account stats [--json]`

Dashboard summary: products, losing, overMarket, toFix, orders.

```
$ haszno account stats
Products: 42  Losing: 3  Over market: 1  To fix: 4  Orders: 12
```

---

### `haszno account impact [--days <n>] [--json]`

Profit impact of pricing automation.

```
$ haszno account impact --days 30
Extra profit (30d): 45 200 Ft  |  Gain: +14.1%  |  Orders: 18 (15 auto-forwarded)
```

---

### `haszno account settings [--json]`

Show current pricing rules and `automationPaused`. Works with an API key from CLI 0.21.0.

---

### `haszno account settings update --undercut-pct <n> --min-margin-pct <n> --vat-pct <n>`

Update pricing rules. **Write — prompts for confirmation.**

**Flags:**
- `--undercut-pct <pct>` — undercutPct (0–50)
- `--min-margin-pct <pct>` — minMarginPct (0–90)
- `--vat-pct <pct>` — vatPct (0–50)

---

### `haszno account suppliers [--json]`

List own configured suppliers.

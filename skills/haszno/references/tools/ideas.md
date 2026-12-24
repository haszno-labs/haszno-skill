## Ideas (`haszno_ideas_*`) _(legacy key)_

### `haszno_ideas_list` _(read-only)_

AI product idea shortlist — products from the network catalogue scored by trend + margin.

**Returns:** `Recommendations`:
```json
{
  "anchor": "hu",
  "geo": "HU",
  "items": [
    {
      "id": 1, "sku": "ABC-123", "name": "...",
      "costNet": 3500, "stock": 10, "supplierName": "...",
      "recommended": { "priceGross": 8500, "marginNet": 1200, "marginPct": 16.1 },
      "trendScore": 0.87
    }
  ]
}
```

---

### `haszno_ideas_fill_keywords` _(write — confirm required)_

Fill missing trend keywords for products via AI (batch job).

**Parameters:**
- `confirm` _(boolean, must be `true`)_

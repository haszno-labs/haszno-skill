## Feeds (`haszno_feeds_*`) _(legacy key)_

### `haszno_feeds_import_supplier` _(write — confirm required)_

Import a supplier's product feed (CSV or XML).

**Parameters:**
- `supplierId` _(integer)_
- `format` _(`"csv"` | `"xml"`)_
- `content` _(string)_ — raw file content
- `confirm` _(boolean, must be `true`)_

**Returns:** `{ created: number, updated: number, total: number }`

---

### `haszno_feeds_import_market` _(write — confirm required)_

Import market competitor prices (CSV format).

**Parameters:**
- `content` _(string)_ — raw file content
- `confirm` _(boolean, must be `true`)_

**Returns:** `{ matched: number, total: number }`

## Blog / market insights (`haszno_blog_latest`) _(legacy key)_

### `haszno_blog_latest` _(read-only — legacy key)_

Fetch the latest published market insight blog post(s). Data is anonymised aggregate from >= 5 shops.

**Parameters:**
- `period` _(`"het" | "honap"`, optional)_ — weekly or monthly posts
- `limit` _(integer 1–10, optional, default 1)_

**Returns:** `{ posts: BlogPost[], total: number }`

Each `BlogPost`: `id, slug, period, periodStart, periodEnd, title, summary, bodyMd, data, publishedAt, status, createdAt`

`data` may include: `rankedCategories: [{category, score}]`, `rankedProducts: [{name, score}]`, `shopsCount`

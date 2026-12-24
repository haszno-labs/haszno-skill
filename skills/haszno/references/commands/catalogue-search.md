## Catalogue search (`haszno catalogue`)

### `haszno catalogue search`

Search the partner product catalogue. Works with an API key from CLI 0.21.0. For agents add
`--fields id,name,wholesaleNet,rrpGross,marginPct,stock,total`: the full answer also lists every filter.

```bash
haszno catalogue search [--q <szöveg>] [--cats <keys>] [--partner <id>]
                         [--min-margin <pct>] [--max-price <ft>] [--min-price <ft>]
                         [--in-stock] [--country <kód>]
                         [--sort margin_desc|price_asc|price_desc|name_asc]
                         [--page <n>] [--page-size <n>]
                         [--json]
```

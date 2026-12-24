## Network suppliers (no typed command)

The CLI has no `catalog` command. Search partner products with `haszno catalogue search`; read suppliers
through the generic API client:

```bash
haszno api get /network/suppliers --json
haszno api get /network/suppliers/3/products --json \
  | jq '[.[] | select(.potentialMargin.marginPct > 15) | {sku,name,marginPct:.potentialMargin.marginPct}]'
haszno api get /network/supplier-view/3 --json   # aggregated only, no individual shop margins
```

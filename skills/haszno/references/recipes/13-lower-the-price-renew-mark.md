## Recipe 13: Lower the price / renew / mark sold

Three common post-publishing tasks.

### Lower the price

```
MCP:  haszno_shop_update_ad(id=<id>, priceGross=<new_price>, confirm=true)
CLI:  haszno shop edit <id> --price <new_price>   # runs at once, no confirmation question
```

### Renew (bump to top)

```
MCP:  haszno_shop_renew_ad(id=<id>, confirm=true)
CLI:  haszno shop renew <id>
```

### Mark sold (without a Haszno reservation)

```
MCP:  haszno_shop_mark_sold(id=<id>, soldPriceGross=<Ft or omit>, confirm=true)
CLI:  haszno shop sold <id> [--price <Ft>]
```

### What to tell the user

Lower price: "Ár módosítva: [old] Ft → [new] Ft."

Renew: "Hirdetés megújítva — visszakerült az elejére."

Mark sold: "Hirdetés 'eladva' státuszba állítva."

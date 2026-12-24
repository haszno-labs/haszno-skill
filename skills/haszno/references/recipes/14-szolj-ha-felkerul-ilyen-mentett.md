## Recipe 14: "Szólj, ha felkerül ilyen" — mentett keresés és árfigyelő

### Mentett keresés (értesítő, ha új hirdetés illik a szűrőre)

```
MCP:
1. haszno_shop_save_search(
     name="Túrakerékpár <50 000 Ft",
     filters={ q:"túrakerékpár", max:50000, cond:"hasznalt" },
     alertEnabled=true      # e-mail értesítőt küld, ha új hirdetés jelenik meg
   )
   → { id: 7, name: "Túrakerékpár <50 000 Ft", alertEnabled: true, createdAt: ... }

2. Lista:
   haszno_shop_list_saved_searches()
   → tömb SavedSearch-ekkel

3. Törlés (ha már nem kell):
   haszno_shop_delete_saved_search(id=7)
   → { ok: true }
```

```bash
# CLI:
haszno shop saved-search add --name "Túrakerékpár <50 000 Ft" \
  --query "túrakerékpár" --max-price 50000 --condition hasznalt

haszno shop saved-search list --json

haszno shop saved-search remove 7
```

### Árfigyelő egy konkrét hirdetésnél

```
MCP:
haszno_shop_watch_price(adId=42, watch=true)
   → { watched: true }
   # E-mail értesítő, ha az ár csökken

# Leiratkozás:
haszno_shop_watch_price(adId=42, watch=false)
   → { watched: false }
```

```bash
haszno shop watch 42
haszno shop unwatch 42
```

### Mit mondj a felhasználónak

> "Elmentettem a keresést. Ha felkerül ilyen hirdetés, e-mailben értesítelek."

## Recipe 16: Tömeges hirdetésfeladás könyvtárból vagy CSV-ből

### Könyvtár-mód (AI-javaslat képekből)

Minden alkönyvtár = egy hirdetés képei.

```
Mappa-struktúra:
  termekek/
    billy-konyvespolc/
      foto1.jpg
      foto2.jpg
    samsung-monitor/
      foto1.jpg
```

```bash
# Előnézet (nem ad fel):
haszno shop post-bulk ./termekek --from-photos --dry-run

# Éles, csak a felhasználó kifejezett jóváhagyása után (minden alkönyvtárból egyet felad):
haszno shop post-bulk ./termekek --from-photos --yes
```

### CSV-mód

**Kötelező CSV-oszlopok:** `title, category, condition, county, city, contact_name, contact_email`

**Opcionális:** `subcategory, price, negotiable, description, contact_phone, show_phone, images`

```bash
# Előnézet:
haszno shop post-bulk ads.csv --dry-run

# Éles, csak jóváhagyás után:
haszno shop post-bulk ads.csv --yes
```

**Aranyszabályok:**
- Mindig futtasd `--dry-run` előbb — mutasd meg az előnézeti táblát a felhasználónak.
- Az első hibánál megáll és jelenti a hiba okát.
- A `--yes` csak akkor kerülhet a parancsba, ha a felhasználó az előnézetet látta, és kifejezetten jóváhagyta.

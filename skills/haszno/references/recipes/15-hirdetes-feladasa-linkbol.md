## Recipe 15: Hirdetés feladása linkből

Goal: a felhasználó beküld egy URL-t (pl. egy másik hirdetési oldal hirdetése),
és Hasznóra akarja feladni.

```
MCP:
1. haszno_shop_import_from_url(url="https://masikoldal.hu/ajanlat/12345")
   → { title: "Nokia 3310", description: "...", price: 3500,
       images: [...], parsed: { condition: "hasznalt" } }
   Ez az eszköz SOHA NEM ad fel hirdetést — csak az adatokat nyeri ki.

2. Mutasd meg a kinyert adatokat a felhasználónak:
   "Ezt találtam: [title], ár: [price] Ft, [leírás részlet].
    Feladjuk így Hasznóra?"

3. Ha a felhasználó igent mond, kérd be a hiányzó kötelező mezőket:
   county, city, contactName, contactEmail, category (ha nem sikerült kinyerni).

4. haszno_shop_create_ad(
     title=..., priceGross=..., description=..., images=[...],
     category=..., condition="hasznalt",
     county=..., city=...,
     contactName=..., contactEmail=...,
     negotiable=false, showPhone=false, resellable=false, partnerCommissionPct=0,
     confirm=true      # a teljes hirdetés jóváhagyása után
   )
```

```bash
# CLI — csak kinyerés:
haszno shop import-url "https://masikoldal.hu/ajanlat/12345"

# Kinyerés + feladás (megerősítést kér):
haszno shop import-url "https://masikoldal.hu/ajanlat/12345" --post
```

**Figyelmeztetés:** a Facebook-os URL-eket a szerver visszautasítja (bejelentkezési fal).

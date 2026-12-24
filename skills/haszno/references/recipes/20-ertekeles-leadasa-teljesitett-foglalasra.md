## Recipe 20: Értékelés leadása teljesített foglalásra

Goal: a foglalás teljesítése után vevő és/vagy eladó értékelést hagy egymásnak.

```
MCP:
haszno_shop_review(id=7, rating=5, comment="Gyors, pontos, barátságos!", confirm=true)
→ { review: { id, reservationId, role:"buyer"|"seller", rating, comment, createdAt } }

ARANYSZABÁLYOK:
- Mindig mutasd meg a csillagszámot és a megjegyzést a felhasználónak,
  és kérj megerősítést — az értékelés végleges és nyilvános.
- 409 hiba: a foglalás még nincs "teljesitve", vagy már adott értékelést.
- Csak "teljesitve" státuszú foglalásra lehet értékelni.
```

```bash
# CLI:
haszno shop reservation review 7 --rating 5 --comment "Gyors, pontos, barátságos!"
```

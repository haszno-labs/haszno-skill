## Recipe 19: Válasz érdeklődőnek (eladóként)

Goal: az eladó válaszol egy vevő által küldött érdeklődésre (inquiry).

```
MCP:
1. haszno_shop_list_inquiries()
   → { items: [ { id, adId, adTitle, senderName, message, readAt, createdAt } ] }

2. haszno_shop_reply_inquiry(id=3, message="Igen, még elérhető! Pest déli részén.", confirm=true)   # a szöveg jóváhagyása után
   → { reply: { id, inquiryId, message, createdAt } }

ARANYSZABÁLYOK:
- Minden érdeklődés legfeljebb egy válasz kaphat (409, ha már válaszolt).
- Soha ne tedd bele a felhasználó telefonszámát vagy e-mail-ét a válasz szövegébe
  anélkül, hogy megkérdezted volna.
```

```bash
# CLI (a válasz azonnal elmegy, előbb jóváhagyás):
haszno shop inquiries --json
haszno shop inquiry reply 3 --message "Igen, még elérhető! Pest déli részén."
```

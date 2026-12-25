## Recipe 18: Üzenetküldés a foglaláson

Goal: vevő és eladó szöveges üzeneteket váltanak egy foglaláson belül.

```
MCP:
1. haszno_shop_list_messages(id=7)
   → { items: [ { id, author:"buyer"|"seller", body, createdAt } ] }

2. haszno_shop_send_message(id=7, body="Mikor tudod elhozni?", confirm=true)   # a szöveg jóváhagyása után
   → { message: { id, author, body, createdAt } }

ARANYSZABÁLY: soha ne tedd bele a felhasználó telefonszámát vagy e-mail-
ét az üzenet szövegébe az ő nevében anélkül, hogy megkérdezted volna.
```

```bash
# CLI (az üzenet azonnal elmegy, előbb jóváhagyás):
haszno shop reservation messages 7
haszno shop reservation message 7 --text "Mikor tudod elhozni?"
```

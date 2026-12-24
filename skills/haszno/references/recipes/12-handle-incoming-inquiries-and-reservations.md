## Recipe 12: Handle incoming inquiries and reservations as a seller

Goal: a seller checks new messages and reservation requests, then accepts or declines them.

### MCP sequence

```
1. haszno_shop_list_inquiries
   → show each: adTitle, senderName, message, createdAt
   Seller can reply with `haszno_shop_reply_inquiry(id=<id>, message='...')`; each inquiry allows at most one reply.

2. haszno_shop_list_reservations(role="seller", status="fuggoben")
   → list pending reservation requests

3. For each reservation, show: ad.title, buyerName, message, offerPriceGross, createdAt

4. User says "accept #3":
   Tell user: "Elfogadom a foglalást — a vevő megkapja az elérhetőségeidet.
   Határidő: nov. 20. 18:00. Megerősítesz?"

5. After user confirms:
   haszno_shop_respond_reservation(id=3, action="accept")
   — the server automatically sets heldUntil to 48 hours from now
   → { reservation: { id:3, status:"elfogadva", heldUntil:... } }

6. User says "decline #5":
   haszno_shop_respond_reservation(id=5, action="decline", confirm=true)

7. After handover — mark complete:
   haszno_shop_complete_reservation(id=3, soldPriceGross=220000, confirm=true)
   → ad status becomes "eladva"; other open reservations → "elutasítva"
```

### CLI equivalent

```bash
haszno shop inquiries --json

haszno shop reservations --as seller --json | jq '.[] | select(.status=="fuggoben")'

haszno shop reservation accept 3 --held-until "2026-11-20T18:00:00Z"

haszno shop reservation decline 5

haszno shop reservation complete 3 --price 220000
```

### What to tell the user

After `accept`: "Elfogadva. A vevő megkapta az elérhetőségeidet. Miután átadtad,
jelöld teljesítettnek."

After `complete`: "Teljesítve. A hirdetés 'eladva' státuszba került, az összes többi
foglalást automatikusan visszautasítottuk."

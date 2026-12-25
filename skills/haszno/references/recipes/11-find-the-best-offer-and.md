## Recipe 11: Find the best offer and reserve it

Goal: search for a specific item, compare offers, and send a reservation to the seller.

### MCP sequence

```
1. haszno_shop_search_ads(q="iPhone 14 Pro", condition="ujszerű",
                           maxPrice=250000)
   → list of ads; show to user: id, title, priceGross, reserved, county

2. User picks an ad (or asks to see details):
   haszno_shop_get_ad(id=<chosen id>)
   → show title, description, attrs, images, priceGross, county, city,
     negotiable, contactName (seller's display name)
   Note: sellerPhone/sellerEmail are not shown until reservation is accepted.

3. User says "reserve it":
   Show the user a summary: "Ezt a foglalási kérelmet küldöm el az eladónak:
   [message, offerPriceGross if set]. Megerősítesz? (A foglalás NEM fizetés —
   az eladóval közvetlenül egyeztek meg a fizetésről és az átadásról.)"

4. After user confirms:
   haszno_shop_reserve_ad(
     adId=<id>,
     message="Délután 5 után tudok átmenni.",
     offerPriceGross=220000,  # optional counter-offer
     phone="+36201234567",    # optional, only if user explicitly provides it
     confirm=true
   )
   → { reservation: { id, status:"fuggoben", ... } }
```

### CLI equivalent

```bash
haszno shop search "iPhone 14 Pro" --max-price 250000 --json \
  | jq '.[] | {id, title, priceGross, condition, county}'

haszno shop show 42

# only after the user's explicit yes
haszno shop reserve 42 --message "Délután 5 után tudok átmenni." --offer 220000 --yes
```

### What to tell the user

> "Foglalási kérelem elküldve (#7). Az eladó értesítést kap, és elfogadhatja vagy
>  visszautasíthatja. Ha elfogadja, megkapod az elérhetőségeit.
>  Emlékeztető: a fizetés és az átadás közvetlenül köztetek zajlik, a Haszno nem
>  közvetíti a pénzt."

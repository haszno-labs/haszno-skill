## Recipe 9: Sell something from photos in under a minute

Goal: take one or more photos the user shares and post them as an ad on the Haszno Shop.

> **Prerequisite — seller type (one-time):** A new account must call
> `haszno_shop_set_seller_profile(sellerType="maganszemely")` (or `"kereskedo"` with company details)
> before the first ad. The API returns HTTP 409 otherwise.
> Check first with `haszno_shop_list_my_ads` — if the user already has ads, skip this step.

### MCP sequence

```
1. haszno_shop_upload_image(base64=<base64>, mimeType="image/jpeg")
   → { id: 7, url: "/api/shop/images/7" }
   Repeat for each photo; collect both id and url from each result.

2. haszno_shop_suggest_from_photos(imageIds=[7, 8, ...])
   — pass the numeric id values from step 1 (1–3 IDs)
   → { title, description, category, subcategory, attrs, confidence }
   Show this draft to the user and ask: "Ez stimmel? Módosítani kell valamit?"

3. haszno_shop_price_hint(cat=<category from step 2>)
   → { suggestedPriceGross, rangeMin, rangeMax }
   Tell the user: "Az AI szerint a piaci ár kb. X–Y Ft, javasolt ár: Z Ft."

4. Show the draft to the user (title, price, category, description, images).
   Ask: "Feladhatom?"

5. After user says yes:
   haszno_shop_create_ad(
     title=..., category=..., subcategory=..., priceGross=...,
     condition=..., description=..., county=..., city=...,
     attrs=..., images=["/api/shop/images/7", "/api/shop/images/8"],
     contactName=<user's name>, contactEmail=<user's email>,
     contactPhone=<user's phone if provided>,
     negotiable=false, showPhone=false, resellable=false, partnerCommissionPct=0,
     confirm=true
   )
   → { ad: { id, title, ... } }
```

### CLI equivalent

```bash
# 1. Upload + suggest from photos:
haszno shop post --image photo1.jpg --image photo2.jpg --from-photos --dry-run

# 2. Only after the user reviewed the draft and gave an explicit yes:
haszno shop post --image photo1.jpg --image photo2.jpg \
  --title "Ikea Billy könyvespolc" --category butor --price 8000 \
  --condition hasznalt --county Budapest --city Óbuda \
  --contact-name "Kovács Anna" --contact-email "anna@example.com" --yes
```

### What to tell the user

> "Az AI az alapján, amit a képeken lát, ezt a hirdetésvázlatot javasolja: [draft].
>  A becsült piaci ár kb. 6 000–10 000 Ft. Módosítasz valamit, vagy feladhatom így?"

After posting: "Feladva! Hirdetés ID: #123 — itt éred el: haszno.com/shop/123"

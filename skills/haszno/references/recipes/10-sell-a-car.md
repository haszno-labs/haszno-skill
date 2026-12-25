## Recipe 10: Sell a car

Car ads require specific attributes. Missing required attributes block posting — always
collect them before calling the API.

### Required attributes for category `auto`

| Attribute key | Values / format | Example |
|---|---|---|
| `brand` | string (make) | `Toyota` |
| `model` | string | `Corolla` |
| `year` | integer | `2019` |
| `mileage_km` | integer | `85000` |
| `fuel` | `benzin` / `diesel` / `elektromos` / `hibrid` / `lpg` | `benzin` |
| `transmission` | `manualis` / `automata` | `manualis` |
| `body` | `szedán` / `kombi` / `suv` / `ferdehátú` / `coupe` / `cabrio` / `egyterű` | `szedán` |
| `doors` | integer | `5` |
| `color` | string | `fehér` |
| `condition` | `uj` / `ujszerű` / `hasznalt` / `hibas` | `hasznalt` |

Ask the user for any missing attributes before drafting.

### MCP sequence

```
1. Collect attrs from user (brand, model, year, mileage_km, fuel, transmission, body, doors, color)

2. haszno_shop_price_hint(title="Toyota Corolla 2019", category="auto",
                          condition="hasznalt")
   → suggest a price range

3. haszno_shop_create_ad(
     title="Toyota Corolla 2019 1.6 benzin — 85 000 km",
     category="auto",
     priceGross=3200000,
     condition="hasznalt",
     description=<user's text>,
     county=<user's county>,
     city=<user's city>,
     attrs={ brand:"Toyota", model:"Corolla", year:2019,
             mileage_km:85000, fuel:"benzin",
             transmission:"manualis", body:"szedán",
             doors:5, color:"fehér" },
     images=["/api/shop/images/7", "/api/shop/images/8"],
     contactName=<user's name>,
     contactEmail=<user's email>,
     contactPhone=<user's phone>,
     negotiable=true, showPhone=true, resellable=false, partnerCommissionPct=0,
     confirm=true
   )
   → { ad: { id, title, ... } }

   Before calling, show the draft (title, price, category, attrs) and ask: "Feladhatom?"
   Call only after user confirms.
```

### CLI equivalent

```bash
# show the dry run, ask the user, and only then use --yes
haszno shop post \
  --title "Toyota Corolla 2019 1.6 benzin — 85 000 km" \
  --category auto --price 3200000 --condition hasznalt \
  --county "Győr-Moson-Sopron" --city Győr \
  --attr brand=Toyota --attr model=Corolla --attr year=2019 \
  --attr mileage_km=85000 --attr fuel=benzin \
  --attr transmission=manualis --attr body=szedán \
  --attr doors=5 --attr color=fehér \
  --image car1.jpg --image car2.jpg \
  --contact-name "Varga Péter" --contact-email "peter@example.com" \
  --contact-phone "+36301234567" --show-phone \
  --dry-run   # review first, then re-run with --yes
```

### What to tell the user

> "A hirdetésvázlat kész. Az autó piaci ára kb. 3,0–3,5 M Ft. Feladhatom?"

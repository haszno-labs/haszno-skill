## Recipe 30: Miért esett vissza (vagy nőtt meg) az eladás?

Csak olvasó lépések. A hosztolt MCP kell hozzá (`https://haszno.com/api/mcp`); a helyi szerveren és a CLI-ben ez az összesítő nincs meg.

### 1. Két egyforma időszak összevetése

**MCP:** `haszno_compare_sales(days=28)`: az utolsó 28 nap az előtte lévő 28 mellett. Egész heteket kérj (7, 28, 84), így ugyanazok a
napok kerülnek egymás mellé. Ünnepi szezonnál mondd ki, hogy az előző időszak nem átlagos.

Ne a rendeléslistából számolj: a `haszno_list_orders` csak az utolsó 50 rendelést adja.

### 2. Előbb zárd ki, hogy csak az adat hiányzik

Egy rendelés azon a napon számít, amikor a Hasznóba megérkezett. Ha egy bekötött bolt rendelés-szinkronja leállt, az visszaesésnek
látszik; ha utolérte magát, ugrásnak. Nulla vagy feltűnően kevés rendelésnél ezt mondd először, és nézd meg a kapcsolatokat:
`haszno_list_shop_connections`.

### 3. Melyik szám mozdult el?

| Ami változott | Mit jelent | Következő lépés |
|---|---|---|
| kevesebb `buyers`, hasonló `averageOrderGross` | kevesebb vevő jött | a csökkenő termékek készlete és ára |
| hasonló `orders`, kisebb `averageOrderGross` | kisebb kosarak | melyik drágább termék tűnt el |
| kevesebb `returningBuyers` | a régi vevők nem jöttek vissza | visszáruk és panaszok |
| több `lost` | több törölt, elutasított vagy hibás rendelés | [Recipe 6](06-catch-and-retry-stuck-orders.md) |
| több `returns` | több visszáru-kérés | `haszno_list_returns`: az okok |
| több `refusedParcels` | át nem vett utánvétes csomagok | az összegük még benne van a bevételben: ezt mondd ki |

A `null` bevétel azt jelenti, hogy a fióknak nincs joga látni. Ne becsüld meg más adatból.

### 4. A legnagyobb változást okozó termékek

A csökkenő termékek közül azzal kezdd, amelyik a legtöbbet magyaráz:

- **Elfogyott (`stock` 0) vagy nincs kint (`listed` hamis):** ez valószínű ok. A mai állapot látszik, nem az akkori.
- **Van készlet, mégis csökken:** nézd meg a versenytársak ajánlatait (`haszno_catalog_get_market_offers`) és a bolt saját
  árváltozásait (`haszno_catalog_get_price_history`).

### 5. Válasz a tulajdonosnak

1. Egy mondat: mennyivel változott, és melyik szám miatt.
2. Legfeljebb három termék, darabszámmal.
3. Külön, ami biztos (elfogyott, több a visszáru) és ami csak feltételezés (szezon, versenytárs).
4. Egy javasolt lépés. Árat, készletet, hirdetést csak kifejezett jóváhagyás után módosíts.

## Recipe 17: Alku és ellenajánlat — a teljes tárgyalási folyamat

Goal: vevő lefoglalja az árut, az eladó ellenajánlatot tesz, a vevő elfogadja,
majd az eladó elfogadja a foglalást, és végül teljesítik.

### MCP szekvencia

Minden lépés előtt mutasd meg, mi megy el, és várd meg a felhasználó igenjét. A hosztolt szerveren `confirm=true` nélkül csak
előnézet készül.

```
1. VEVŐ: Foglalás küldése ellenajánlattal:
   haszno_shop_reserve_ad(adId=42, offerPriceGross=180000, confirm=true)
   → { reservation: { id:7, status:"fuggoben", offerPriceGross:180000 } }

2. ELADÓ: Ellenajánlat küldése:
   [Mutasd az eladónak: "Az aktuális ajánlat 180 000 Ft. Ellenajánlatot küldesz?"]
   haszno_shop_counter_offer(id=7, priceGross=195000, confirm=true)
   → { reservation: { ..., counterPriceGross:195000 } }
   FONTOS: mindig kérd az eladó megerősítését az ellenajánlat összegével.

3. VEVŐ: Ellenajánlat elfogadása:
   haszno_shop_accept_counter(id=7, confirm=true)
   → { reservation: { ..., offerPriceGross:195000, counterPriceGross:null } }

4. ELADÓ: Foglalás elfogadása:
   haszno_shop_respond_reservation(id=7, action="accept", confirm=true)
   → { reservation: { ..., status:"elfogadva", heldUntil:... } }

5. (Átadás/fizetés közvetlenül a felek között)

6. ELADÓ: Teljesítés:
   haszno_shop_complete_reservation(id=7, soldPriceGross=195000, confirm=true)
   → { reservation: { ..., status:"teljesitve", agreedPriceGross:195000 } }
```

```bash
# CLI (a `reservation` parancsok kérdés nélkül, azonnal lefutnak: előbb jóváhagyás):
haszno shop reserve 42 --offer 180000 --yes
haszno shop reservation counter 7 --price 195000
haszno shop reservation accept-counter 7
haszno shop reservation accept 7
haszno shop reservation complete 7 --price 195000
```

---

### Teljes séma összefoglalója

```
GET  /api/agent/research-brief                        → ResearchBrief  (Bearer read)
POST /api/agent/daily-report/:day/findings            → DailyReport    (Bearer write; body: FindingsInput)
GET  /api/agent/daily-report                          → DailyReport|null (Bearer read; latest)
GET  /api/agent/daily-report/:day                     → DailyReport    (Bearer read; 404 if none)
POST /api/agent/actions                               → AgentAction    (Bearer write; body: ActionInput & { reason, reportItemId? })
GET  /api/agent/actions?status=javasolt               → AgentAction[]  (Bearer read; shop-scoped)
GET  /api/agent/autopilot                             → AutopilotSettings (Bearer read)
```

Az összes többi manager végpont (`/approve`, `/reject`, `/undo`, autopilot PUT)
kizárólag az emberi UI-ból hívható — API token (Bearer `haszno_…`) esetén 403.

> **Fontos (Bearer-hitelesítés és Vercel):** a `/api/agent/*` végpontokra érkező Bearer-kérések
> átjutnak a külső Basic-auth kapun. A kezelők validálják a
> per-bolt tokent (élő DB-keresés; visszavont/lejárt → 401). A `/api/daily-reports/*` útvonalak
> Bearer esetén is a Basic-auth mögött maradnak — ezek a webes UI útvonalai.

---

### Veszélyek és elkerülésük

| Veszély | Megoldás |
|---|---|
| Forrás nélküli ár a `body`-ban | Mindig add hozzá a `sourceName` + `sourceUrl` mezőt; ha nincs, ne szerepelje az árszám |
| Végrehajtottnak hitt javaslat | Csak a szerver válaszának `status` mezőjére támaszkodj; ne feltételezd |
| Másik bolt belső adata forrásként | Csak nyilvánosan elérhető, URL-lel igazolható adatokat használj |
| Napi limit túllépése | Max 60 agent-item/nap és max 20 item/kérés — az újabbakat másnapra halaszd |
| Árazási javaslat árhatár alatt | A szerver visszadobja 400-zal proposekor — ne ismételgesd; vedd figyelembe a `floorGross` értéket a previewból |

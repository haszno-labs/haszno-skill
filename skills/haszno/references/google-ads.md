# Google Ads a Haszno CLI-vel (`haszno ads`)

A merchant gépén futó ügynök a `haszno ads …` parancsokkal hoz létre, állít be, indít és figyel Google Ads
kampányokat. A Google-token a gépen marad (`GOOGLE_ADS_TOKEN` vagy gcloud ADC), a Haszno API-ra soha nem megy,
és nem kerül kiírásra. Minden parancs ismeri a `--json` kapcsolót — ügynökként mindig azt használd.

Kell hozzá: `@haszno/cli` ≥ 0.13.0 (`haszno --version`; frissítés: `haszno update`).

## Aranyszabályok — minden Google Ads művelet előtt

1. **Pénzt csak jóváhagyással.** Kampány létrehozása, indítása (`enable`), költségkeret módosítása, ajánlat- vagy
   kulcsszóváltozás: előbb `--dry-run` (semmit nem küld) vagy `--validate-only` (a Google ellenőrzi, nem hoz létre),
   mutasd meg a tervet — napi keret, kulcsszavak, címsorok, cél-URL —, és csak a felhasználó kifejezett „igen”-je
   után futtasd `--yes`-szel. A jóváhagyás csak a megmutatott műveletre szól.
2. **Új kampány szüneteltetve.** Ne használd a `--enable` kapcsolót létrehozáskor; az indítás külön lépés
   külön jóváhagyással: előbb mutasd meg a létrejött (PAUSED) kampányt (`campaigns list`) és futtasd
   `haszno ads campaigns enable <id> --dry-run`, csak utána `--yes`-szel.
3. **`--yes` nélkül nem írsz.** TTY nélkül a CLI `--yes` hiányában exit 2-vel (`confirmation_required`) leáll —
   ez nem hiba, hanem a jóváhagyás kérésének jele. Ne kerüld meg.
4. **Bizonytalan írás után olvass, ne ismételj.** Időtúllépés vagy hálózati hiba után előbb
   `haszno ads campaigns list --json`, és csak akkor próbáld újra, ha biztosan nem jött létre semmi
   (különben dupla kampány és dupla költés lesz).
5. **Árpadló és saját adatok.** A hirdetett termék ára soha nem megy a beszerzési ár + minimális haszon alá; ne
   javasolj árcsökkentést a hirdetés kedvéért. Csak a saját bolt adatait és nyilvános piaci árakat használd.
6. **Ne találj ki számokat.** Ha nincs konverziókövetés vagy hiányzik egy adat, írd ki, hogy HIÁNYZIK — ne becsülj
   ROAS-t vagy CPA-t.

## 1. Állapot és bekötés

```bash
haszno ads status --json          # ügyfél-ID, projekt, van-e token, telepített skillek
```

Ha nincs bekötve, add a felhasználónak (ezek böngészős bejelentkezést nyitnak — ne te futtasd helyette):

```bash
gcloud auth application-default login \
  --scopes=https://www.googleapis.com/auth/adwords,https://www.googleapis.com/auth/cloud-platform \
  --client-id-file=<desktop-oauth-kliens.json>
haszno ads setup --customer 123-456-7890 --project <google-cloud-projekt>   # MCC alatt: --login-customer <id>
```

- A `--client-id-file` egy *saját* Desktop OAuth kliens a Google Cloud projektben; a gcloud alapkliense az
  `adwords` jogot nem kapja meg. A projektben legyen bekapcsolva a Google Ads API, éles fiókhoz legalább
  Explorer hozzáféréssel (különben `CLOUD_PROJECT_NOT_APPROVED_FOR_PRODUCTION`).
- Ha a meglévő ADC más jogokat is használ (pl. Search Console: `webmasters`), azokat is sorold fel a
  `--scopes`-ban, mert az új bejelentkezés felülírja az előzőt.

## 2. Marketing-skillek

```bash
haszno ads skills list --json
haszno ads skills install          # 11 skill → ~/.claude/skills, átnézett, rögzített commitból
```

A skillek minden későbbi Claude-munkamenetet befolyásolnak: csak a felhasználó jóváhagyásával telepítsd, és
`--latest` / `--force` nélkül (a `--latest` nem átnézett tartalmat hoz).

| Feladat | Skill |
|---|---|
| Kampánystratégia, csatorna- és büdzsédöntés, „miért nőtt a CPA” | `ads` |
| Címsorok, leírások, RSA-változatok | `ad-creative`, `copywriting` |
| Konverziómérés beállítása, ellenőrzése | `conversion-tracking` |
| Melyik csatorna hozza a vásárlást | `attribution`, `analytics` |
| Céloldal javítása, A/B teszt | `cro`, `ab-testing` |
| Google Ads API hibák, fiókdiagnózis | `google-ads-api-account-diagnostics`, `google-ads-api-quickstart` |

## 3. Bolt-kontextus a marketing-skilleknek (`.agents/product-marketing.md`)

A marketingskills skilljei (`ads`, `ad-creative`, `copywriting`, …) munka előtt a `.agents/product-marketing.md`
fájlt olvassák — benne van, mi a bolt, kinek ad el, mi a cél-ROAS és mit tehet az ügynök jóváhagyás nélkül.

Ha nincs ilyen fájl, a CLI elkészíti a bolt adataiból:

```bash
haszno ads context --monthly-budget <havi keret> --dry-run   # csak kiírja; mutasd meg a tulajdonosnak
haszno ads context --monthly-budget <havi keret>             # jóváhagyás után menti (meglévőt csak --force-szal ír felül)
```

A havi keretet kérdezd meg, ne találd ki. A Target Audience / Differentiation / Goals részt a tulajdonossal töltsd ki.
Kézzel, ugyanezen elvek szerint is összeállíthatod — mentés előtt ezt is mutasd meg a tulajdonosnak:

1. Termékek és fedezet: `haszno products list --json` (vagy a `haszno_catalog_list_products` eszköz) →
   kategóriák, átlagos fedezet, legjobb árrésű termékek.
2. **Nullszaldós ROAS = 1 / fedezet** (pl. 25% fedezet → 4,0), a Google Ads konverzióértékével **azonos ÁFA-alapon**:
   ha a Google Ads bruttó (27% ÁFÁ-s) bevételt mér, a nettó fedezetből számolt értéket szorozd 1,27-tel
   (25% nettó fedezet → 4,0 × 1,27 ≈ 5,1). A „Paid Ads” szakaszba:
   - *Target ROAS*: a nullszaldós érték × 1,3 (vagy amit a tulajdonos mond);
   - *Hard floor*: a nullszaldós ROAS — ez alatt azonnal jelezni kell.
3. Büdzsé: kérdezd meg a havi keretet; ne találd ki.
4. „Agent may”: olvasás, összehasonlítás, jelzés, terv, javaslat. „Agent may not (without approval)”: büdzsé-
   vagy ajánlatváltozás, indítás/leállítás, követés módosítása, hirdetés közzététele.
5. Hagyd üresen a *Learnings* táblát; minden lezárt teszt után egy sor kerül bele (dátum, tanulság, bizonyíték).

### Profit-ROAS vagy bevétel-ROAS — soha ne keverd

| Konverzióérték | Nullszaldós ROAS | Cél | Honnan |
|---|---|---|---|
| **Rendelés haszna** („Haszno profit”, `conversions upload`) | **1,0×** | ≈ 1,3× | a Haszno a valódi nettó hasznot tölti fel |
| **Bevétel** (pl. a webshop Google-címkéje) | nettó bevételnél 1 / fedezet; bruttó (áfás) bevételnél 1,27 / fedezet | nullszaldós × 1,3 | a `context` fájl „Paid Ads” része |

Mindig nézd meg, melyik konverzió az elsődleges a fiókban, és azzal a sorral számolj. Profit-konverziónál egy
4× ROAS nagyon jó eredmény; bevétel-konverziónál ugyanez veszteséges is lehet.

## 4. Receptek

**Kampány a legjobb árrésű termékekből**

```bash
haszno ads campaigns create --from-products --top 10 --daily-budget 5000 --final-url https://<bolt> --dry-run --json
# → A --from-products minden futásnál újraszámol, ezért a tervet rögzítsd: a dry-run MINDEN mezőjét (név,
#   kulcsszavak, címsorok, leírások, --match, --max-cpc, --location, --language) add át explicit kapcsolókkal,
#   --from-products nélkül, és ezt a rögzített parancsot mutasd meg dry-runnal jóváhagyásra:
haszno ads campaigns create --name "<név>" --daily-budget 5000 --final-url https://<bolt> --keywords "<jóváhagyott>" \
  --headline "<1>" --headline "<2>" --headline "<3>" --description "<1>" --description "<2>" --dry-run --json
# Jóváhagyás után ugyanez a parancs, előbb --validate-only, majd --yes:
haszno ads campaigns create --name "<név>" --daily-budget 5000 --final-url https://<bolt> --keywords "<jóváhagyott>" \
  --headline "<1>" --headline "<2>" --headline "<3>" --description "<1>" --description "<2>" --validate-only --json
haszno ads campaigns create --name "<név>" --daily-budget 5000 --final-url https://<bolt> --keywords "<jóváhagyott>" \
  --headline "<1>" --headline "<2>" --headline "<3>" --description "<1>" --description "<2>" --yes --json   # PAUSED
# Indítás külön jóváhagyással:
haszno ads campaigns list --json             # mutasd meg a létrejött (PAUSED) kampányt
haszno ads campaigns enable <id> --dry-run --json
haszno ads campaigns enable <id> --yes --json
```

Címsor ≤ 30, leírás ≤ 90 karakter, 3–15 címsor és 2–4 leírás; a CLI ezt helyben ellenőrzi (exit 2).

**Heti átnézés — pazarló kampányok és kulcsszavak**

```bash
haszno ads report --days 30 --json              # költés, konverzió, ROAS, CPA; „pazarló” = költ, de 0 konverzió
haszno ads keywords performance --days 30 --json
```

A ROAS-t vesd össze a kontextusfájl *Hard floor* értékével. Ha nincs konverziókövetés (ellenőrizd: `haszno ads query "SELECT conversion_action.name, conversion_action.status FROM conversion_action" --json` — nincs ENABLED művelet), a „pazarló” jelölés nem értelmezhető: írd ki, hogy HIÁNYZIK, és ne javasolj leállítást. Javaslat formája: mit állítanál le / mennyit
csoportosítanál át, és miért (számokkal). Végrehajtás csak jóváhagyás után:

```bash
haszno ads keywords negative add <kampány> --keywords "ingyen,használt" --dry-run --json
haszno ads campaigns pause <id> --dry-run --json
haszno ads budgets update <budgetId> --amount 8000 --dry-run --json   # budgetId: campaigns list
# → mutasd meg a tervet; csak a felhasználó kifejezett „igen”-je után ugyanez --dry-run NÉLKÜL, --yes-szel
```

**Profit alapú konverzió bekötése (egyszer, fiókonként)**

```bash
haszno ads conversions setup --dry-run --json     # mutasd meg; jóváhagyás után:
haszno ads conversions setup --yes --json         # → a konverziós művelet azonosítója (<action>), jegyezd fel
```

Utána a kampány licitstratégiája célozhatja a profitot (tROAS ≈ 1,3×). Csak olyan bolttal működik, amelynek a
rendelésein ott a Google-kattintásazonosító (a Haszno webshop marketing-hozzájárulás mellett, Medusa / Shopify /
WooCommerce bolt a rendelés adataiból rögzíti).

**Heti profit-áttekintés**

Minden írásnál: előbb `--dry-run`, megmutatod, és csak a tulajdonos kifejezett „igen”-je után ugyanez `--yes`-szel.

```bash
haszno ads status --json
haszno ads report --days 7 --json                                   # ROAS, CPA, „pazarló” jelölés
haszno ads query "SELECT conversion_action.name, conversion_action.status FROM conversion_action" --json
haszno ads sync-spend --days 7 --dry-run --json                     # költés → Hirdetési megtérülés oldal
haszno ads conversions upload --action <action> --since <7 nappal ezelőtt> --dry-run --json
haszno ads conversions adjust --action <action> --since <30 nappal ezelőtt> --dry-run --json   # visszaküldések, módosult haszon
```

A végén röviden, számokkal: költés, profit-ROAS a cél és a nullszaldó mellett, mit javasolsz (leállítás,
átcsoportosítás, kizáró kulcsszó) és miért. Ha a `query` szerint nincs aktív konverziós művelet, a ROAS-t és a
„pazarló” jelölést írd HIÁNYZIK-nak.

**Egyedi lekérdezés**

```bash
haszno ads query "SELECT campaign.name, metrics.cost_micros, metrics.conversions FROM campaign WHERE segments.date DURING LAST_7_DAYS" --json
```

A `cost_micros` a fiók pénznemének milliomod része (5 000 000 000 = 5000 Ft).

## Hibák

| Jel | Teendő |
|---|---|
| exit 2 `confirmation_required` | Ne ismételd azonnal `--yes`-szel: futtasd ugyanezt `--dry-run`-nal, mutasd meg a tervet, és csak kifejezett jóváhagyás után `--yes`. |
| exit 2 `budget_guard` | A napi keret a régi háromszorosa fölé vagy a havi keret / 30,4 fölé menne, vagy a keret megosztott. Mutasd meg a régi → új összeget; `--force-budget` csak akkor, ha a tulajdonos kifejezetten ezt az összeget kéri. |
| `currency_mismatch` | A `sync-spend` csak forintos Google Ads fiókkal működik. |
| `conversion_action_type` | Az azonos nevű konverziós művelet nem offline (UPLOAD_CLICKS) típusú: adj meg más `--name`-et a `conversions setup`-nak. |
| upload / adjust: „kimaradt”, exit 1 | Rendelés hibás dátummal vagy értékkel, vagy a Haszno-napló írása nem sikerült: írd ki, melyik, és ne jelentsd sikeresnek. |
| „Nincs Google hozzáférési token” | A felhasználó futtassa a gcloud bejelentkezést (1. pont). |
| `CLOUD_PROJECT_NOT_APPROVED_FOR_PRODUCTION` | A GCP projekt nem kapott éles hozzáférést — teszt-fiókkal működik, élesnél Explorer szint kell. |
| `USER_PERMISSION_DENIED` | Rossz ügyfél-ID, vagy MCC alatt hiányzik a `--login-customer`. |
| `DUPLICATE_CAMPAIGN_NAME` | Lehet, hogy egy korábbi (pl. időtúllépéses) kérés már létrehozta: előbb `haszno ads campaigns list --json`. Ha az azonos nevű kampány ebből a kérésből jött létre, ne hozz létre újat; csak ha egy régebbi, független kampányé a név, adj meg új `--name`-et, új jóváhagyással. |

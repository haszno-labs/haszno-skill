## Recipe 24: Cégként álláshirdetést feladni (nulláról)

Goal: a felhasználónak még nincs Haszno-fiókja (vagy csak magánszemély-fiókja van), és cégként szeretne álláshirdetést feladni. A hirdetés **nyilvánosan megjelenik**, ezért két megerősítés kell: a feltételek elfogadása és a közzététel.

Kell hozzá a `haszno` CLI 0.15.0 vagy újabb (`haszno --version`; frissítés: `haszno update`). A `jobs post` kötelező mezői: `--title`, `--description` (min. 30 karakter), `--county` (pl. `Budapest`, `Pest`), `--city`, `--contact-name`, `--contact-email`.

### Step 1 — Cégfiók létrehozása (ha még nincs)

1. Először futtasd: `haszno account whoami --json`. Ha már van belépett fiók, ne hozz létre újat; kérdezd meg a felhasználót. Ha nincs fiók, kérdezd meg a cég adatait: név, cím, adószám (`12345678-1-42`), kapcsolattartó, bolt neve, e-mail. Jelszót **ne** kérj a chatben: a felhasználó a saját terminálján állítsa be a `HASZNO_SIGNUP_PASSWORD` változót.
2. Mutasd meg az [ÁSZF-et](https://haszno.com/aszf) és az [adatkezelési tájékoztatót](https://haszno.com/adatkezeles), és kérd a felhasználó **kifejezett** beleegyezését. Enélkül ne add át az `--accept-terms` kapcsolót.
3. Előnézet, majd létrehozás:

```bash
haszno signup --company --email info@pelda.hu --name "Kovács Anna" --shop-name "Példa Bolt" \
  --company-name "Példa Kft." --company-address "1234 Budapest, Példa u. 1." \
  --tax-number 12345678-1-42 --accept-terms --dry-run --json
# a felhasználó jóváhagyása után ugyanez --dry-run nélkül
```

Ha már van magánszemély-fiók: mutasd meg a tervezett módosítást, és csak a felhasználó kifejezett jóváhagyása után futtasd: `haszno shop profile seller-type kereskedo --company-name … --company-address …`.

### Step 2 — Ellenőrzés

```bash
haszno account whoami --json    # a jó bolt és fiók van-e belépve
```

### Step 3 — Megengedett értékek

```bash
haszno jobs fields --json       # szakterület, foglalkoztatás, munkavégzés, tapasztalat
```

Ne találj ki enum-értéket; a felhasználó szavait ezekre képezd le.

### Step 4 — Előnézet

```bash
haszno jobs post --title "…" --description "…" --field it --employment teljes \
  --workplace hibrid --experience 1_3 --salary 700000 --salary-period ho --salary-type brutto \
  --headcount 1 --county Budapest --city Újbuda \
  --contact-name "Kovács Anna" --contact-email "munka@pelda.hu" --dry-run --json
```

Mutasd meg a teljes hirdetést a felhasználónak. Fizetést, létszámot és elvárást ne találj ki; a telefonszám csak kérésre kerüljön ki (`--show-phone`).

### Step 5 — Közzététel (csak jóváhagyás után)

```bash
haszno jobs post … --yes --json
haszno jobs list --json         # az új hirdetés azonosítója és állapota
```

Időtúllépésnél ne ismételd meg: előbb `haszno jobs list --json`, hogy megvan-e már.

### Step 6 — Jelentkezők (MCP)

```
haszno_shop_job_applicants_list(adId=<id>)
haszno_shop_job_applicant_update(id=<id>, status=…, confirm=true)  → a jelentkező e-mailt kaphat: előbb mutasd meg, mit írsz át, és kérdezd meg a felhasználót;
                                                 confirm nélkül a hosztolt szerver csak előnézetet ad (az employerNote egyedül nem igényli)
haszno_shop_job_applicant_cv_download(...)    → önéletrajz; személyes adat, ne másold szabad szövegbe
```

### What to tell the user

„A hirdetés megjelent a Hasznón (#<id>). A jelentkezőket itt nézzük meg; a lezáráshoz vagy újranyitáshoz szólj (`haszno jobs close|reopen <id>`).” A jelentkezők adatait ne oszd meg másokkal.

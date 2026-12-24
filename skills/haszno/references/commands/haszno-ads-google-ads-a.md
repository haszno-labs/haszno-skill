## `haszno ads` — Google Ads a helyi gépről _(READ / WRITE — CLI ≥ 0.13.0)_

A Google-token a gépen marad (`GOOGLE_ADS_TOKEN` vagy gcloud ADC); nem a Haszno API-n megy. Munkafolyamat és
szabályok: [google-ads.md](../google-ads.md). Minden írás `--yes`-t kér; TTY nélkül anélkül exit 2
(`confirmation_required`). Írás előtt `--dry-run` (nem küld semmit) vagy `--validate-only` (Google ellenőrzi).

| Parancs | Típus | Leírás |
|---|---|---|
| `haszno ads setup --customer <id> [--login-customer <id>] [--project <gcp>] [--monthly-budget <n>] [--no-check]` | write (helyi) | Konfig mentése (`~/.config/haszno/google-ads.json`, 0600) + elérhetőség-ellenőrzés |
| `haszno ads status [--dir <path>]` | read | Ügyfél, projekt, van-e token (igen/nem), telepített skillek |
| `haszno ads skills list` / `skills install [--only a,b] [--force] [--latest] [--dir <path>]` | write (helyi) | 11 marketing-skill a `~/.claude/skills`-be, rögzített commitból (`--latest` = nem átnézett HEAD — ügynökként ne használd; telepítés csak a felhasználó jóváhagyásával) |
| `haszno ads account` | read | Fiókadatok (pénznem, időzóna) |
| `haszno ads query "<GAQL>"` | read | Tetszőleges GAQL |
| `haszno ads campaigns list` | read | Kampányok + költségkeret-azonosító |
| `haszno ads campaigns performance [--days 30]` | read | Költés, kattintás, konverzió |
| `haszno ads campaigns create …` | write | Keresőhálózati kampány egy atomi kérésben, **alapból PAUSED**. `--name`, `--daily-budget`, `--final-url`, `--headline` ×3–15 (≤30), `--description` ×2–4 (≤90), `--keywords`, `--match phrase\|exact\|broad`, `--location 2348`, `--language 1024`, `--max-cpc`, `--from-products [--top 10] [--min-margin <pct>]`, `--validate-only`, `--dry-run`, `--yes`, `--enable` (azonnal élesít — ügynökként ne használd; az indítás külön `enable` lépés) |
| `haszno ads campaigns pause <id>` / `enable <id>` | write | Leállítás / indítás |
| `haszno ads budgets update <budgetId> --amount <n> [--force-budget]` | write | Napi keret; exit 2 `budget_guard`, ha > 3× a régi, a havi keret / 30,4 fölött van vagy megosztott keret |
| `haszno ads keywords performance [--days 30] [--limit 50]` | read | Kulcsszó-teljesítmény |
| `haszno ads keywords negative add <campaignId> --keywords "a,b" [--match phrase]` | write | Kizáró kulcsszavak |
| `haszno ads report [--days 30]` | read | Kampányonként ROAS, CPA, „pazarló” jelölés |
| `haszno ads context [--out <path>] [--vat-basis gross\|net] [--monthly-budget <n>] [--force] [--dry-run]` | write (helyi) | `.agents/product-marketing.md` a bolt adataiból (fedezet, nullszaldós és cél-ROAS); meglévőt csak `--force`-szal ír felül |
| `haszno ads sync-spend --days <n> [--dry-run] [--yes]` | write | Google Shopping költés termékenként → Haszno Hirdetési megtérülés (csak forintos fiók) |
| `haszno ads conversions setup [--name <n>] [--dry-run] [--yes]` | write | „Haszno profit” offline konverziós művelet (meglévőt újrahasznál) |
| `haszno ads conversions upload --action <id> --since <YYYY-MM-DD> [--until <YYYY-MM-DD>] [--validate-only] [--dry-run] [--yes]` | write | A rendelések haszna offline konverzióként (≤ 90 nap; a már feltöltötteket kihagyja) |
| `haszno ads conversions adjust --action <id> --since <YYYY-MM-DD> [--until <YYYY-MM-DD>] [--validate-only] [--dry-run] [--yes]` | write | Visszaküldött / lemondott rendelés visszavonása, módosult haszon átírása a Google-nél |

Csoportkapcsoló: `--customer <id>` (felülírja a konfigot és a `GOOGLE_ADS_CUSTOMER_ID`-t). Env: `GOOGLE_ADS_TOKEN`,
`GOOGLE_CLOUD_PROJECT`, `GOOGLE_ADS_LOGIN_CUSTOMER_ID`, `GOOGLE_ADS_DEVELOPER_TOKEN` (opcionális).

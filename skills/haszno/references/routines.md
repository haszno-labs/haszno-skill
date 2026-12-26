# Napi rutin és első nap

Mindkét menet csak olvas. Ami írás lenne, azt javaslatként írd le, és külön jóváhagyás után, külön lépésben végezd el. Ha egy eszköz hiányzik vagy 403-at ad, hagyd ki, és nevezd meg, mit nem láttál: hiányzó adatból ne legyen „minden rendben”.

## Napi rutin

Kérés, amire való: „nézd meg a boltomat”, „mi a teendő ma?”.

Először `haszno_today` (hosztolt szerver) vagy `haszno today --json` (CLI 0.26.0+): legfeljebb öt teendő minden boltból, a legsürgősebb elöl, `next` mutatja a folytatást. A `notChecked` ismeretlen, nem üres. Ha egyik sincs, vagy többet kérnek, menj végig ezen:

| Sorrend | Kérdés | MCP | CLI |
| --- | --- | --- | --- |
| 1 | Jó boltban vagyok? | `haszno_account_whoami`, hosztolt szerveren `haszno_api_read` `GET /api/auth/me` | `haszno account whoami --json` |
| 2 | Van elakadt vagy jóváhagyásra váró rendelés? | `haszno_orders_list`, hosztolt szerveren `haszno_list_orders` | `haszno orders list --json` |
| 3 | Mi vár a tulajdonos döntésére? | `haszno_proposals_list`, hosztolt szerveren `haszno_list_approvals` (árjavaslat, ügynöki kérés, rendelés) | `haszno approvals --json` (CLI 0.26.0+), régebbin `haszno proposals list --status pending --json` |
| 4 | Fut az automatika? | `haszno_automation_get`, hosztolt szerveren `haszno_get_shop_settings` (`automationPaused`) | `haszno rules automation --json` |
| 5 | Késik csomagfeladás? | `haszno_list_dispatch_delay_alerts` ([Recipe 34](recipes/34-late-dispatches.md)) | `haszno orders late --json` |
| 6 | Hogy mennek a boltok? | `haszno_stores_overview` ([Recipe 31](recipes/31-how-are-my-shops-doing.md)) | `haszno stores --period 7 --json` |
| 7 | Veszteséges termékek | `haszno_products_list`, hosztolt szerveren `haszno_catalog_list_products` | `haszno products list --all --json` |

Az eredményt így add át, legfeljebb öt sorban, a legsürgősebbel kezdve:

1. **Vevő vár rá:** elakadt, jóváhagyásra váró vagy késő rendelés, darabszámmal és azonosítóval.
2. **Pénzt visz:** visszaesett bolt, veszteséges termékek száma és a legnagyobb veszteségű neve.
3. **Döntés kell:** függő árjavaslatok; ezeket a tulajdonos a [Jóváhagyás oldalon](https://haszno.com/app/jovahagyas) hagyja jóvá, te nem.
4. **Nem ellenőriztem:** ami kimaradt, és miért.

Végül egyetlen kérdést tegyél fel: melyikkel folytassátok. Ha nincs teendő, ezt egy mondatban mondd ki.

## Első nap

Kérés, amire való: „állítsuk be a boltomat”. Ha még nem világos, mire kell neki a Haszno, kezdd a [bevezető beszélgetéssel](onboarding.md). Haladj sorban, és csak az első hiányzó lépésnél állj meg.

1. **Belépés.** `haszno account doctor --json` vagy `haszno_account_doctor`. Hibánál: [hitelesítés](authentication.md). Tokent ne kérj a beszélgetésbe.
2. **Bolt bekötve?** `haszno_connections_list` (hosztolt: `haszno_list_shop_connections`) vagy `haszno connections list --json`. Ha üres, a tulajdonos köti be a [Bolt bekötése](https://haszno.com/app/bekotesek) oldalon; a bolt jelszavát vagy kulcsát ne kérd el.
3. **Árazási alapok.** `haszno_account_get_settings` vagy `haszno account settings --json`: mutasd meg a legkisebb hasznot és az áfát, és kérdezd meg, jók-e. Módosítani csak jóváhagyás után szabad.
4. **Első termékek.** `haszno catalogue search --q "<kifejezés>" --in-stock --json`: ajánlj legfeljebb öt terméket beszerzési árral, javasolt árral és készlettel. Importlistára csak a kiválasztottak kerüljenek.
5. **Ellenőrzés kiküldés előtt.** `haszno import list --json`: mutasd meg, mi menne a boltba és milyen áron. A `haszno import push` külön jóváhagyást kér.
6. **Mi legyen holnap?** Ajánld fel a fenti napi rutint. Automatikus szabályt vagy fizetős modult magadtól ne kapcsolj be.

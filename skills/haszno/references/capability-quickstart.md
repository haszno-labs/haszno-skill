# Piactéri agent-próbák

Mindegyik feladatnál csak akkor keresd az ajánlást, ha a kliens támogatja. MCP: `haszno_capabilities(query="…")`; CLI: `haszno capabilities search "…" --json`. A képességkereső nem hajt végre egyetlen találatot sem.

## 1. Keress kerékpárhirdetéseket

- Keresőkifejezés: `keress kerékpárhirdetéseket`.
- Várt első találat: `shop.search`.
- Használd a `haszno_shop_search_ads` eszközt a kerékpár kifejezéssel vagy a `haszno shop search "kerékpár" --json` parancsot. Foglald össze a találatokat; ne lépj kapcsolatba eladóval.

## 2. Listázd a saját hirdetéseimet

- Keresőkifejezés: `listázd a saját hirdetéseimet`.
- Várt első találat: `shop.my`.
- Használd a `haszno_shop_list_my_ads` eszközt vagy a `haszno shop my --json` parancsot a kiválasztott saját bolt hitelesítésével. Ne helyettesítsd nyilvános kereséssel. Másik bolt adatait ne kérd le.

## 3. Készíts hirdetéspiszkozatot közzététel nélkül

- Keresőkifejezés: `hirdetéspiszkozat előkészítése közzététel nélkül`.
- Várt első találat: `shop.draft.prepare`. MCP, CLI és API értéke `null`: a piszkozat a beszélgetésben készül, nincs írás.
- Állítsd össze a címet és a leírást a kapott tényekből. Árat, állapotot, helyszínt és fotót csak akkor adj meg, ha ismert. Ne tölts fel, ne ments és ne publikálj.
- Ha később külön mentést kérnek, ellenőrizd a meglévő mentett vázlatot (`haszno shop draft show --json`), és kérj jóváhagyást az esetleges felülírásra. A mentés nem közzététel.

**Elfogadás Codexben és Claude-ban:** a helyes művelet az első, legfeljebb 5 találat jelenik meg, nem kérünk szükségtelenül új tokent, és nincs hálózati írás egyik próbában sem.

# haszno-skill

[English](README.md) | **Magyar**

[![Haszno skill on skills.sh](https://skills.sh/b/haszno-labs/haszno-skill)](https://skills.sh/haszno-labs/haszno-skill)
[![GitHub stars](https://img.shields.io/github/stars/haszno-labs/haszno-skill)](https://github.com/haszno-labs/haszno-skill)

**A Haszno bővítménye kódoló ügynökökhöz**: skillek, parancsok, szakértő ügynökök és a [haszno.com](https://haszno.com)
MCP-szervere egyetlen telepítéssel.

---

## Mi ez?

Bővítmény, amellyel a kódoló ügynököd ismeri a Hasznót, ahogy a Vercel bővítményével a Vercelt. Ez van benne:

| Rész | Mit ad |
|---|---|
| A Haszno MCP-szervere | A termékeid, áraid, rendeléseid, a piaci adatok és a webshopod eszközként. A böngészőben jelentkezel be, kulcsot nem kell másolnod |
| `haszno` skill | A teljes platform: hogy mennek a boltjaid, rendelések, készlet, termékszövegek, piactér. Egy oldalnyi biztonsági szabály és lépésenkénti receptek |
| Skillek témánként | `haszno-api`, `haszno-pricing`, `haszno-market-data`, `haszno-webshop`, `haszno-connect-shop`, `haszno-booking`, `haszno-orders`, `haszno-marketing`, `haszno-restaurant-gym`, `haszno-supplier`, `haszno-szamlazzhu`: az ügynök csak azt tölti be, ami a feladathoz kell |
| Parancsok | `/haszno:setup`, `/haszno:status`, `/haszno:prices`, `/haszno:google`, `/haszno:webshop`, `/haszno:orders`, `/haszno:texts`, `/haszno:restock` |
| Szakértő ügynökök | `pricing-advisor` (árazás), `order-advisor` (rendelések), `google-advisor` (Google), `webshop-builder` (webshop), `integration-engineer` (fejlesztés a Haszno API-ra) |
| Indulás | Néhány sor tudnivaló, csak olyan mappában, amely használja a Hasznót |

A bővítmény nem gyűjt használati adatot. Hogy melyik rész működik, az az eszközödtől függ; a skillek és az
MCP-szerver a közös rész.

Az `install.sh` külön út: a `haszno` parancssori eszközt, egy helyi MCP-szervert és a fő skillt telepíti.

---

## A bővítmény telepítése

Claude Code, Codex, Cursor, GitHub Copilot CLI, Kimi Code, Grok Build és VS Code alá, amelyiket a telepítő megtalálja a
gépeden (Node.js 18 vagy újabb kell hozzá). Mi a Claude Code-ban és a Codexben próbáljuk ki:

```bash
npx plugins add haszno-labs/haszno-skill
```

Vagy a Claude Code-on belül, ehhez a telepítéshez Node.js sem kell:

```
/plugin marketplace add haszno-labs/haszno-skill
/plugin install haszno@haszno
```

Utána kezdj új munkamenetet, és jelentkezz be: a Claude Code-ban futtasd a `/mcp` parancsot, és válaszd a Haszno szerverét, vagy
futtasd a `/haszno:setup` parancsot. Ha több boltod van, ott választasz közülük. Hogy az ügynök írhat-e is, azt a bolt tulajdonosa
dönti el; mások csak olvasási jogot adhatnak.

Frissítés Claude Code-ban: `claude plugin marketplace update haszno && claude plugin update haszno@haszno`, utána kezdj új
munkamenetet. Más eszközben futtasd újra a telepítő parancsot. A `/haszno:setup` szól, ha a GitHubon már van újabb változat;
magától nem frissít.

Nem kéred az induláskor megjelenő tudnivalókat? Állítsd be a `HASZNO_PLUGIN_CONTEXT=off` változót ott, ahonnan az ügynököt indítod.

Korábban a lenti szkripttel telepítettél? Távolítsd el, amit az telepített, különben a skill és az eszközök kétszer jelennek
meg: lásd az eltávolításról szóló részt (ez a `haszno` parancsot is leveszi). Ha a parancsot megtartanád, csak a régi
MCP-szervert (`claude mcp remove haszno --scope user`) és a `~/.claude/skills/haszno` mappát töröld.

Csak a skillek, bármely más ügynökhöz: `npx skills add haszno-labs/haszno-skill`. Mindet telepítsd: a témánkénti skillek a
`haszno` skillre hivatkoznak.

---

## Használat a claude.ai csevegőben

A csevegőben nincs parancssor, ezért a skillnek van egy külön változata, parancsok nélkül. Egyetlen fájl, ugyanazokból az
oldalakból készül:

1. Készítsd el (Node.js 20 vagy újabb és `zip` kell hozzá): `node scripts/build-chat.mjs`. A fájl: `dist/chat/haszno.zip`.
2. A Claude oldalsávjában nyisd meg a Plugins oldalt ([claude.ai/plugins](https://claude.ai/plugins)), majd Add → Upload
   plugin, és válaszd ki a fájlt. Ha nálad még a Customize menü látszik: Customize → Skills → „+” → Create skill → Upload a
   skill. A Claude beállításaiban a kódfuttatásnak (code execution) bekapcsolva kell lennie.
3. Kösd be a boltodat: [claude.ai/customize/connectors](https://claude.ai/customize/connectors) → Add → Add custom connector,
   a cím `https://haszno.com/api/mcp`, utána jelentkezz be. Képekkel: [haszno.com/mcp](https://haszno.com/mcp).

A feltöltött skill magától nem frissül: új változat után készítsd el és töltsd fel újra. Ha egy parancs benne maradna a
szövegben, a fájl nem készül el. A `scripts/chat.json` sorolja fel, mi marad ki, és mi szól másképp; ha egy skillen változtattál,
nézd át a `node scripts/build-chat.mjs --dropped` kimenetét.

---

## Minden telepítése a szkripttel

Akkor használd, ha a `haszno` parancssori eszköz is kell.

```bash
curl -fsSL https://raw.githubusercontent.com/haszno-labs/haszno-skill/main/install.sh | bash
```

Vagy klónozva:

```bash
git clone https://github.com/haszno-labs/haszno-skill.git /tmp/haszno-skill-install
bash /tmp/haszno-skill-install/install.sh
```

### Lokális forrásból (fejlesztéshez):

```bash
HASZNO_SRC_DIR=~/src/haszno-labs \
  bash install.sh
```

### Eltávolítás

Töltsd le a telepítőt, és először nézd meg, mit távolítana el:

```bash
curl -fsSLo haszno-install.sh https://raw.githubusercontent.com/haszno-labs/haszno-skill/main/install.sh
bash haszno-install.sh --uninstall --dry-run
bash haszno-install.sh --uninstall
```

A bejelentkezési beállítások, más eszközök és fájlok megmaradnak. A script csak
az azonosítható, változatlan skillt és letöltéseket törli. Régi telepítésnél
az egyező CLI-linket és Claude MCP-bekötést eltávolíthatja, a jelöletlen
könyvtárakat viszont kézi átnézésre meghagyja. Ha telepítéskor megadtad a
`HASZNO_HOME`, `CLAUDE_SKILL_DIR` vagy `HASZNO_SRC_DIR` változót, használd újra.
Régi, jelöletlen `HASZNO_SRC_DIR` fejlesztői másolat frissítéséhez válassz
új `HASZNO_HOME` könyvtárat; a telepítő nem írja felül a régit.

---

## Konfiguráció

Egyszer jelentkezz be; a kulcsot a böngészőben hagyod jóvá:

```bash
haszno login
```

A telepítő rögzített kiadásokat telepít, nem a legfrissebb `main` ágat. A felülírás módja az `install.sh` elején olvasható.
A kulcsok kezeléséről: [kulcsbiztonság](skills/haszno/references/key-safety.md).

A régi `ARFUTAR_API_URL` / `ARFUTAR_API_KEY` env-változók és a `~/.config/arfutar`
könyvtár is felolvasásra kerül csendesen, ha az `~/.config/haszno` még nem létezik —
visszafelé kompatibilis.

---

## Skill betöltése Claude Code-ban

Telepítés után a skill automatikusan elérhető a `~/.claude/skills/haszno/` útvonalon.
A `haszno`, `haszno.com`, `dropshipping`, `árajánlat`, `automatika`, `termékötlet`
és hasonló kulcsszavak automatikusan betöltik.

„Hogyan…?” kérdésnél és ismeretlen hibakódnál a skill a dokumentációt olvassa: a verziótól függően
`haszno_docs_search` / `haszno_docs_read`, `haszno docs search|read` vagy
https://docs.haszno.com/llms.txt.

A repó ellenőrzései: `npm test`, `npm run check`, `npm run scan`, `bash tests/agent-guidance.sh` és
`bash tests/references.sh` (linkek, horgonyok, a leírás hossza).

Végig tud vinni egy ügynök mindennapi feladatokat ezzel a skillel? A `node scripts/eval-tasks.mjs <modell>` 38 magyar
feladatot ad neki egy kitalált boltban, színlelt szerveren, sosem valódi boltban, és tényeket ellenőriz: mit hívott meg, nem
írt-e semmit a tulajdonos igenje előtt, és jók-e a számok. A bejelentkezett `claude` parancsodat használja, és annak a keretét
fogyasztja. Ha csak néhány feladat kell, írd mögé a nevüket az `evals/tasks.json` fájlból.

---

## MCP regisztrálása Claude Code-ban

Csak a szkriptes telepítéshez kell: a bővítmény hozza a saját szerverét.

```bash
claude mcp add haszno --scope user -- node ~/.haszno/haszno-mcp/dist/index.js
```

Az `install.sh` ezt automatikusan elvégzi, ha a `claude` parancs elérhető.

---

## Haszno Shop — ingyenes piactér

A Haszno Shop egy ingyenes apróhirdetési piactér. Nincs csomag, nincs díj.

**Gyors start:**

```bash
haszno login            # egyszeri — CLI + MCP közös token
haszno shop search "iPhone 14" --json              # hirdetések keresése
haszno shop post --title "Billy polc" --category butor --price 8000 \
  --condition hasznalt --county Budapest --dry-run  # hirdetésvázlat előnézet
```

**Shop-funkciók:**

| Funkció | CLI | MCP |
|---|---|---|
| Alkudozás / ellenajánlat | `haszno shop reservation counter <id> --price <Ft>` | `haszno_shop_counter_offer` |
| Eladó ellenajánlatának elfogadása | `haszno shop reservation accept-counter <id>` | `haszno_shop_accept_counter` |
| Foglaláshoz üzenetküldés | `haszno shop reservation messages/message <id>` | `haszno_shop_list_messages` / `haszno_shop_send_message` |
| Értékelés leadása | `haszno shop reservation review <id> --rating 1-5` | `haszno_shop_review` |
| Érdeklődésre válasz | `haszno shop inquiry reply <id> --message ...` | `haszno_shop_reply_inquiry` |
| Mentett keresések + e-mail értesítő | `haszno shop saved-search add/list/remove` | `haszno_shop_save_search` / `haszno_shop_list_saved_searches` / `haszno_shop_delete_saved_search` |
| Árfigyelő | `haszno shop watch/unwatch <adId>` | `haszno_shop_watch_price` |
| Importálás külső URL-ből | `haszno shop import-url <url> [--post]` | `haszno_shop_import_from_url` |
| Hirdetésvázlat (szerveren tárolt) | `haszno shop draft show/save/clear` | `haszno_shop_get_draft` / `haszno_shop_save_draft` / `haszno_shop_clear_draft` |
| Tömeges feladás (CSV vagy képmappa) | `haszno shop post-bulk <forrás> [--from-photos] [--dry-run] [--yes]` | — |
| AI-háttér-eltávolítás | `haszno shop post --remove-bg` | `haszno_shop_remove_background` |
| Hirdetés törlése | `haszno shop delete <id>` | _(lásd `haszno_shop_set_ad_status`)_ |
| Session-token kezelés | `haszno tokens list/revoke` / `haszno logout` | — |

A piactéri kérésekben nevezd meg a Hasznót (`haszno hirdetés`, `haszno foglalás`, `add fel Hasznóra`), ettől töltődik be a
skill. A saját boltjaidról szóló kérdésekhez („hogy mennek a boltjaim?”, „mit rendeljek utána?”) a név sem kell.

A lépésenkénti munkafolyamatokért lásd `skills/haszno/references/recipes.md`
9–21. receptjeit.

---

## Kapcsolódó repók

Ez a három repó együtt alkotja a Haszno agent SDK-t:

| Repó | Leírás |
|---|---|
| [haszno-labs/haszno-cli](https://github.com/haszno-labs/haszno-cli) | `haszno` CLI — shell-ből és cron-ból |
| [haszno-labs/haszno-mcp](https://github.com/haszno-labs/haszno-mcp) | MCP szerver — Claude Desktop / Claude Code-hoz |
| [haszno-labs/haszno-skill](https://github.com/haszno-labs/haszno-skill) | Claude skill + egységes telepítő (ez a repó) |

**Hogyan működnek együtt:**

- A **skill** (`skills/haszno/SKILL.md`) megmondja az agentnek, hogy mikor és hogyan
  használja a Haszno eszközöket: MCP-t részesít előnyben interaktív Claude Desktop /
  Claude Code munkamenetben, CLI-re esik vissza, ha az MCP nem elérhető.
- A **CLI** és az **MCP** ugyanazt az API-kulcsot és konfigurációs könyvtárat
  (`~/.config/haszno`) használják, így `haszno login` (vagy az env-változók beállítása)
  egyszerre konfigurálja mindkettőt.
- Az `install.sh` (ebben a repóban) mindhárom csomagot telepíti egyetlen futtatással.

---

## Dokumentáció

Fejlesztői dokumentáció: [https://docs.haszno.com](https://docs.haszno.com)

---

## Követelmények

- `git`
- `node >= 20`
- `npm`
- `claude` _(nem kötelező — az automatikus MCP-regisztráláshoz szükséges)_

---

## Licenc

MIT — lásd [LICENSE](LICENSE).

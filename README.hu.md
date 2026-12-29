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
| Skillek témánként | `haszno-api`, `haszno-pricing`, `haszno-market-data`, `haszno-webshop`, `haszno-connect-shop`, `haszno-booking`, `haszno-orders`, `haszno-packing`, `haszno-shop-health`, `haszno-marketing`, `haszno-restaurant-gym`, `haszno-supplier`, `haszno-szamlazo`, `haszno-szamlazzhu`, `haszno-watchers`, `haszno-pages`: az ügynök csak azt tölti be, ami a feladathoz kell |
| Parancsok | `/haszno:setup`, `/haszno:status`, `/haszno:prices`, `/haszno:google`, `/haszno:webshop`, `/haszno:orders`, `/haszno:texts`, `/haszno:restock`, `/haszno:pack`, `/haszno:security`, `/haszno:feedback` |
| Üzleti feladatok | `haszno-ceo`, `haszno-profit`, `haszno-competitors`, `haszno-conversion`, `haszno-autofix`, `haszno-launch`, `haszno-growth`, `haszno-developer`, `haszno-learn` |
| Gyorsparancsok | `/haszno:ceo`, `/haszno:profit`, `/haszno:competitors`, `/haszno:conversion`, `/haszno:autofix`, `/haszno:launch`, `/haszno:growth`, `/haszno:developer`, `/haszno:learn` |
| Szakértő ügynökök | `pricing-advisor` (árazás), `order-advisor` (rendelések), `google-advisor` (Google), `webshop-builder` (webshop), `integration-engineer` (fejlesztés a Haszno API-ra) |
| Indulás | Néhány sor tudnivaló, csak olyan mappában, amely használja a Hasznót |

A bővítmény nem gyűjt használati adatot. Hogy melyik rész működik, az az eszközödtől függ; a skillek és az
MCP-szerver a közös rész.

Az `install.sh` külön út: a `haszno` parancssori eszközt, egy helyi MCP-szervert és a fő skillt telepíti.

---

## Mit tud?

| Terület | Parancs vagy skill | Útmutató |
|---|---|---|
| Bolt és rendelések | `/haszno:status`, `/haszno:orders` | [Webshop](https://docs.haszno.com/hu/webshop.html) |
| Termékek és árazás | `/haszno:prices`, `/haszno:texts` | [Automatizmusok](https://docs.haszno.com/hu/automations.html) |
| Készlet, utánrendelés, csomagolás | `/haszno:restock`, `/haszno:pack` | [Utánrendelés](https://docs.haszno.com/hu/restock.html) |
| Webshop-szerkesztő | `/haszno:webshop` | [Webshop](https://docs.haszno.com/hu/webshop.html) |
| Piaci és SEO-adatok | `/haszno:google`, `haszno-market-data` | [Adat-API](https://docs.haszno.com/hu/data-api.html) |
| Marketing és blog | `haszno-marketing`; cikkek: `haszno-webshop` | [Marketing](https://docs.haszno.com/hu/marketing.html) |
| Stúdió: képek és videók | kérd a saját szavaiddal; kreditbe kerül | [Stúdió](https://docs.haszno.com/hu/studio.html) |
| Eredmény privát oldalon | `haszno-pages` | [Mit tud a Haszno?](https://docs.haszno.com/hu/capabilities.html) |
| Figyelők és automatizmusok | `haszno-watchers`, `haszno-pricing` | [Automatizmusok](https://docs.haszno.com/hu/automations.html) |
| Időpontfoglalás | `haszno-booking` | [Időpontfoglalás](https://docs.haszno.com/hu/booking.html) |
| Étterem és edzőterem | `haszno-restaurant-gym` | [Étterem](https://docs.haszno.com/hu/restaurant.html) |
| Számlák | `haszno-szamlazzhu`, `haszno-szamlazo` (egyelőre tesztszámlák) | [Számlák](https://docs.haszno.com/hu/invoices.html) |
| Boltbiztonság és telepítések | `/haszno:security`; vagy kérdezd: „kint van már az új verzió?” | [Telepítések](https://docs.haszno.com/hu/deployments.html) |

Parancs nem is kell: kérd a saját szavaiddal, és az ügynök kiválasztja a skillt. A teljes lista, azzal együtt, hogy mit mondj, és melyik
eszközzel kezdi: [területek térképe](skills/haszno/references/capability-map.md). Minden, amit a Haszno tud:
[Mit tud a Haszno?](https://docs.haszno.com/hu/capabilities.html).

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

Hogyan marad friss: [Frissítések](#frissítések).

Nem kéred az induláskor megjelenő tudnivalókat? Állítsd be a `HASZNO_PLUGIN_CONTEXT=off` változót ott, ahonnan az ügynököt indítod.

Korábban a lenti szkripttel telepítettél? Távolítsd el, amit az telepített, különben a skill és az eszközök kétszer jelennek
meg: lásd az eltávolításról szóló részt (ez a `haszno` parancsot is leveszi). Ha a parancsot megtartanád, csak a régi
MCP-szervert (`claude mcp remove haszno --scope user`) és a `~/.claude/skills/haszno` mappát töröld.

Csak a skillek, bármely más ügynökhöz: `npx skills add haszno-labs/haszno-skill`. Mindet telepítsd: a témánkénti skillek a
`haszno` skillre hivatkoznak.

---

## Használat a webes Claude Code-ban

A [claude.ai/code](https://claude.ai/code) a claude.ai csatlakozóidból veszi az eszközöket:

1. A claude.ai-on nyisd meg a Settings → Connectors részt ([claude.ai/customize/connectors](https://claude.ai/customize/connectors)). Ha a Haszno már
   ott van, előbb töröld, hogy ne legyen kétszer bekötve.
2. Add custom connector, a cím `https://haszno.com/api/mcp?tools=all`. A `?tools=all` nélkül a claude.ai csatlakozója csak az alapeszközöket sorolja fel.
3. Jelentkezz be a Hasznóba, és engedélyezd az írást, ha az ügynök módosíthat is.
4. Indíts új munkamenetet a Claude Code-ban: az eszközök már ott vannak.

A saját gépeden elég a fenti bővítmény, vagy csak a szerver: `claude mcp add --transport http haszno https://haszno.com/api/mcp`.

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

A feltöltött skill magától nem tud frissülni: új változat után készítsd el és töltsd fel újra. A saját verzióját tudja. Ha egy parancs benne maradna a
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

## Frissítések

| Hogyan telepítetted | Mi történik |
|---|---|
| Claude Code, `npx plugins add` | A Claude Code magától frissíti: a parancs ezt bekapcsolja, hacsak nemet nem mondasz |
| Claude Code, `/plugin marketplace add` | Kikapcsolva indul. Futtasd egyszer a `/haszno:setup` parancsot (megkérdezi, és az igened után bekapcsolja), vagy: `/plugin` → Marketplaces → haszno |
| Codex | A Codex magától frissíti, amikor a terminálban elindítod. Ha az indulási szkriptünk változott, újra jóváhagyást kér rá |
| `install.sh` | A skill naponta egyszer új kiadást keres, és egy nappal azután, hogy először látta, magától frissül, lásd lent. A `haszno` parancs és a helyi MCP-szerver nem: egy sorban szólunk, ha van újabb |
| Feltöltve a claude.ai-ra vagy az asztali Claude appba | Magától nem tud frissülni. Töltsd fel az új fájlt |
| `npx skills add` | Kézzel: `npx skills update` |
| Saját `git clone` vagy másolat | Kézzel: `git pull`, majd másold át újra |

A Claude Code az első üzeneted után nagyjából tíz percen belül néz utána, és az új változat a következő munkamenetben él. Közvetlenül
a `main` ág legfrissebb állapotát követi: nem vár kiadásra, sem egy napot. Kézzel, vagy más eszközben: `claude plugin marketplace update haszno && claude plugin
update haszno@haszno`, illetve futtasd újra a telepítő parancsot.

### Az `install.sh` által telepített skill

Akkor néz új kiadás után, amikor elindítod a Claude Code-ot: a háttérben, naponta legfeljebb egyszer. Ha nincs internet, nem történik
semmi. Frissítés után a következő munkamenet elején egy sor mondja meg, melyik verzió jött és mi változott. Más ügynök ezt nem
indítja el, ott a `now` parancsot te futtatod.

```bash
node ~/.claude/skills/haszno/update/update.mjs status   # verzió, be van-e kapcsolva, utolsó ellenőrzés és hiba, mi vár
node ~/.claude/skills/haszno/update/update.mjs back     # vissza az előző verzióra
node ~/.claude/skills/haszno/update/update.mjs off      # ne frissüljön magától; az „on” visszakapcsolja
node ~/.claude/skills/haszno/update/update.mjs now      # frissítsen most, várakozás nélkül; megmondja, milyen régi a kiadás
```

A `HASZNO_SKILL_AUTO_UPDATE=0` változó is kikapcsolja, a telepítő futtatásakor is.

- Csak ennek a tárolónak a közzétett kiadását telepíti, és a tiédnél régebbit soha.
- Kétszeresen is vár egy napot: a GitHub szerint a kiadás és a fájlja legalább 24 órás, és a te géped is legalább 24 órával korábban
  látta pontosan ugyanezt a tartalmat. Az új verzió tehát leghamarabb egy nappal azután jön, hogy a géped először látta, a Claude Code
  következő indításakor. Ha közben változik a tartalom, a nap újraindul, és szólunk.
  A napnak a géped órája és a GitHub órája szerint is le kell telnie.
- Maga a telepítő nem vár: az `install.sh` azonnal a legújabb kiadást teszi fel, bármilyen friss is.
- Ha a Haszno bővítmény is telepítve van a Claude Code-ban, ez a példány nem frissül: a Claude Code ilyenkor a bővítményét használja. A
  kettőből egyet tarts meg.
- A frissítéskor nyitva lévő munkamenet onnantól az új oldalakat olvassa. Ha csak az újakat szeretnéd, indíts új munkamenetet.
- A kiadásnak egyeznie kell a címkéjével, a `main` ág egy commitjával és minden fájl ujjlenyomatával. Utána a már nálad lévő verzió
  biztonsági ellenőrzése átnézi az új fájlokat. Ha bármi nem stimmel, a mostani marad, és szólunk. Ha csak a te
  verziód egyik szabálya állít meg egy rendes kiadást, a következő átmehet, vagy futtasd újra a telepítőt: az ezeket nem ellenőrzi.
- Változtattál a skillen? Akkor nem írjuk felül: megmondjuk, min változtattál, és hogyan válthatsz át.
- Amitől nem véd meg: ha valaki átveszi a GitHub-fiókunkat, és ez egy napig nem tűnik fel. Az ellenőrzés ismert mintákat talál meg, nem minden rossz szándékot.

**A 0.7.0 előtt telepítettél a szkripttel?** Az a példány még nem tud magától frissülni. Futtasd le még egyszer a telepítőt, onnantól
tud. Windowson a szkript csak WSL-ben működik; anélkül a bővítményt használd.

---

## Konfiguráció

Egyszer jelentkezz be; a kulcsot a böngészőben hagyod jóvá:

```bash
haszno login
```

A telepítő kiadott verziókat telepít, nem a legfrissebb `main` ágat. A felülírás módja az `install.sh` elején olvasható.
A kulcsok kezeléséről: [kulcsbiztonság](skills/haszno/references/key-safety.md).

A régi `ARFUTAR_API_URL` / `ARFUTAR_API_KEY` env-változók és a `~/.config/arfutar`
könyvtár is felolvasásra kerül csendesen, ha az `~/.config/haszno` még nem létezik —
visszafelé kompatibilis.

---

## Skill betöltése Claude Code-ban

A bővítménnyel a skillek a következő munkamenetben már ott vannak. A szkript a fő skillt a `~/.claude/skills/haszno/` helyre telepíti.
Az ügynök a skill leírása alapján tölti be: mindenhez, ami a Hasznóról szól, és a mindennapi bolti kérdésekhez is, például „hogy
mennek a boltjaim?” vagy „mit rendeljek?”, akkor is, ha a Hasznót nem említed.

„Hogyan…?” kérdésnél és ismeretlen hibakódnál a skill a dokumentációt olvassa: a verziótól függően
`haszno_docs_search` / `haszno_docs_read`, `haszno docs search|read` vagy
https://docs.haszno.com/llms.txt.

A repó ellenőrzései: `npm test`, `npm run check`, `npm run scan`, `bash tests/agent-guidance.sh` és
`bash tests/references.sh` (linkek, horgonyok, a leírás hossza).

Ha olyasmi változik, amit az emberek telepítenek, kell egy új `version` a `package.json`-ba (és a `.codex-plugin/plugin.json`-ba), és egy
sor a felhasználóknak a `scripts/changes.json`-ba; a `node scripts/release.mjs check` szól, ha hiányzik, a `node scripts/release.mjs accepted` pedig
akkor, ha a legutóbbi kiadás példányai nem fogadnák el. A skill egy oldalára új kivételt a `scripts/scan-allow.json`-ban soha nem
fogadnak el: ha az ellenőrzés megállít egy oldalt, az oldalt kell átírni. A beolvasztás után a release
workflow készíti el a címkét és a kiadást.

Végig tud vinni egy ügynök mindennapi feladatokat ezzel a skillel? A `node scripts/eval-tasks.mjs <modell>` 59 magyar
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

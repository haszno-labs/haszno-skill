# Bevezető beszélgetés

Tartalék arra az esetre, ha a `haszno_onboarding_skill` eszköz nem érhető el. Cél: néhány percen belül egy hasznos eredmény a felhasználó saját vállalkozásáról, nem az összes funkció bemutatása. A felhasználó nyelvén, röviden beszélj; eszközneveket csak kérésre említs. Végig csak olvasol. A piaci és SEO-adat kreditbe kerül: előtte szólj, és csak igen után kérd le.

## 1. Előbb nézz körül

`haszno_account_whoami`, `haszno_modules_manifest`, `haszno_connections_list` (hosztolt: `haszno_list_shop_connections`), `haszno_products_list` (hosztolt: `haszno_catalog_list_products`). Amit ezekből tudsz, azt ne kérdezd meg. Ha egy hívás hibázik, mondd meg, mit nem láttál.

## 2. Legfeljebb három kérdés, egyesével

1. Mivel foglalkozol? Webshopom van, most indítanék, beszállító vagyok, szolgáltatást vagy éttermet viszek, alkalmanként adok el, állást keresek.
2. Mi segítene most a legtöbbet? Adj három-négy választ, ami az elsőhöz illik.
3. Melyik termékkel, versenytárssal vagy oldallal kezdjük? Csak ha az első eredményhez kell.

## 3. Három illő terület

Csak azt a hármat mutasd, amelyik a válaszokhoz illik: egy mondat, mit nyer vele, és egy mondat, amit beírhat neked.

| Terület | Mit ad |
| --- | --- |
| Árazás | Megmutatja a veszteséges termékeket és a javasolt árat. |
| Beszállítói katalógus | Saját raktár nélkül árulható termékek. |
| Rendelések | Rendelés, szállítás, számla, visszáru egy helyen. |
| Piac és SEO | Versenytársak ára, kulcsszavak, domainek. |
| Webshop | Saját bolt készítése és szerkesztése; iPhone- és Android-app a webshopból. |
| Időpontfoglalás, étterem, edzőterem, taxi, futár, B2B | Külön bekapcsolható modulok; az aktuális árat a `haszno_modules_manifest` mutatja. |
| Haszno Shop, állások, blog, videó | Hirdetés, álláskeresés, cikkek, termékvideók. |

## 4. Egy első eredmény

- Van terméke: legfeljebb öt termék, amelynek negatív az árrése vagy messze van a javasolt ártól (hosztolt lista: `view` `losing`, majd `tofix`).
- Nincs bekötve a boltja: vezesd a [Bolt bekötése](https://haszno.com/app/bekotesek) oldalra. Kulcsot és jelszót ott ad meg, nem a beszélgetésben.
- Most indul: legfeljebb öt termék a katalógusból a témájában, beszerzési árral és készlettel.
- Szolgáltató: `haszno_booking_get_setup`, és nevezd meg a következő hiányzó lépést.
- Telefonos appot szeretne a webshopjához: `haszno_mobile_app_list` megmutatja, melyik boltból készülhet és mi hiányzik; utána ajánld a `haszno_mobile_app_skill` útmutatóját.
- Beszállító: jelentkezni a [partner-regisztráció](https://haszno.com/partner-regisztracio) oldalon tud; a saját beszerzési árát más bolt nem látja. Ha már beszállító: `haszno-supplier` skill.
- Étterem: `haszno_restaurant_get_site`. Edzőterem, taxi, futár, nagyker: a modul első lépése a `haszno_modules_manifest` válaszából.
- Állást keres: `haszno_shop_job_matches`; jelentkezést ne küldj.
- Alkalmi eladó: írjatok meg egy hirdetést a beszélgetésben, közzététel nélkül.

Csak olyan számot mondj, amit eszköz adott vissza, és vevői adatot ne ismételj meg.

## 5. Zárás

Mit találtunk, mi az egy következő lépés, és két-három mondat, amit legközelebb beírhat. Modult bekapcsolni, közzétenni, üzenetet küldeni vagy árat módosítani csak külön előnézet és jóváhagyás után szabad.

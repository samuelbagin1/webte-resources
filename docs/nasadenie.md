# Nasadenie

Tu nájdeš, ako správca zapne GitHub Pages, čo sa deje po zlúčení do `main`, ako web publikovať, overiť a vrátiť, a ako ho nasadiť na školský server.

## Čo tu nájdeš

- [Ako funguje nasadenie](#ako-funguje-nasadenie)
- [Jednorazové nastavenie](#jednorazové-nastavenie)
- [Po prvom nasadení](#po-prvom-nasadení)
- [Publikovanie a návrat na staršiu verziu](#publikovanie-a-návrat-na-staršiu-verziu)
- [Overenie nasadenia](#overenie-nasadenia)
- [Školský server](#školský-server)
- [Skúška podadresára na vlastnom počítači](#skúška-podadresára-na-vlastnom-počítači)
- [Súvisiace](#súvisiace)

## Ako funguje nasadenie

Workflow `.github/workflows/deploy.yml` má tri kroky (joby):

| Job | Čo robí |
|---|---|
| `gate` | overí, že Pages sú zapnuté, a vyberie commit na publikovanie |
| `build` | `npm ci`, `npm run build` s `NEXT_PUBLIC_BASE_PATH=/webte-resources`, `npm run export:check`, nahratie `out/` |
| `deploy` | publikuje nahraté súbory do prostredia `github-pages` |

Spúšťa sa dvoma spôsobmi a vždy iba z vetvy `main`:

- **Automaticky** po úspešnom behu CI pre push do `main`.
- **Ručne** cez Actions → Deploy → Run workflow.

Commit, pri ktorom CI zlyhá, sa nepublikuje: automatický beh sa spustí iba po úspešnom CI a ručný beh overí, že commit taký beh má. E2E testy sa druhýkrát nespúšťajú, lebo `deploy.yml` nadväzuje na výsledok CI (`workflow_run`) a sám iba zostaví web s podadresárom. Odkazy tohto buildu overí `export:check`.

Ak medzičasom do `main` pribudol novší commit, starší sa automaticky nepublikuje. Keď CI novšieho commitu zlyhá, ostane na webe predchádzajúca verzia. Starší zelený commit vtedy publikuj ručne.

Na vetvách a v pull requestoch sa `deploy.yml` nespúšťa.

## Jednorazové nastavenie

Robí ho vlastník repozitára. Kým ho neurobíš, nič sa nepublikuje.

1. Repozitár musí byť verejný (na bezplatnom pláne GitHubu sú Pages iba pre verejné repozitáre).
2. Settings → Pages → Build and deployment → Source: **GitHub Actions**.
3. Settings → Environments → `github-pages` (vytvorí ho zapnutie Pages alebo prvé nasadenie): v časti Deployment branches nechaj povolenú iba vetvu `main`.
4. Zlúč vetvu do `main`. Ak už zlúčená je, spusti Actions → Deploy → Run workflow.

**Zlúčenie pred zapnutím Pages:** CI prebehne ako zvyčajne. Beh `Deploy` skončí chybou v jobe `gate` (krok `configure-pages`: „Get Pages site failed“) a nič sa nepublikuje. Vetva `main` tým nie je dotknutá. Po zapnutí Pages spusti `Deploy` ručne.

Súbor `.nojekyll` netreba: workflow publikuje nahraté súbory tak, ako sú, bez Jekyllu, takže priečinok `_next/` ostáva dostupný. `upload-pages-artifact` navyše skryté súbory do nahrávky nezaradí.

## Po prvom nasadení

Adresu webu ukáže job `deploy` (pre projektové Pages má tvar `https://<účet>.github.io/webte-resources/`).

1. Zapíš ju do `SITE_URL` v `lib/site.ts`, celú s podadresárom a bez koncovej lomky.
2. Spusti `npm run docs`.
3. Commitni a zlúč do `main`.

Čo sa tým zmení:

- v `skills/webte-tutor/SKILL.md` sa vyplní blok s adresou webu, takže asistent vie posielať úplné odkazy,
- `llms.txt` a `llms-full.txt` budú mať pri ďalšom builde úplné adresy namiesto ciest.

Kým je `SITE_URL` vyplnená, build pre iné miesto potrebuje premennú `NEXT_PUBLIC_SITE_URL` (pozri [Školský server](#školský-server)).

Skill sa dá nainštalovať až vtedy, keď je v `main` a repozitár je verejný ([ai.md](ai.md#skill-webte-tutor)).

## Publikovanie a návrat na staršiu verziu

| Potrebujem | Postup |
|---|---|
| publikovať aktuálny `main` | Actions → Deploy → Run workflow, vetva `main`, pole `sha` prázdne |
| rýchlo vrátiť staršiu verziu | to isté a do poľa `sha` zadaj commit z `main` s úspešným CI |
| vrátiť zmenu natrvalo | `git revert` chybného commitu a zlúčenie do `main` |

Vrátiť sa dá iba na commit, ktorý už obsahuje nasadenie (skript `export:check`). Re-run starého behu `Deploy` publikuje jeho commit, aj keď je v `main` novší.

Ručný návrat cez `sha` platí iba do ďalšieho zlúčenia do `main`. Preto po ňom chybu oprav alebo urob `git revert`.

## Overenie nasadenia

1. Beh `Deploy` je zelený a job `deploy` ukazuje adresu.
2. Domovská stránka sa načíta s písmom a štýlmi.
3. Lekcia `css/tabulka/`: náhľad sa vykreslí, kroky menia tabuľku. V lekcii `css/grid/` menia tlačidlá Mobil, Tablet a Desktop počet stĺpcov.
4. Lekcia `javascript/fetch/`: skutočná požiadavka vráti dáta zo súboru `api/data.json`.
5. `Ctrl K` (`⌘ K`) otvorí vyhľadávanie a výsledok vedie na lekciu.
6. Neexistujúca adresa ukáže stránku 404 webu.
7. V konzole prehliadača nie sú chyby (okrem tých, ktoré lekcia vyvoláva zámerne).

## Školský server

Web sú statické súbory v `out/`. Server nepotrebuje Node.js.

**Build.** `NEXT_PUBLIC_BASE_PATH` je cesta, pod ktorou web pobeží, bez koncovej lomky. `NEXT_PUBLIC_SITE_URL` je celá verejná adresa; prázdna hodnota znamená odkazy v `llms.txt` bez domény.

```bash
# koreň domény
NEXT_PUBLIC_SITE_URL= npm run build
npm run export:check

# podadresár /webte
NEXT_PUBLIC_SITE_URL= NEXT_PUBLIC_BASE_PATH=/webte npm run build
NEXT_PUBLIC_BASE_PATH=/webte npm run export:check
```

Obsah priečinka `out/` (nie priečinok samotný) skopíruj do priečinka, ktorý server servíruje na danej ceste, napríklad `rsync -a --delete out/ pouzivatel@server:/var/www/html/webte/`. Prepínač `--delete` zmaže v cieli všetko, čo v `out/` nie je, preto ho použi iba na priečinok vyhradený pre tento web.

**Server musí:**

- pre cestu s koncovou lomkou vrátiť `index.html` a cestu bez lomky presmerovať na cestu s lomkou,
- pri neexistujúcej adrese vrátiť `404.html` so stavom 404,
- posielať správne MIME typy (`.js`, `.css`, `.json`, `.xml`, `.txt`, `.woff2`, `.ico`) a textové súbory v UTF-8,
- súbory v `_next/static/` ukladať do cache natrvalo (majú v názve odtlačok obsahu) a HTML a ostatné súbory pri každom použití overiť.

Používaj HTTPS. Cez obyčajné HTTP prehliadač nesprístupní schránku, takže tlačidlo „Kopírovať“ nefunguje.

### Apache

Súbor `.htaccess` v priečinku webu. Server musí pre priečinok povoliť `AllowOverride FileInfo Indexes` a mať moduly `mod_dir`, `mod_mime` a `mod_headers`. V `ErrorDocument` uveď cestu s podadresárom (v koreni domény `/404.html`).

```apache
DirectoryIndex index.html
ErrorDocument 404 /webte/404.html

AddDefaultCharset utf-8
AddType text/javascript .js
AddType application/json .json
AddType application/xml .xml
AddType font/woff2 .woff2
AddCharset utf-8 .js .json .xml

<IfModule mod_headers.c>
  Header set Cache-Control "no-cache"
  <If "%{REQUEST_URI} =~ m#/_next/static/#">
    Header set Cache-Control "public, max-age=31536000, immutable"
  </If>
</IfModule>
```

### nginx

Súbory sú v `/var/www/html/webte/`. Pri koreni domény vynechaj `/webte` v oboch `location` aj v `error_page`.

```nginx
location /webte/ {
    root /var/www/html;
    index index.html;
    error_page 404 /webte/404.html;
    charset utf-8;
    charset_types text/plain text/css application/javascript application/json text/xml;
    add_header Cache-Control "no-cache";
}

location /webte/_next/static/ {
    root /var/www/html;
    add_header Cache-Control "public, max-age=31536000, immutable";
}
```

`include mime.types;` z predvolenej konfigurácie nginx musí ostať zapnutý.

## Skúška podadresára na vlastnom počítači

`scripts/serve-out.mjs` s premennou `NEXT_PUBLIC_BASE_PATH` servíruje `out/` pod podadresárom ako GitHub Pages; cesty mimo neho vrátia 404.

```bash
NEXT_PUBLIC_BASE_PATH=/webte-resources npm run build
NEXT_PUBLIC_BASE_PATH=/webte-resources npm run export:check
NEXT_PUBLIC_BASE_PATH=/webte-resources node scripts/serve-out.mjs 4310
```

Web je na `http://localhost:4310/webte-resources/`. Pred `npm run e2e` zostav web znova bez premennej.

`export:check` číta odkazy v HTML, CSS a `llms` súboroch. Adresy, ktoré skladá až JavaScript (náhľad, ukážkové `api/`, výsledky vyhľadávania), over v prehliadači.

## Súvisiace

- [Testovanie a CI](testovanie.md)
- [ADR 0023: nasadenie po CI](rozhodnutia/0023-nasadenie-po-ci.md)
- [AI asistenti](ai.md)
- [PLAN.md, §10 Nasadenie](../PLAN.md)

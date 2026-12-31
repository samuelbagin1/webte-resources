# Testovanie

Tu nájdeš, ako spustiť unit, komponentové a E2E testy a kontroly exportu, ako E2E nachádza lekcie samo a čo robí CI.

## Rýchly prehľad

| Čo | Príkaz | Kde sú testy |
|---|---|---|
| Unit a komponenty (Vitest, jsdom) | `npm test` | `tests/*.test.ts`, `tests/components/` |
| Typy | `npm run typecheck` | |
| Lint | `npm run lint` | |
| Obsah lekcií (frontmatter, číslovanie, scenáre, odkazy) | `npm run content:check` | `lib/content/check*.ts`, pozri [obsah.md](obsah.md#nová-lekcia) |
| Aktuálnosť generovanej dokumentácie, odkazy a kotvy v nej | `npm run docs:check` | `scripts/build-docs.mjs` |
| E2E a prístupnosť (Playwright, Chromium) | `npm run build` a potom `npm run e2e` | `tests/e2e/` |
| Rozpočet JavaScriptu prvého načítania | `npm run build` a potom `npm run budget` | `scripts/check-budget.mjs` |
| Odkazy a súbory v exporte (aj pod podadresárom) | `npm run build` a potom `npm run export:check` | `scripts/check-export.mjs`, pozri [nasadenie.md](nasadenie.md#skúška-podadresára-na-vlastnom-počítači) |
| Build a E2E naraz | `npm run e2e:full` | |

Pred prvým E2E behom nainštaluj prehliadač: `npx playwright install chromium` (v CI aj `--with-deps`).

## E2E

E2E bežia nad hotovým exportom `out/`, nie nad `next dev`. `playwright.config.ts` spustí `scripts/serve-out.mjs` (malý statický server s podporou `trailingSlash`) na porte 4310. Preto treba mať aktuálny `npm run build`; `npm run e2e` build nespúšťa.

Dva projekty: `desktop` (Desktop Chrome) a `mobile` (375 × 812, dotykové). Spustenie jedného: `npx playwright test --project=mobile`. Ladenie jedného súboru: `npx playwright test tests/e2e/tabulka.spec.ts --headed`.

### Ako sa nachádzajú lekcie

`tests/e2e/content.ts` volá `listLessons()` z `lib/content` (v produkčnom režime, takže bez konceptov, rovnako ako build). Súbor `lessons.spec.ts` z toho pri načítaní vygeneruje jeden test na lekciu. Nová lekcia v `content/` teda dostane E2E test sama, bez úpravy testov. Ak lekcia v strome je, ale v `out/` nie, test zlyhá s výzvou spustiť build.

### Čo kontroluje test lekcie

1. Stránka odpovie 200 a má `<h1>`.
2. Žiadna chyba v konzole ani výnimka stránky.
3. Pri každej scéne (`[data-slot="step-player"]`) s iframe (nie pri canvas, HTML, modelovej, sieťovej, úložiskovej a trace scéne): iframe náhľadu je pripravený, čo sa pozná podľa atribútu `data-sandbox-ready="true"` na obale náhľadu (nastavuje ho `Scene` zo stavu mosta sandboxu).
4. Prejde všetky kroky tlačidlom „Ďalší krok“. Pri každom kroku musí byť v paneli „Čo sa zmenilo“ aspoň jeden riadok zmeny alebo text „Bez viditeľnej zmeny“.
5. Na poslednom kroku každej scény sa stránka zmestí do šírky viewportu.
6. Žiadny odkaz na stránke nemá v adrese `{`, `}` ani `%7B` (nevyhodnotený výraz z MDX).
7. Axe sken s pravidlami `wcag2a` a `wcag2aa` bez porušení vo svetlom aj tmavom režime (`expectNoAxeViolationsBothThemes` mení `prefers-color-scheme`).

Sieťová scéna vykreslí iframe až v poslednom kroku. Jeho stav a samostatný náhľad s prepínačmi overuje špecifický test lekcie. Sieťový model sa overuje cez pevné časy a hranice stavov, lebo simulácia neposiela reálne požiadavky.

### Oblasti scény

Na počítači má scéna oblasti „Kód“, „Výsledok“ a „Zmeny a vysvetlenie“. Panel „Čo sa zmenilo“ a vysvetlenie kroku hľadaj v poslednej z nich alebo v celej scéne, nie vo „Výsledku“. DOM scéna má navyše oblasť „Nástroje ukážky“ so stromom, navigátorom a konzolou.

### Mobil

Špecifikácie importujú `test` a `expect` z `tests/e2e/test.ts`, nie z `@playwright/test`. Jeho `page.goto` počká, kým sú tlačidlá a polia hydratované; klik pred hydratáciou by sa stratil.

Na mobile je scéna v záložkách „Kód“ a „Výsledok“. Pomocníci `showResult` a `showCode` v `tests/e2e/helpers.ts` na záložku prepnú; na desktope nič nerobia.

### Špecifické testy

- `tabulka.spec.ts`: odkaz `#krok-a-6` otvorí šiesty krok, šípka doprava posunie o krok a vzorec v ihrisku `nth-child` vyfarbí správne odseky. V katalógu, kde má ukážka kód v záložkách, majú po prepnutí na Tailwind položky rovnakú polohu ako v CSS. Ďalej: po skoku, návrate a odkaze na krok ukazuje panel zmien tie isté riadky ako pri prechode po poradí, počas zacielenia neukazuje riadky predchádzajúceho kroku a kláves `?` otvorí skratky (dialóg prejde axe). Kláves `T` stráži `tests/components/scene-shortcuts.test.tsx`.
- `html.spec.ts`: stavebnica klávesnicou, ťahaním a cez ponuku, filter a detail atlasu a zhoda štítkov `display` s Chromiom. Scéna s `data-scene="html"` iframe nemá, preto ho `lessons.spec.ts` pri nej nečaká.
- `uvod.spec.ts`: zvýraznenie HTTP kódu a výber paketu, časová os, statické pakety pri obmedzenom pohybe, prepínače vrstiev, reakcia DOM v izolovanom iframe a odolnosť statického servera pri `//`.
- `dom.spec.ts`: po pripojení pripraveného iframe otvorí výsledok a overí doplnené prvky parsera, zmenu poradia formulárov, navigáciu bez doctype, počty bielych uzlov, živú kolekciu a úmyselnú výnimku. Jednotkové testy prehrávajú rovnaké lekcie v jsdom a overujú diff.
- `dom-interactions.spec.ts` pokrýva prepnutie vrstiev, konzolu, inertný vstup, delegovanie udalostí, obmedzený pohyb a klávesnicové poradie. Vitest prehrá aj všetky nové kroky a uloží riadky panelu do snapshotov.
- `explanations.spec.ts`: prepínač Vysvetlenie v hornej lište (bez bliknutia a posunu, iná karta, axe pri 360 px) a to, že Atlas HTML tagov ostane viditeľný a lišta sa neprekrýva. `shell.spec.ts` overuje pamäť bočného panela.
- `pages.spec.ts`: domov, stránka kapitoly a glosár sa načítajú bez chýb, prejdú axe v oboch režimoch a Ctrl+K otvorí vyhľadávanie.
- `home.spec.ts`: postup, „Pokračuj“, vymazanie, stabilita rozloženia, zakázané úložisko, skôr dokončené lekcie v paneli, filter a kotvy glosára, pojmy vo vyhľadávaní a `<Term>` klávesnicou aj dotykom.
- `quality.spec.ts`: posun rozloženia pri načítaní a krokovaní troch vzorových stránok, poloha kódu v HTML bez bočného panela (stav počas načítania), žiadne vodorovné pretečenie na 360 px na všetkých stránkach, axe na stránkach kapitol a na 404, preskočenie na obsah a návrat fokusu z vyhľadávania. Šírkové a axe testy bežia iba v projekte `mobile`.
- `step-link.spec.ts`: odkaz a `hashchange` posunú na scénu s fokusom, zmena kroku neposúva.
- `javascript.spec.ts`, `katalog.spec.ts`, `fields.spec.ts`, `ai.spec.ts` a `rendering.spec.ts`: trace scény, katalóg vizualizérov (každý má sekciu v zozname `SECTIONS`), kontrast polí formulárov, stránka a nástroje pre AI, lekcia 3.1.
- `defects.spec.ts`: poloha ovládania krokov na mobile, riadok cookie v lekcii o úložiskách, šírka `/katalog` a omrvinky.

Postup sa ukladá do `localStorage`; každý test má vlastný kontext, takže začína bez neho.

Lekcia 3.1 má snímky zdroja a riadkov zmien v `tests/rendering-runtime.test.ts`. JSDOM číta DOM a CSSOM, rozmery pre tento test dodáva fixture. Playwright overuje skutočný layout, a kartu skrývania (klik, fokus a posun susedného tlačidla). Hlasový výstup `ReaderPreview` so simulovaným slovenským hlasom overuje `tests/components/rendering.test.tsx`.

## Testy s pevným počtom

Niekoľko testov stráži hranicu, ktorú nový obsah môže prekročiť. Ostatné počty (lekcie, kapitoly) sa berú z `content/`.

| Test | Hranica | Kedy ju upraviť |
|---|---|---|
| `tests/trace-content.test.ts` | presný počet trace scenárov v obsahu | po zámernom pridaní alebo odobraní trace scenára zmeň číslo v tom istom commite |
| `tests/ai-content.test.ts` | glosár má 50 až 80 pojmov | pridávaj iba pojmy, ktoré lekcia vysvetľuje; ak hranicu treba posunúť, povedz to používateľovi a uveď dôvod v commite |

## Trace scenáre a `verify`

Trace je ručne napísaný model ([ADR 0003](rozhodnutia/0003-trace-s-overenim.md)). Preto má každý scenár funkciu `verify` a `tests/trace-content.test.ts` aj `npm run content:check` spustia zobrazený kód v Node `vm` (`lib/trace/run-trace.ts`). Poradie je ako v prehliadači: skript je prvý task, po každom tasku sa vyprázdnia všetky microtasky (`vm` kontext s `microtaskMode: "afterEvaluate"`), potom nasleduje časovač s najnižším virtuálnym časom, pri zhode skôr naplánovaný. Nekonečné plánovanie skončí chybou (najviac 1000 taskov, 1 s na task). Vlastnosti behu overuje `tests/run-trace.test.ts`. Model prehliadača nezahŕňa vykresľovanie, udalosti, `fetch` ani 4 ms minimum vnorených časovačov.

| `verify` | Porovná | Neporovná |
|---|---|---|
| `verifyConsole` | text, poradie a riadok každého výpisu vrátane názvu zachytenej chyby; riadok výpisu musí patriť do `lines` kroku | stavy scope, hľadanie mena, držanie scope |
| `verifyLanes` | navyše poradie naplánovania a spustenia callbackov po krokoch, druh frontu, FIFO a výpisy | rámce na stacku bez callbacku, okamih presunu z Web APIs do Task Queue, fázu event loopu, pokračovanie po `await` |
| `verifyChain` | navyše pre články s `line` vstup, návratovú hodnotu alebo chybu, preskočenie a poradie; hodnotu `finally` nie | zdrojový článok bez `line` |
| `verifyMemory` | navyše po každom kroku mená premenných deklarovaných na najvyššej úrovni, primitívne hodnoty, kľúče objektov a identitu objektov (rovnaké číslo = ten istý objekt, iné číslo = iný objekt) | kde engine hodnoty ukladá, garbage collection, premenné vnútri funkcií a blokov |
| `verifyReach` | to isté ako `verifyMemory` pre dosiahnuteľnú časť stavu a pre `window` (náhradný objekt); v modeli navyše, že objekty zmiznú iba vo fáze sweep a práve nedosiahnuteľné | kedy a či engine pamäť uvoľní |

Pri `verifyMemory` musí krok končiť na hranici príkazu na najvyššej úrovni, lebo za jeho posledný riadok sa vkladá sonda. Kroky sa musia vykonávať v poradí. Chybu, ktorú má lekcia ukázať, zachyť v kóde cez `try` a `catch` a vypíš `chyba.name`: text správy sa medzi enginmi líši.

## Asynchrónne ukážky

`tests/async-lessons.test.ts` spustí zdroje z `lib/async/` a porovná výpisy posledného kroku so skutočným behom. `tests/e2e/async.spec.ts` overuje pruhy, kartu Promise, kombinátory a zablokované vlákno v prehliadači; presné FPS ani časy netestuje.

## Úniky pamäte

`tests/memory-lesson.test.ts` overuje graf dosiahnuteľnosti, spúšťa všetky zdroje únikov v `iframe` (počty z inštrumentácie, hornú hranicu, riadky panelu) a kontroluje, že kód po skopírovaní beží. `tests/e2e/memory.spec.ts` overuje to isté v prehliadači, odstránenie `iframe` po prepnutí a odchode, neprítomnosť `window.data` na stránke a `ReferenceError` v prísnom režime.

## Grafika

`tests/canvas.test.ts` overuje model cesty, oblúkov a transformácií a ukladá do snapshotu kód a riadky panelu všetkých krokov lekcie 5.2. `tests/compare.test.ts` spúšťa kód lekcie 5.1 nad náhradným dokumentom. `tests/e2e/graphics.spec.ts` v prehliadači kontroluje vybrané pixely hlboko vnútri tvarov (nie hrany ani text), prekreslenie po zmene veľkosti a hustoty displeja, úchyty z klávesnice, skopírovaný kód, klik v SVG aj na canvase a spustenie a zastavenie merania. Namerané FPS netestuje.

## Požiadavky a úložiská

`tests/data-lessons.test.ts` overuje úložisko ukážok, obmedzenia zápisu scén, zobrazený kód vetiev scény A (`fetchVerify`) a zhodu `data.json` s `data.xml`. `tests/components/requests.test.tsx` overuje, že kroky a čistenie nechajú cudzie kľúče bez zmeny a že zlyhanie zápisu ukáže upozornenie.

`tests/e2e/data.spec.ts` v prehliadači overuje všetky kroky, skopírovaný kód, skutočný `fetch` a XHR (200, 404, vypnutá sieť), expiráciu cookie, cudzie kľúče a dva taby v jednom kontexte (udalosť `storage`, kópia `sessionStorage`, `noopener`, obnovenie).

## Rozpočet prvého načítania

`npm run budget` prečíta z `out/` HTML domovskej stránky a lekcie `/css/tabulka/`, spočíta veľkosť po gzipe všetkých skriptov, ktoré si stránka vypýta pri načítaní (vrátane `preload` lenivých častí), a porovná ju s limitom.

| Stránka | Hodnota pri zavedení | Limit |
|---|---|---|
| `/` | 263 KiB | 280 KiB |
| `/css/tabulka/` | 380 KiB | 400 KiB |

Prekročenie zvyčajne znamená priamy import klientského komponentu do mapy MDX alebo do rámu stránky ([ADR 0022](rozhodnutia/0022-delenie-kodu-a-pisma.md)). Limit zvyšuj iba so zdôvodnením v commite. Pri builde s `NEXT_PUBLIC_BASE_PATH` spusti skript s tou istou premennou.

## Reporty

Pri lokálnom behu sa vypisuje iba zoznam. V CI vznikne HTML report v `playwright-report/` a stopy zlyhaných testov v `test-results/`. Oba priečinky sú v `.gitignore`. Report otvoríš príkazom `npx playwright show-report`.

## CI

Workflow `.github/workflows/ci.yml` beží pri každom pushi a pull requeste s oprávnením iba na čítanie obsahu: Node 22 s cache npm, `npm ci`, `npm run lint`, `npm run typecheck`, `npm run test`, `npm run docs:check`, `npm run content:check`, `npm run build`, `npm run budget`, inštalácia Chromia, `npm run e2e`. Pri zlyhaní nahrá `playwright-report/` a `test-results/` ako artefakt. Na úspešný beh pre `main` nadväzuje `deploy.yml`, ktorý web zostaví s podadresárom, spustí `export:check` a publikuje ([nasadenie.md](nasadenie.md)).

## Dokumentácia

`npm run docs` prepíše generované súbory: `docs/sandbox-protokol.md` (zo schém v `lib/sandbox/protocol.ts`) a sekciu „Použitie v lekciách“ v `docs/vizualizery.md`. `npm run docs:check` nič nezapisuje; zlyhá, ak sa súbory líšia od kódu, alebo ak relatívny odkaz v `docs/`, `README.md`, `AGENTS.md`, `app/fonts/README.md` či `skills/webte-author/SKILL.md` vedie na neexistujúci súbor alebo kotvu. Trasy webu (`/…`) a externé adresy neoveruje. Dokument, ktorý ešte nie je napísaný, uveď ako obyčajný text bez odkazu.

## Súvisiace

- [Katalóg vizualizérov](vizualizery.md) (živá verzia na `/katalog`)
- [Protokol sandboxu](sandbox-protokol.md)
- [Nasadenie](nasadenie.md)
- [README](../README.md)
- [PLAN.md](../PLAN.md), kapitola 9 (Testovanie a kvalita)
- [docs/dizajn.md](dizajn.md)

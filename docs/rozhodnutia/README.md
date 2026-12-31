# Rozhodnutia (ADR)

Tu nájdeš zoznam architektonických rozhodnutí projektu a šablónu na ich písanie.

## Zoznam

| Číslo | Rozhodnutie | Stav |
|---|---|---|
| [0001](0001-mdx-a-steps.md) | Formát lekcie: MDX a `.steps.ts` | prijaté |
| [0002](0002-iframe-sandbox.md) | Iframe sandbox a správy cez postMessage | prijaté |
| [0003](0003-trace-s-overenim.md) | Scenáre ako trace overený spustením kódu | prijaté |
| [0004](0004-objavovanie-obsahu.md) | Objavovanie obsahu zo súborového systému | prijaté |
| [0005](0005-paleta-loblolly.md) | Paleta loblolly namiesto zinc | nahradené ADR 0024 |
| [0006](0006-kniznice-ui.md) | Knižnice nad rámec shadcn a UI SDK | čiastočne nahradené: `motion` a `d3-hierarchy` sa nepoužili |
| [0007](0007-konflikty-tailwind-tried.md) | Konflikty Tailwind tried rieši `twMerge` z balíka `cn` | prijaté |
| [0008](0008-upravy-nad-krokom.md) | Úpravy používateľa nad krokom a vlastné posuvné čísla | prijaté |
| [0009](0009-html-kroky-a-stavebnica.md) | HTML kroky bez iframe a stavebnica iba nad `createTransfer` | prijaté |
| [0010](0010-siet-a-skript-v-nahlade.md) | Sieťová simulácia a skript v izolovanom náhľade | prijaté |
| [0011](0011-dom-prehratie.md) | Prehratie DOM scény a zobrazenie stromu | prijaté |
| [0012](0012-obmedzena-dom-konzola.md) | Obmedzená DOM konzola a inertný vstup | prijaté |
| [0013](0013-vykreslovanie-a-aria.md) | Meranie vykresľovania a ukážka ARIA | prijaté |
| [0014](0014-trace-pohlady-a-overenie.md) | Trace: pohľady, dva diagramy a overenie | prijaté |
| [0015](0015-event-loop-a-asynchronne-ukazky.md) | Event loop: poradie behu, pruhy a spúšťanie zobrazeného zdroja | prijaté |
| [0016](0016-modelova-scena-a-skutocne-ulozisko.md) | Modelová scéna a scéna nad skutočným úložiskom | prijaté |
| [0017](0017-pamat-graf-a-izolovane-uniky.md) | Pamäť: graf dosiahnuteľnosti a úniky v izolovanom okne | prijaté |
| [0018](0018-canvas-engine.md) | Canvas: záznam volaní, prekrytie a porovnanie so SVG | prijaté |
| [0019](0019-uzke-nastroje-webmcp.md) | WebMCP: vlastné úzke nástroje namiesto nástrojov UI SDK | prijaté |
| [0020](0020-postup-studenta.md) | Postup študenta: čo je navštívená a dokončená lekcia | prijaté |
| [0021](0021-ovladanie-krokov-nad-obsahom.md) | Ovládanie krokov je na úzkom displeji nad obsahom | prijaté |
| [0022](0022-delenie-kodu-a-pisma.md) | Delenie kódu podľa vizualizéra a lokálne podmnožiny písiem | prijaté |
| [0023](0023-nasadenie-po-ci.md) | Nasadenie na GitHub Pages nadväzuje na CI samostatným workflow | prijaté |
| [0024](0024-paleta-modra-a-tepla-siva.md) | Modrá a teplá sivá paleta namiesto loblolly | prijaté |
| [0025](0025-vizualny-smer.md) | Vizuálny smer: pokojná plocha, spoločný rám scény a karty lekcií | prijaté |
| [0026](0026-prepinac-testovania.md) | Prepínač testovania skrýva kvízy „Over sa“ | nahradené 0051 |
| [0027](0027-pomoc-pre-agentov-a-autorov.md) | `llms.txt` s návodom a skill `webte-author` | prijaté |
| [0028](0028-rozlozenie-ukazky.md) | Ukážka: kód nad výsledkom, panel vysvetlenia a koniec otázok v krokoch | prijaté |
| [0029](0029-prepinac-vysvetleni.md) | Prepínač vysvetlení a pamäť bočného panela | prijaté |
| [0030](0030-zlucenie-lekcii.md) | Zlúčenie lekcií a odstránenie opakovaného materiálu | prijaté |
| [0031](0031-vyradenie-scope.md) | Vyradenie lekcie Scope a closures | prijaté |
| [0032](0032-porovnanie-zamrznutia.md) | Zamrznutie stránky: porovnávacia tabuľka namiesto FPS | prijaté |
| [0033](0033-diagram-callbackov.md) | Vnorené callbacky: hodnoty premenných a diagram volaní | prijaté |
| [0034](0034-vyradenie-retaze-a-kombinatorov.md) | Vyradenie scén o reťazi a `Promise.all` | prijaté |
| [0035](0035-diagram-promise.md) | Promise: funkcia s výsledkom a diagram cesty | prijaté |
| [0036](0036-sekunda-na-riadok.md) | Prehrávanie: jeden riadok kódu za sekundu | prijaté |
| [0037](0037-fetch-dva-promise.md) | Fetch: dva Promise v modeli, bez latencie | prijaté |
| [0038](0038-axios-porovnanie.md) | XHR, jQuery a Axios: rovnaká úloha ako pri fetch, bez interceptorov | prijaté |
| [0039](0039-uloziska-bez-tabov.md) | Úložiská bez ukážky dvoch tabov | prijaté |
| [0040](0040-uloziska-tri-zalozky.md) | Úložiská v troch krátkych záložkách | prijaté |
| [0041](0041-uloziska-bez-servera.md) | Úložiská bez scény o serveri | prijaté |
| [0042](0042-svg-a-canvas-vedla-seba.md) | SVG a canvas s kódmi vedľa seba | prijaté |
| [0043](0043-meranie-bodov-jednym-tlacidlom.md) | Meranie bodov jedným tlačidlom | prijaté |
| [0044](0044-uvod-bez-cesty-stranky.md) | Úvod bez scény Cesta stránky | prijaté |
| [0045](0045-display-v-box-modeli.md) | `display` v lekcii Box model | prijaté |
| [0046](0046-stavebnica-v-kostre.md) | Stavebnica v lekcii Kostra dokumentu | prijaté |
| [0047](0047-css-ukazka-v-dvoch-stlpcoch.md) | CSS ukážka v dvoch stĺpcoch | prijaté |
| [0048](0048-vyradenie-navigacie.md) | Vyradenie lekcie Navigácia v strome | prijaté |
| [0049](0049-vyradenie-memory-leaks.md) | Vyradenie lekcie Memory leaks | prijaté |
| [0050](0050-vyradenie-innerhtml.md) | Vyradenie mini konzoly, `innerHTML` a XSS | prijaté |
| [0051](0051-kvizy-sa-nezobrazuju.md) | Kvízy sa na webe nezobrazujú | prijaté |

## Kedy napísať ADR

Pri každom väčšom rozhodnutí (voľba knižnice, zmena architektúry, zmena osnovy). Súbor sa volá `NNNN-nazov.md`, číslo je o jedno vyššie ako posledné.

Staršie ADR sa odvolávajú na `PLAN.md`, pôvodný plán projektu. Súbor je od 2026-12-31 zmazaný, jeho históriu ukáže `git log -- PLAN.md`.

## Šablóna

```md
# NNNN · Názov rozhodnutia

Dátum: RRRR-MM-DD · Stav: prijaté | navrhnuté | nahradené ADR NNNN

## Kontext

Aký problém riešime a aké obmedzenia platia.

## Zvážené možnosti

- **A. …** výhody a nevýhody.
- **B. …**

## Rozhodnutie

Čo sme vybrali a prečo.

## Dôsledky

Čo to prináša, čo to stojí a čo treba urobiť neskôr.
```

## Súvisiace

- [Dizajn systém](../dizajn.md)

# Architektúra

Tu nájdeš vrstvy projektu, smer importov a pravidlá ESLint, ktoré ich strážia, tok dát CSS lekcie od MDX po panel zmien a postup, ako pridať novú správu sandboxu, nový druh scenára alebo nový vizualizér.

## Čo tu nájdeš

- [Vrstvy a smer importov](#vrstvy-a-smer-importov)
- [Pravidlá ESLint](#pravidlá-eslint)
- [Zásady](#zásady) písania kódu
- [Tok dát CSS lekcie](#tok-dát-css-lekcie)
- [StepPlayer a CodePanel v toku](#stepplayer-a-codepanel-v-toku)
- [Moduly: čo robia a čo nie](#moduly-čo-robia-a-čo-nie)
- [Ako rozšíriť](#ako-rozšíriť)
- [Súvisiace](#súvisiace)

## Vrstvy a smer importov

Závislosti idú iba zhora nadol. Spodná vrstva nepozná hornú.

```text
 content/            lekcie: *.mdx + *.steps.ts (iba dáta)
    |  smie importovať iba @/lib/scenario/* a @/components/mdx/*
    v
 app/                trasy, rozloženie, katalóg
    |
    v
 components/shell/   navigácia, hlavička, vyhľadávanie
 components/mdx/     mapa MDX komponentov
    |
    v
 components/learn/   Scene, StepPlayer, CodePanel, vizualizéry, hooky use-*
    |   vizualizéry nepoznajú lib/sandbox; Scene a use-* áno
    v
 lib/                čistá logika bez Reactu a Nextu:
    ai, agent, content, scenario, diff, edit, code, step, sandbox (protocol, bridge, client, srcdoc),
    css, html, dom, rendering, network, trace, memory, canvas, async, json, perf, storage,
    highlight, text, nth*, progress, asset, site, utils
    ^
    |  jediný import, ktorý smie runtime
 lib/sandbox/runtime/   beží v iframe; importuje iba lib/sandbox/protocol
```

Dva pohľady, ktoré treba držať v hlave:

- **Server a klient.** Súbor `.steps.ts` sa vyhodnotí na serveri pri builde. `cssScenario` vráti zmrazené čisté dáta (bez funkcií), takže ich MDX odovzdá klientskému komponentu `Scene` ako props.
- **Rodič a iframe.** Rodič a runtime v iframe sa dorozumievajú iba správami `postMessage` podľa schém z `lib/sandbox/protocol.ts`. Runtime sa zbalí esbuildom do `public/vendor/sandbox-runtime.js` (`npm run vendor`).

## Pravidlá ESLint

Hranice vrstiev kontroluje `eslint.config.mjs` (pravidlo `no-restricted-imports`). Porušenie je chyba, nie varovanie.

| Kde | Čo je zakázané | Prečo |
|---|---|---|
| `lib/**` | `react`, `react-dom`, `next`, `next/*`, `@/components/**`, `@/app/**` | `lib/` je čistá logika, testuje sa bez prehliadača |
| `lib/sandbox/runtime/*.ts` | alias importy `@/…` okrem `@/lib/sandbox/protocol`; `../…` okrem `../protocol` | runtime sa zbalí do jedného súboru a nesmie ťahať zvyšok aplikácie |
| `lib/sandbox/runtime/handlers/**` | alias importy `@/…` okrem protokolu; `../../…` okrem `../../protocol`; tri a viac úrovní `../` (súbory runtime cez `../` povolené sú) | rovnaký dôvod |
| `components/learn/**` okrem `sandbox/`, `scene.tsx` a súborov `use-*` | `@/lib/sandbox`, `@/lib/sandbox/**` | vizualizér je „hlúpy“: stav dostane v props a vráti obraz |
| `content/**/*.{ts,tsx}` | všetko okrem `@/lib/scenario/*` a `@/components/mdx/*` | autor lekcie nemá siahať do enginu |

Pravidlo `no-restricted-imports` sa medzi blokmi neskladá, preto každý prísnejší blok v konfigurácii opakuje zákazy zo širších. Pri pridaní nového bloku to zachovaj.

Súbory `.mdx` ESLint nelintuje. Pravidlo pre `content/` preto platí iba pre `*.steps.ts`; čo smie MDX použiť, určuje mapa `components/mdx/index.ts`.

Ďalej platia tieto pravidlá:

| Pravidlo | Úroveň | Rozsah |
|---|---|---|
| `max-lines` 250 (bez prázdnych riadkov a komentárov) | varovanie | všetky `ts`, `tsx`, `mjs` okrem `components/ui/`, `tests/`, `public/` |
| `max-lines-per-function` 60 | varovanie | rovnako |
| `complexity` 10 | varovanie | rovnako |
| TSDoc na exportovanej funkcii, triede a šípkovej funkcii (`jsdoc/require-jsdoc`) | chyba | `lib/**`, `components/learn/**` |

Cieľ je 0 chýb a 0 varovaní (`npm run lint`). Súbor, ktorý prerastie limit, rozdeľ podľa zodpovednosti (príklad: `step-player/` má `api`, `cursor`, `playback`, `keyboard`, `parts`).

## Zásady

Každý súbor, funkcia a komponent má jednu zodpovednosť, teda jeden dôvod na zmenu (Single Responsibility Principle). Otázka pri písaní aj kontrole: dá sa opísať jednou vetou bez „a“?

- **Jeden exportovaný komponent alebo jedna hlavná funkcia na súbor.** Názov súboru zodpovedá exportu (`change-log.tsx` → `ChangeLog`).
- **Logika mimo komponentov.** Čo sa dá otestovať bez Reactu, patrí do `lib/` a má unit test.
- **Vizualizér iba kreslí.** Dostane stav v props a vráti obraz, preto sa dá ukázať v `/katalog` a testovať bez iframe.
- **Rozširuje sa pridaním súboru**, nie zmenou existujúcich ([ako rozšíriť](#ako-rozšíriť)).
- **Jednoduchosť.** Delí sa podľa dôvodu zmeny, nie podľa počtu riadkov. Abstrakcia „pre istotu“ nevzniká.

## Tok dát CSS lekcie

```text
 07-tabulka.mdx ──import──> 07-tabulka.steps.ts
                              cssScenario({ html, base, overlay, steps })
                                       │  validácia, zlievanie CSS a tried
                                       v
                            CssScenario (zmrazené dáta, serializovateľné)
                                       │  props
                                       v
 <Scene id title scenario tabs>  ──>  StepPlayer (index, hash, klávesy, autoplay)
        │                                   │ useStep()
        v                                   v
   useScene ── useSandbox ──> bridge ⇄ postMessage ⇄ runtime v iframe
        │            │
        │            └─ client.render / patchCss / setClasses / highlight / query / measure
        v
   useCssScene: zacieli → počká → aplikuje kumulatívny stav → Change[]
        │
        v
   toChangeRows (výber, farby, px, zlúčenie) ──> ChangeRows
        │
        v
   SceneNotes: ChangeLog · Explain                    CodePanel (značky riadkov)
```

Krok za krokom:

1. **MDX a `.steps.ts`.** MDX importuje exporty zo `.steps.ts` a odovzdá ich komponentom (`<Scene scenario={tabulka} />`). Súbor `.steps.ts` volá `cssScenario` z `lib/scenario/css`. Builder skontroluje vstup (`validate.ts`), rozparsuje CSS každého kroku (`css-parse.ts`, iba ploché pravidlá), zlúči pravidlá rovnakého selektora do jedného bloku (`css-merge.ts`), zlúči Tailwind triedy (`tailwind-merge.ts`) a pre každú záložku vyrobí `CodeVersions`. Pri chybe vyhodí `ScenarioError`, takže zlý scenár zlyhá už pri builde.
2. **Scene.** Vytvorí `StepPlayer` a vo vnútri `SceneBody` zavolá `useScene`. Ten drží sandbox (`useSandbox`), výber záložky a zloží výstupy ostatných hookov.
3. **Sandbox.** `useSandbox` vyrobí `srcdoc` (`buildSrcdoc`), most (`createBridge`) a typovaný klient (`createClient`). Iframe má `sandbox="allow-scripts"` bez `allow-same-origin`. `ready` sa nastaví po správe `ready` z iframe, `generation` rastie pri každom novom načítaní iframe.
4. **useCssScene.** Po `ready` zavolá `client.render(html, base + css, tailwind)`, v Tailwind režime potom `setClasses`. Pre každý krok: `highlight(target, "target")` (zacielenie, 600 ms), potom `patchCss(base + cssAt(krok), watch)` alebo `setClasses(mapa, watch)`. Zastarané behy sa zahodia (`live()`), takže rýchle prechádzanie krokov nenechá náhľad v zlom stave.
5. **Zmeny.** Runtime porovná vypočítané štýly a rozmery sledovaných prvkov pred a po a vráti `changes.items`. Ručne zadané `changes` kroku majú prednosť pred vypočítanými.
6. **toChangeRows.** Z `Change[]` vyrobí riadky panelu (pravidlá v [engine.md](engine.md#changelog)). `SceneNotes` zobrazí `ChangeLog` a `Explain` v paneli vpravo, `SceneResult` náhľad, ovládače a vizualizér; čítačom obrazovky povie krok a zmeny vizuálne skrytý `aria-live` odsek v `Scene`.
7. **Prepojenie kódu a náhľadu.** `useSceneLinking`: prechod myšou alebo fokus na riadok v záložke CSS zvýrazní prvky jeho selektora (`highlight(..., "hover")`); klik na prvok v iframe (správa `click`) zablikne zodpovedajúce pravidlo (`useLineFlash`).
8. **Prekrytia.** `Overlay` vyberie podľa `scenario.overlay` modul z `components/learn/overlay/`. Jeho hook cez `query` a `measure` zistí zhody a obdĺžniky (aj znova po správach `size` a `scroll`) a vizualizér ich nakreslí nad iframe a pod ním ([engine.md](engine.md#prekrytia)).

## Tok dát sieťovej lekcie

`lib/network/` drží čistý HTTP model. `networkScenario` z pevných výmen a časov krokov odvodí riadky HTTP aj stavy časovej osi. `NetworkScene` ich prepojí s ovládaním kroku a s výberom správy. Vizualizéry v `components/learn/network/` dostanú pripravený stav v props.

Náhľad stránky používa rovnaké zdroje, ktoré sa ukazujú v simulovaných odpovediach. `WebPreview` ich pošle cez typovaný most do čerstvého iframe. HTML ukázané v kóde obsahuje odkazy na súbory a do náhľadu sa odošle priamo telo dokumentu, CSS a JavaScript.

## Tok dát DOM lekcie

`domScenario` pripraví bloky a mapovanie riadkov na kroky. `useDomStep` pošle aktuálnu predponu do nového iframe cez `dom-render`. Runtime zostaví dokument HTML parserom a odovzdá snímky. `domDiff` z nich vypočíta riadky pre `ChangeLog`; `DomTree` a `DomResults` dostanú údaje cez props. Živé zmeny prichádzajú cez `mutation`.

Rozšírenia iframe pridávajú do snímky pôvod členov prototypu, registrácie a zachytené udalosti. Obmedzený interpret mini konzoly vykonáva povolené príkazy cez samostatnú správu. Komponenty vrstiev rozhraní a udalostí zostávajú vizualizérmi s dátami v props.

## Tok dát lekcie vykresľovania

`useRenderingPreview` odošle dôveryhodné HTML, CSS a JavaScript cez existujúce `render`. Správa `inspect-rendering` odčíta podstrom, pravidlá štýlu lekcie, vypočítané štýly a metriky prvku. Po kliknutí na sledovaný prvok v scéne ARIA hook odčíta aj aktuálny stav atribútov. Vizualizéry dostanú snímku v props a `lib/rendering/results.ts` z nej odvodí didaktické výstupy a riadky panelu zmien.

## Tok dát trace lekcie

`.steps.ts` → `traceScenario` (kroky, riadky panelu z `lib/diff/trace-diff.ts`) → `TraceScene` (server, odstráni `verify`) → `TracePlayer` → vizualizér podľa `view`. Mimo prehliadača spustí `lib/trace/run-trace.ts` ten istý kód a `verify` porovná výsledok s krokmi (testy a `content:check`).

Interaktívne ukážky asynchrónnosti (`freeze`, `promise-card`, `combinators`) nemajú kroky: zdroj v `lib/async/` sa zobrazí v paneli a cez `runSource` sa spustí na stránke.

## StepPlayer a CodePanel v toku

**StepPlayer** je primitive z UI SDK (`definePrimitive` v `step-player/primitive.ts`) s Reactovou vrstvou v `parts.tsx` a `step-player.tsx`.

- Index kroku je v `StepPlayer` Reactový stav; primitive ho dostane ako riadenú hodnotu (`value`) a zmeny hlási cez `onValueChange`.
- `useStepHash` synchronizuje index s URL (`#krok-<scéna>-<n>`, `n` od 1). Pri načítaní a `hashchange` index prečíta, pri zmene kroku ho zapíše cez `history.replaceState`, takže história prehliadača sa nezahlcuje. Hash sa nezapíše, kým používateľ nezmení krok.
- Čistá logika (orezanie indexu, tik autoplayu, formát hashu) je v `lib/step/` a testuje sa bez Reactu.
- Deti čítajú aktuálny krok cez `useStep()`. Mimo `StepPlayer` vyhodí chybu.

**CodePanel** má v každom kroku riadky finálneho kódu záložky na rovnakých miestach, s textom platným v danom kroku. `CodeVersions` hovorí, ako sa riadky v krokoch správajú:

- `introducedAt[i]`: krok, v ktorom riadok pribudol. Pred ním je riadok stlmený (`dim`), v ňom `new`.
- `changedAt[i]`: kroky, v ktorých sa riadok upravil (`changed`). Zlučovanie rovnakého selektora robí `css-merge.ts`, takže prepis hodnoty ostáva na pôvodnom riadku.
- `previous[i]`: staršie texty riadku; `codeAt(code, step)` vráti texty platné v kroku.
- `removedAt[i]`: krok, od ktorého riadok neplatí (`removed`, neskôr `gone`), napríklad trieda nahradená skratkou.
- `focusAt[n]`: riadky, na ktoré krok `n` upozorňuje (z poľa `focus` kroku). Stlmený riadok focus nemá.
- Klik na riadok skočí na krok, v ktorom riadok pribudol (`lineToStep`). Mimo `StepPlayer` bez prop `step` panel ukazuje „hotovo“ a klik iba zavolá `onLineClick`.

Prehrávač a kvíz hlásia udalosti na `window` (`STEP_EVENT`, `QUIZ_DONE_EVENT` z `lib/progress.ts`), ktoré zapisuje `ProgressTracker`; kvíz sa v lekciách nevykresľuje ([ADR 0051](rozhodnutia/0051-kvizy-sa-nezobrazuju.md)), udalosť je pripravená na jeho návrat; vizualizéry o úložisku postupu nevedia.

Zvolená záložka sa pamätá globálne v `localStorage` (`webte:code-tab`) cez `useCodeTab`, takže všetky scény na stránke sa prepnú naraz.

## Moduly: čo robia a čo nie

| Modul | Robí | Nerobí |
|---|---|---|
| `lib/content/*` | prečíta `content/` (scan → load → schema → tree), vráti zoradený strom kapitol a lekcií, navigáciu a vyhľadávacie dáta | nerenderuje, nenačíta MDX |
| `lib/content/check*.ts`, `links.ts` | kontroly pre `npm run content:check`; `.steps.ts` načíta funkciou, ktorú dostanú | nezapisuje súbory |
| `lib/ai/*` | údaje kurzu a text referencií skillu a `llms.txt` | nezapisuje súbory (to robia `scripts/build-skill.mjs` a `build-llms.mjs`) |
| `lib/agent.ts`, `agent-steps.ts` | nástroje WebMCP a úzky bridge pre kroky | nečíta DOM ani router; dostane ich od `components/shell/agent/` |
| `components/shell/agent/` | zaregistruje nástroje v prehliadači s WebMCP a prečíta stav scén | nenačíta sa bez `document.modelContext` |
| `scripts/new-lesson.mjs`, `scripts/content/*` | vytvorí lekciu zo šablóny | neprepíše existujúce súbory |
| `lib/scenario/*` | zostaví a overí scenár (`cssScenario`), zlúči CSS a Tailwind triedy, vyrobí `CodeVersions` a mapu tried pre iframe | nespúšťa CSS, nepozná iframe ani React |
| `lib/html/*` | orientačné body, strom, pravidlá a porovnanie stavebnice, relatívne cesty, filter atlasu | nepozná DOM ani React |
| `components/learn/{html-scene,builder,atlas}/` | HTML scéna, stavebnica (primitive nad `createTransfer`), atlas tagov | pravidlá nepočítajú (robí `lib/html/`) |
| `lib/diff/*` | zmení surové zmeny na riadky panelu (výber, farby, px, zlúčenie) a pomenuje vlastnosti | nemeria prvky; vypočítané štýly dodáva iframe |
| `lib/code/*` | značky riadkov, mapovanie riadok → krok, id záložiek | nezvýrazňuje syntax (to robí `lib/highlight.ts`) |
| `lib/step/*` | index kroku, autoplay tik, formát a čítanie hashu | nepozná DOM ani `window` |
| `lib/sandbox/protocol.ts` | zod schémy správ a z nich odvodené typy | nič nespúšťa |
| `lib/sandbox/bridge.ts`, `client.ts` | `postMessage` s `id`, časový limit, typované metódy | nepozná React; nezostavuje HTML |
| `lib/sandbox/runtime/*` | beží v iframe, obsluhuje správy a odpovedá | neimportuje nič okrem protokolu |
| `lib/css/*` | špecificita, kaskáda, rozbor selektora, strom z HTML, výpočty box modelu, flexu a gridu | nepozná DOM ani iframe |
| `lib/dom/`, `lib/rendering/` | typy a schémy snímok DOM, odvodenie výsledkov vykresľovania | nepracujú so živým dokumentom |
| `lib/network/`, `lib/storage/` | model HTTP výmen; čítanie a čistenie záznamov ukážok | |
| `lib/trace/`, `lib/memory/`, `lib/async/` | beh trace kódu vo `vm`; dosiahnuteľnosť a zdroje únikov; zdroje asynchrónnych ukážok | |
| `lib/canvas/` | záznam volaní 2D kontextu a popis stavu plátna | nekreslí na skutočné plátno |
| `lib/json/`, `lib/perf/` | prepojenie riadkov JSON a XML; výpočty FPS a bodov | |
| `lib/highlight.ts` | zvýrazní kód cez Shiki (lenivé načítanie) | nevykresľuje |
| `lib/edit/*` | úpravy používateľa nad stavom kroku: CSS, triedy, kód a sledovania | nedrží stav (robí `use-edits.ts`), nepozná DOM |
| `lib/nth*.ts` | vzorec `an+b`, pozície odznakov, dáta ihriska | nepozná DOM |
| `lib/text/inline-md.ts` | rozdelí text vysvetlenia, predpovede a kvízu na obyčajný, tučný a kód | nevkladá HTML |
| `components/learn/scene.tsx`, `use-*` | skladajú stav scény zo sandboxu, krokov a scenára | nepočítajú diffy ani značky (robí `lib/`) |
| `components/learn/step-player/*` | prehrávač krokov: klávesy, hash, autoplay, ovládanie | nepozná scenár ani sandbox |
| `components/learn/code-panel/*` | záložky, riadky, značky, kopírovanie | nepozná sandbox ani scenár; klik a hover hlási nahor |
| `components/learn/change-log.tsx`, `explain.tsx`, `predict.tsx`, `quiz.tsx`, `cheatsheet.tsx`, `nth/*`, `box/*`, `selector/*`, `specificity/*`, `axis/*`, `controls/*` | vizualizéry: stav z props, výstup obraz | neimportujú `lib/sandbox`; nehovoria s iframe |
| `components/learn/sandbox/*` | `Sandbox` vykreslí iframe, `useSandbox` drží most | nevie nič o scenári |
| `lib/progress.ts` | tvar postupu, overenie pri čítaní, adaptér nad `localStorage` ([ADR 0020](rozhodnutia/0020-postup-studenta.md)) | nepozná React ani router |
| `components/shell/progress/` | zapisuje otvorenie, krok a kvíz; `useProgress` | nevykresľuje |
| `components/shell/home/`, `glossary/` | domovská stránka a glosár nad dátami zo servera | nečíta `content/` |
| `components/shell/step-link/` | posun na scénu z odkazu `#krok-…` | scénu pozná iba podľa atribútov `data-step-*` |
| `components/shell/switches/`, `lib/page-switch.ts` | prepínač Vysvetlenie, pamäť bočného panela | komponenty o voľbe nevedia, vzhľad riadi CSS podľa atribútu na `<html>` |
| `lib/content/mark-explanations.mjs` | rehype plugin: pri builde označí v lekcii text, ktorý skryje prepínač Vysvetlenie | nepozná React; nové cvičenie alebo text s kódom treba doplniť do jeho zoznamov |
| `components/learn/scene-layout.tsx` | rozloženie scény: kód, výsledok, zmeny a vysvetlenie | nepozná kroky ani sandbox |
| `components/shell/page-layout.tsx` | stĺpec obsahu a hlavička stránky | nečíta obsah |
| `components/shell/cards/` | karty lekcií a ich kresby; kresbu vykreslí server | nepridáva kresby do JavaScriptu klienta |
| `components/learn/scene-frame.tsx` | spoločný rám scén | nepozná kroky ani sandbox |
| `components/shell/*` | rám stránky, bočný panel, vyhľadávanie, téma | neimportuje scény |
| `components/mdx/*`, `mdx-components.tsx` | zoznam komponentov dostupných v MDX bez importu | neobsahuje logiku |
| `components/ui/*` | komponenty shadcn nad UI SDK (generované) | neupravuje sa ručne |
| `content/**` | lekcie a ich scenáre | neimportuje nič mimo `@/lib/scenario/*` a `@/components/mdx/*` |
| `app/**` | trasy, `generateStaticParams`, katalóg (dáta z `tests/fixtures/visualizers/`) | nemá logiku lekcií |

## Ako rozšíriť

### Nová správa sandboxu

1. V `lib/sandbox/protocol.ts` pridaj schému požiadavky do `requestSchema` (s `id`) a, ak treba, odpoveď do `replySchema`. Komentár nad schémou sa objaví v generovanej dokumentácii.
2. V `lib/sandbox/runtime/handlers/` vytvor handler `handle<Nazov>(msg, send)` a zaregistruj ho v tabuľke `handlers` v `runtime/index.ts`. TypeScript zlyhá, kým nepokryješ každý typ požiadavky. Handler smie importovať iba `../../protocol`.
3. V `lib/sandbox/client.ts` pridaj typovanú metódu do `SandboxClient` a `createClient`. V `components/learn/sandbox/use-sandbox.ts` doplň `offlineClient` (odmietnutá metóda).
4. Pridaj testy (`tests/sandbox-runtime.test.ts`, `tests/sandbox-bridge.test.ts`, `tests/sandbox-protocol.test.ts`).
5. Spusti `npm run vendor` (zbalí runtime) a `npm run docs` (prepíše [protokol sandboxu](sandbox-protokol.md)).

### Nové prekrytie

1. Pridaj hodnotu do `OVERLAY_KINDS` v `lib/scenario/overlay.ts`.
2. V `components/learn/overlay/` napíš hook `use-<druh>-overlay.ts` (nad `useOverlayData`) a modul, ktorý dáta odovzdá vizualizéru.
3. Zaregistruj modul v tabuľke `KINDS` v `overlay.tsx` a doplň `OVERLAYS` v `scripts/docs/usage-doc.mjs`.

### Nový druh scenára

Scenáre zahŕňajú CSS, HTML, sieť a DOM. `kind: "css"` (`lib/scenario/css.ts`) aplikuje kroky v iframe. `kind: "html"` (`lib/scenario/html.ts`) nemá iframe: kroky sú stavy HTML a komponent `HtmlScene` z nich kreslí nákres. `domScenario` (`kind: "dom"`) prehrá JavaScript nad skutočným dokumentom a vráti snímky stromu.

1. Typy pridaj do `lib/scenario/types.ts` (zmrazené, serializovateľné dáta; spoločný základ je `StepBase`) a builder do `lib/scenario/<nazov>.ts` s validáciou, ktorá hlási chyby po slovensky cez `ScenarioError`.
2. `StepMeta` nech zostane rovnaké, aby `StepPlayer` a `SceneResult` fungovali bez zmeny.
3. Aplikovanie krokov napíš ako nový hook `components/learn/use-<nazov>-scene.ts` podľa vzoru `use-css-scene.ts` (zacieliť, aplikovať, vrátiť zmeny). Potom `useScene` (alebo nový `use-<nazov>.ts`) vyberie hook podľa `scenario.kind`.
4. Exportuj builder z `lib/scenario/` tak, aby ho `content/` mohla importovať (`@/lib/scenario/...`), a pridaj testy scenára aj hooku (vzor: `tests/scenario-css.test.ts`, `tests/components/use-css-scene.test.tsx`).
5. Popíš pole scenára v [obsah.md](obsah.md).

### Nový vizualizér

Postup je v [vizualizery.md](vizualizery.md#ako-pridať-vizualizér). Pamätaj na tri veci: komponent nesmie importovať `lib/sandbox`, stav dostane v props a potrebuje TSDoc pri exportoch. Ak má byť dostupný v MDX bez importu, klientský komponent pridaj do `components/learn/lazy.tsx` a do `components/mdx/index.ts` ho importuj odtiaľ.

## Nasadenie

`next build` vytvorí statický priečinok `out/`. Podadresár nastavuje `NEXT_PUBLIC_BASE_PATH`: `next/link` a súbory Next ho doplnia samy, cesty k súborom vo `public/` v kóde musia ísť cez `asset()` z `lib/asset.ts`. Stráži to `npm run export:check` ([nasadenie.md](nasadenie.md)).

## Delenie kódu a načítanie

Všetky lekcie vykresľuje jedna dynamická trasa, takže každý priamy import v mape MDX komponentov by skončil v JavaScripte každej lekcie. Preto:

| Čo | Kedy sa stiahne |
|---|---|
| Klientské vizualizéry (`components/learn/lazy.tsx`) | iba na stránke, ktorá ich vykreslí; HTML zo servera ostáva a skript má `preload` |
| Dialóg vyhľadávania (`search-dialog.tsx`) | pri prvom zámere otvoriť ho (ukazovateľ, fokus, `Ctrl`/`⌘`) |
| Prednačítanie stránok z odkazov v paneli, glosári a mape kapitol (`intent-link.tsx`) | po prechode ukazovateľom alebo fokusom |
| Shiki (zvýraznenie kódu) | keď sa panel kódu priblíži k výhľadu (`use-near-viewport.ts`) |

Písma sú lokálne podmnožiny v `app/fonts/` (postup regenerovania je v `app/fonts/README.md`). Veľkosť prvého načítania stráži `npm run budget`. Rozhodnutie a merania: [ADR 0022](rozhodnutia/0022-delenie-kodu-a-pisma.md).

## Súvisiace

- [Pravidlá pre autorov lekcií](obsah.md)
- [Engine: Scene, StepPlayer, CodePanel, ChangeLog](engine.md)
- [Protokol sandboxu](sandbox-protokol.md)
- [Katalóg vizualizérov](vizualizery.md)
- [Testovanie](testovanie.md)
- [Nasadenie](nasadenie.md)
- [ADR 0002: iframe sandbox](rozhodnutia/0002-iframe-sandbox.md)

# Hotové komponenty a zobrazovače

Katalóg pre autora lekcie: čo už existuje, ako sa to zapíše a v ktorej lekcii je vzor. Úplné polia sú v [obsah.md](../../../docs/obsah.md), opis každého zobrazovača vo [vizualizery.md](../../../docs/vizualizery.md), živé ukážky na `/katalog/` (`npm run dev`).

## Ako vybrať

1. Nájdi v tabuľkách riadok, ktorý ukazuje to, čo potrebuješ.
2. Otvor vzor (`.mdx` aj `.steps.ts`) a prevezmi jeho tvar: polia, dĺžku krokov, štýl `explain`.
3. Zobrazovač v scéne sa zapína poľom scenára (`overlay`, `lab`, `view`). Do MDX ho samostatne nevkladaj.
4. Ak sedí iba komponent zo sekcie [Vyradené](#vyradené), opýtaj sa používateľa, či ho chce vrátiť.
5. Nový píš, až keď nesedí nič. Najprv používateľovi povedz, čo si skúšal a prečo to nestačí.

## CSS

Vzory sú v `content/02-css/`.

| Čo ukazuje | Zápis | Vzor |
|---|---|---|
| vplyv CSS a Tailwindu po krokoch | `<Scene id="a" title="…" scenario={scena} columns />`, `cssScenario` | `01-anatomia` |
| vrstvy box modelu s rozmermi | to isté a `overlay: "box"` | `05-box-model` |
| ktoré prvky selektor vyberie, šípky dedenia (`inherits`) | `overlay: "selector"` | `02-selektory`, `04-specificita` |
| ktorá deklarácia vyhrá | `overlay: "specificity"`, každý krok s `watch` | `04-specificita` |
| poradie súrodencov pri `nth-*` | `overlay: "nth"` | `07-tabulka` |
| čiary, oblasti a rozmery mriežky | `overlay: "grid"`, `container` | `10-grid` |
| osi flexboxu v scéne alebo ihrisku | `overlay: "flex"`, `container` | [prekrytia](../../../docs/obsah.md#prekrytia) |
| meniť hodnoty bez krokov | `<Playground title="…" scenario={ihrisko} columns />`, `cssPlayground` s `controls` (každá hodnota má `tw`) | `05-box-model` |
| časti pravidla | `<RuleAnatomy selector="p" declarations={…} />` | `01-anatomia` |
| viac súborov v záložkách | `<FileTabs label="…" tabs={…} />` | `01-anatomia` |

Hotové karty bez props. Vlož ich, keď lekcia preberá presne túto tému; na inú tému sa neprispôsobujú:

| Karta | Téma |
|---|---|
| `<FloatCard />` | `float` a `clear` |
| `<PositionCards />` | hodnoty `position` |
| `<FlexContainer />` | smer, zarovnanie a `gap` |
| `<FlexItems />` | `flex-wrap`, `flex-grow`, `flex-shrink`, `margin: auto` |
| `<AutoFitCard />` | `auto-fit` a `minmax` |
| `<MediaCard />` | `@media` a šírka okna |
| `<NthPlayground />` | vzorec `an+b` |
| `<LinkStatesTable />` | stavy odkazu |
| `<FontUnits />` | `px`, `em`, `rem` a veľkosti Tailwindu |

## HTML

Vzory sú v `content/01-html/`.

| Čo ukazuje | Zápis | Vzor |
|---|---|---|
| prvky, ktoré postupne pribúdajú | `<Scene … tabs={["html"]} />`, `cssScenario` s krokmi `add` | `01-kostra` |
| strom značiek z textu | `<ElementTree html={…} label="…" />` | `01-kostra` |
| skladanie stránky s kontrolou vnárania | `<HtmlBuilder challenge={ciel} />` | `01-kostra` |
| prehľad značiek s ukážkou | `<TagAtlas tags={tagy} obsolete={…} />`, `tagAtlas` | `03-atlas-tagov` |
| ako HTML, CSS a JS spolu tvoria stránku | `<WebLayers files={…} />` | `content/00-uvod/01-ako-funguje-web.mdx` |

## DOM

Vzory sú v `content/03-dom/`. Základ je `<DomScene id="a" title="…" scenario={scena} />` s `domScenario`: JavaScript sa naozaj vykoná a čitateľ môže v náhľade klikať.

| Čo ukazuje | Zápis | Vzor |
|---|---|---|
| strom a jeho zmeny | bez `lab` | `06-tvorba` |
| hodnoty výrazov, nájdené uzly | `inspect: { popis: "výraz" }`, `result: ["popis"]`, `focus` | `05-hladanie` |
| reakcie na klik, písanie a klávesy | `lab: "event-object"` (karta poslednej udalosti) | `07-udalosti`, scéna A |
| cesta udalosti a poradie poslucháčov | `lab: "events"` | `07-udalosti`, scény B a C |
| zdroj a strom dokumentu bez krokov | `<DomOverview data={prehlad} />`, `domOverview` | `02-co-je-dom` |
| cesta od HTML po vykreslenie | `<RenderingScene … />`, `renderingScenario` s `mode: "pipeline"` | `01-od-html-k-pixelom` |
| spôsoby skrytia prvku | `<HideCard />` | `01-od-html-k-pixelom` |

- `keep: "#zoznam"` zachová položky pridané čitateľom aj po zmene kroku. Klik na ne obslúž na rodičovi.
- `after` je skrytý kód po kroku (napríklad `tlacidlo.click();`). Povedz čitateľovi pred ukážkou, že klikne sama.
- Udalosť `submit` v náhľade nenastane, sieť a úložisko v ňom nie sú.

## JavaScript

Vzory sú v `content/04-javascript/`.

| Čo ukazuje | Zápis | Vzor |
|---|---|---|
| premenné, objekty a odkazy | `<TraceScene … />`, `traceScenario` s `memoryView` a `verifyMemory` | `01-kopie` |
| Call Stack, fronty a výpisy | `lanesView`, `laneState`, `verifyLanes` | `03-event-loop` |
| vnorené callbacky | `callbacksView` | `04-promise-async`, scéna A |
| viac krátkych programov v záložkách | `<TraceSnippets … snippets={zalozky} />` | `03-event-loop` |
| dva zápisy toho istého | `<LinkedCode data={…} />`, `linkedCode` | `04-promise-async` |
| cesta Promise | `<PromiseCard />` | `04-promise-async` |
| zamrznutie stránky | `<FreezeDemo />` | `03-event-loop` |
| čo patrí enginu a čo prehliadaču | `<RuntimeMap />` | `03-event-loop` |
| požiadavka a odpoveď (`fetch`, XHR, jQuery, Axios) | `<ModelSnippets … snippets={cesty} />`, `modelScenario` s `view: "fetch"` | `05-fetch` |
| JSON a XML vedľa seba | `<JsonXml json={…} xml={…} />` | `05-fetch` |
| čo prijme `JSON.parse` | `<JsonParseDemo />` | `05-fetch` |
| `localStorage`, `sessionStorage`, cookies | `<StorageSnippets … snippets={uloziska} />`, `storageScenario` | `06-uloziska` |

## Grafika

Vzory sú v `content/05-grafika/`.

| Čo ukazuje | Zápis | Vzor |
|---|---|---|
| SVG a canvas s kódmi vedľa seba | `<ModelScene … />`, `compareScenario` | `01-svg-vs-canvas` |
| rýchlosť pri veľa bodoch | `<PointsBenchmark />` | `01-svg-vs-canvas` |
| kreslenie po príkazoch | `<CanvasScene … />`, `canvasScenario` | `02-kreslime-na-canvas` |
| meniť parametre kresby | `<CanvasPlayground … />`, `canvasScenario` s `params` | `02-kreslime-na-canvas` |

## V každej lekcii

| Prvok | Zápis |
|---|---|
| ťahák | `<Cheatsheet lang="javascript">{tahak}</Cheatsheet>`; bez `lang` je CSS |
| kvíz | `<Quiz id="…" questions={kviz} />` a voliteľne `<OrderQuiz {...poradie} />` (`orderQuestion`) alebo predpoveď `<PredictCard predict={…} />`. Ostávajú v súbore, web ich nevykreslí ([ADR 0051](../../../docs/rozhodnutia/0051-kvizy-sa-nezobrazuju.md)). |
| pojem z inej kapitoly | `<Term>prototyp</Term>` |
| tabuľka | JSX `<table>` v `div` s `role="region"`, `tabIndex={0}` a `aria-label`; vzor `content/03-dom/07-udalosti.mdx` |

## Vyradené

Fungujú, sú otestované a v katalógu, ale žiadna lekcia ich nepoužíva. Väčšinu dal používateľ z lekcií odstrániť; dôvody sú v [rozhodnutiach](../../../docs/rozhodnutia/README.md).

| Komponent alebo voľba | Čo ukazuje |
|---|---|
| `<HtmlScene>` (`htmlScenario`) | kroky, ktoré prepisujú značky HTML |
| `<SpecificityBoard>`, `<SpecificityCalculator>`, `<WhichWins>` | samostatná tabuľa, kalkulačka a hra o špecificite |
| `<SelectorGolf>` | písanie najkratšieho selektora |
| `<LinkStates>` | poradie pravidiel stavov odkazu |
| `<GeneratedCss>` | CSS, ktoré vytvorí Tailwind |
| `<Timeline>` | techniky podľa rokov |
| `<NetworkScene>` (`networkScenario`) | HTTP správy a časová os sťahovania |
| `<RealRequest>` | skutočná požiadavka na statický súbor |
| `<DomWalk>` | pohyb po strome vlastnosťami |
| `<PromiseCombinators>` | `Promise.all` a `Promise.race` |
| `<StorageScene>`, `<TabsDemo>` | jedna scéna úložiska, dva taby a udalosť `storage` |
| `<LeakDemo>` | únik pamäte |
| `lab: "prototype"`, `lab: "markup"`, `lab: "console"` | prototypy, neškodné spracovanie vstupu, mini konzola |
| `scopeView`, `chainView`, `reachView` | scope, reťaz `then`, dosiahnuteľnosť objektov |
| `view: "blocking"`, `view: "echo"` | synchrónna požiadavka, čo dostane server |

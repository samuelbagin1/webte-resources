# Vizualizéry

Tu nájdeš zoznam vizualizérov v `components/learn/`: čo každý ukazuje, aké props dostáva, kde je v kóde a ktoré lekcie ho používajú. Živé ukážky všetkých stavov sú na stránke `/katalog` (v `npm run dev` na `http://localhost:3000/katalog/`).

## Čo tu nájdeš

- [Zásady](#zásady)
- [Ako pridať vizualizér](#ako-pridať-vizualizér)
- [Vizualizéry](#vizualizéry-1)
- [Použitie v lekciách](#použitie-v-lekciách) (generované)
- [Súvisiace](#súvisiace)

## Zásady

- Vizualizér je „hlúpy“: dostane stav v props a vráti obraz. Nepozná sandbox ani `lib/sandbox`; hranicu stráži ESLint (`eslint.config.mjs`).
- Vizualizéry, sandbox a kroky skladajú scény (`Scene`, `DomScene` a ďalšie) spolu s hookmi `use-*`.
- Vizualizér sa dá preto ukázať v `/katalog` s dátami z `tests/fixtures/visualizers/` a testovať bez iframe.

## Ako pridať vizualizér

1. Komponent patrí do `components/learn/` (vlastný priečinok, ak má viac súborov) s TSDoc pri exportoch.
2. Fixtures s typovanými dátami pridaj do `tests/fixtures/visualizers/` a sekciu (`CatalogSection`) do niektorého súboru `app/katalog/*-sections.tsx`; sekciu vlož do `app/katalog/page.tsx`. Názov doplň do `SECTIONS` v `tests/e2e/katalog.spec.ts`.
3. Pridaj sekciu nižšie a názov do `VISUALIZERS` v `scripts/docs/usage-doc.mjs`, aby sa zobrazilo použitie v lekciách.
4. Spusti `npm run docs`.

Ak má byť vizualizér dostupný v MDX bez importu:

- Klientský komponent (`"use client"`) pridaj do `components/learn/lazy.tsx` ako `dynamic(() => import("./…").then((m) => m.Nazov))` a do `components/mdx/index.ts` ho importuj z `@/components/learn/lazy`. Priamy import by jeho kód pridal do každej lekcie ([ADR 0022](rozhodnutia/0022-delenie-kodu-a-pisma.md)).
- Komponent bez `"use client"`, ktorý sa vykreslí iba na serveri, sa do mapy importuje priamo. Klientské časti, ktoré používa, si berie z `lazy.tsx`.
- Obsah nad meraným náhľadom alebo po načítaní prehliadača nesmie posunúť stránku: miesto preň vyhraď vopred (príklad: `reserve` v `rendering-layout.tsx`).
- Po `npm run build` spusti `npm run budget`.

### CanvasScene

Krokovanie programu pre 2D kontext: kód, plátno, panel zmien odvodený z volaní, prepínače a posuvníky.

- Props: `id`, `title`, `scenario` (z `canvasScenario`).
- Kód: `components/learn/canvas-scene/canvas-scene.tsx`; model v `lib/canvas/`, [ADR 0018](rozhodnutia/0018-canvas-engine.md).
- Katalóg: `/katalog#canvas-scene`.

### CanvasStage

Skutočné pixely a nad nimi mriežka s počiatkom vľavo hore, pero, čiarkovaná nenakreslená cesta, uhlomer, vodiace čiary textu, os gradientu a úchyty.

- Props: `code`, `size`, `label`, `handles` (`key`, `label`, `mark`, `x`, `y`, `onMove`), `protractor` (`"always"`).
- Kód: `components/learn/canvas-stage/`.
- Katalóg: `/katalog#canvas-stage`.

### CanvasPlayground

Kód s číslami, ktoré menia posuvníky, a plátno prekreslené hneď.

- Props: `title`, `scenario` (s jedným krokom).
- Kód: `components/learn/canvas-scene/canvas-playground.tsx`.
- Katalóg: `/katalog#canvas-playground`.

### SvgCanvasStage

`<svg>` a `<canvas>` vytvorené z HTML, nad ktorými sa vykoná zobrazený kód; pod nimi stav DOM a výpisy po kliknutí.

- Props: `html`, `code`, `clickable`. Rodič mení `key` spolu s kódom.
- Kód: `components/learn/svg-canvas/`.
- Katalóg: `/katalog#svg-canvas-stage`.

### PointsBenchmark

Meranie FPS pri 1 000, 5 000 a 10 000 bodoch v SVG a na canvase; spúšťa ho používateľ.

- Bez props.
- Kód: `components/learn/points-benchmark/`; výpočty v `lib/perf/points.ts`.
- Katalóg: `/katalog#points-benchmark`.

## Vizualizéry

### ChangeLog

Panel „Čo sa zmenilo“: riadky `selektor vlastnosť pred → po`, „+N ďalšie“, prázdny stav a výpočet.

- Props: `rows` (`ChangeRow[]` z `toChangeRows`), `more`, `isEmpty`, `math`, `pending` (zmena sa ešte aplikuje, `aria-busy`).
- Kód: `components/learn/change-log.tsx`; zmeny počíta `lib/diff/style-diff.ts`.
- Katalóg: `/katalog#change-log`.

### NthRuler

Pás poradí 1..N so zvýraznenými zhodami a tabuľka `n → an+b`. Pri `fromEnd` sa čísluje od konca.

- Props: `formula` (`{ a, b }`), `count`, `fromEnd`, `source` (pseudotrieda tak, ako je v kóde).
- Kód: `components/learn/nth/nth-ruler.tsx`; logika v `lib/nth.ts`.
- Katalóg: `/katalog#nth-ruler`.

### NthBadges

Čísla poradia nad prvkami v náhľade, presne nad iframe. Nereaguje na myš a je skrytá pre čítače (rovnaká informácia je v `NthRuler`).

- Props: `badges` (`NthBadge[]` z `lib/nth-badges.ts`).
- Kód: `components/learn/nth/nth-badges.tsx`.

### BoxOverlay

Margin, border, padding a obsah nad prvkami v náhľade (farby ako v DevTools) s číslami v px. Pod náhľadom `BoxModel`: diagram, prepínače vrstiev, výpočet celej šírky a výšky, porovnanie `content-box` a `border-box`, zvislé medzery a kolaps marginov susedných prvkov.

- Props `BoxOverlay`: `boxes` (`BoxMetrics[]` z `measure`), `selected`, `visible`.
- Props `BoxModel`: `selector`, `boxes`, `selected`, `onSelect`, `visible`, `onToggle`.
- Scenár: `overlay: "box"`.
- Kód: `components/learn/box/`; výpočty v `lib/css/box-model.ts`.
- Katalóg: `/katalog#box-overlay`.
- Obmedzenie: porovnanie `box-sizing` berie ako `width` práve nameranú hodnotu; pri `width: auto` je to šírka, ktorú prvok práve má. Kolaps sa hodnotí iba medzi susednými zhodami pod sebou, nie medzi rodičom a dieťaťom.

### SelectorLens

Selektor, počet zhôd, strom prvkov s očíslovanými zhodami a rozpis, ktorá časť selektora vybrala ktorý prvok. V náhľade majú zhody obrys a rovnaké čísla (`SelectorMarks`). Zhoda sa vyberá tlačidlom v strome.

- Props: `selector`, `tree` (`domTree(html)`), `matches` (`{ path, why }[]`), `selected`, `onSelect`.
- Scenár: `overlay: "selector"`.
- Kód: `components/learn/selector/`; logika v `lib/css/selector.ts` a `lib/css/dom-tree.ts`.
- Katalóg: `/katalog#selector-lens`.
- Obmedzenie: `:hover` a pseudoprvky nemajú zhody, lebo ich `querySelectorAll` nevyberie.

### SpecificityBoard

Deklarácie jednej vlastnosti zoradené podľa sily: `!important`, inline štýl, špecificita (ID, trieda, prvok), poradie v kóde. Víťaz je označený textom a ikonou, porazené hodnoty sú prečiarknuté a každá karta má dôvod.

- Props: `property`, `element`, `rules`, `reorderable`. Dá sa použiť aj priamo v MDX:

```mdx
<SpecificityBoard property="color" reorderable rules={remiza} />
```

```ts
export const remiza = [
  { selector: ".title", value: "red" },
  { selector: ".nadpis", value: "teal" },
]
```

- Scenár: `overlay: "specificity"` (tlačidlá poradia tam nie sú, lebo by sa nezhodovali s náhľadom).
- Kód: `components/learn/specificity/`; výpočet v `lib/css/specificity.ts` a `lib/css/cascade.ts`.
- Katalóg: `/katalog#specificity-board`.
- Neráta: `@layer`, `@scope`, vlastnosti zdedené z rodiča a skratky (`background` vs `background-color`).

### AxisOverlay

Flexbox: hlavná a priečna os, čísla položiek v poradí HTML; pod vysvetlením smer osí, poradie na obrazovke, voľné miesto v riadku a tabuľka `grow`, `shrink`, `basis`, `order`, rozmer (`AxisFacts`). Grid: čiary s číslami, pomenované oblasti a stopy v px.

- Props `AxisOverlay`: `mode` (`flex` alebo `grid`), `container`, `items` (merané `measure` so štýlmi).
- Props `AxisFacts`: navyše `selector` a `labels`.
- Scenár: `overlay: "flex"` alebo `"grid"`, voliteľne `container`.
- Kód: `components/learn/axis/`; výpočty v `lib/css/layout.ts`.
- Katalóg: `/katalog#axis-overlay`.
- Obmedzenie: polohy čiar gridu sa rátajú zo stôp a `gap`; `justify-content: space-*` neberú do úvahy. Písmo `writing-mode` sa nerieši.

### PropertyControls

Posuvník (`slider`), prepínač (`toggle`) a zoznam (`select`) pre vlastnosti CSS. Nenastavená vlastnosť má text „predvolené“.

- Props: `controls`, `values`, `onChange`, `tailwind`, `onReset`.
- Scenár: `controls` (pozri [obsah.md](obsah.md#úpravy-používateľom-a-ihrisko)).
- Kód: `components/learn/controls/property-controls.tsx`; hodnoty a triedy v `lib/edit/controls.ts`.
- Katalóg: `/katalog#property-controls`.

### Playground

Ihrisko „Vyskúšaj“: kód, náhľad, ovládače, políčka, ťahateľné čísla a voliteľné prekrytie bez krokov.

- Props: `title`, `scenario` (z `cssPlayground`), `tabs`.
- Kód: `components/learn/playground.tsx`.

### ViewportControls

Posuvník šírky náhľadu, aktuálna hodnota, hotové šírky a stav podmienok `@media`. Mení skutočný viewport iframe.

- Props: `viewport`, `width`, `fixed`, `changed`, `onChange`, `queries`.
- Scenár: `viewport` (pozri [obsah.md](obsah.md#šírka-náhľadu-a-media)).
- Kód: `components/learn/viewport-controls.tsx`; podmienky v `lib/css/media.ts`.
- Katalóg: `/katalog#viewport-controls`.

### ContentControls

Zaškrtávacie prepínače obsahu a tlačidlá počtu položiek.

- Props: `switches`, `counters`, `flags`, `onChange`, `tailwind`.
- Scenár: `switches`, `counters`.
- Kód: `components/learn/controls/content-controls.tsx`.
- Katalóg: `/katalog#content-controls`.

### Timeline

Záložky s rokmi (ovládané šípkami), pod vybranou hodnotenie techniky a ihrisko.

- Props: `label`, `items` (`{ id, year, label, note, scenario }[]`). MDX komponent.
- Kód: `components/learn/timeline.tsx`.
- Katalóg: `/katalog#timeline`.

### NthPlayground

Ihrisko: vzorec `an+b` a voľba `nth-child`, `nth-of-type` alebo `nth-last-child` rozsvieti zhodné prvky v ukážke osem súrodencov. Beží bez iframe.

- Props: žiadne (je to MDX komponent `<NthPlayground />`).
- Kód: `components/learn/nth/nth-playground.tsx`.

### Explain

Vysvetlenie kroku: 1 – 2 vety s inline `**tučným**` a `` `kódom` ``. Iné značky sa nevyhodnocujú.

- Props: `text`.
- Kód: `components/learn/explain.tsx`; rozbor textu v `lib/text/inline-md.ts`.
- Katalóg: `/katalog#explain`.

### Predict

Predpoveď pred odhalením kroku: otázka s možnosťami, „Ukáž odpoveď“ vyhodnotí tip, „Preskočiť“ odhalí krok bez tipu.

- Props: `predict` (`question`, `options`, `answer`), `resolved`, `onResolve`. Otázka a možnosti vykresľujú `**tučné**` a `` `kód` ``.
- Kód: `components/learn/predict.tsx`.
- Katalóg: `/katalog#predict`.

### Quiz

Kvíz na konci lekcie: každá otázka sa overuje samostatne, po poslednej sa ukáže skóre a „Skúsiť znova“.

- Props: `id`, `questions` (`question`, `options`, `answer`, `explain`), `title`. Texty vykresľujú `**tučné**` a `` `kód` ``.
- Kód: `components/learn/quiz.tsx`.
- Katalóg: `/katalog#quiz`.

### TermPopover

Pojem v texte lekcie: tlačidlo (klik, ťuknutie, Enter, medzerník) otvorí definíciu a odkaz na glosár. V MDX sa píše ako `<Term>`.

- Props: `term`, `definition`, `href`, `children`.
- Kód: `components/learn/term-popover.tsx`; údaje mu dodá `components/mdx/term.tsx`.

### CodePanel

Záložky kódu (HTML, CSS, Tailwind, JavaScript, HTTP). Riadky, ktoré ešte nepribudli, sú stlmené; nové a zmenené majú glyf `+` a `~`; krok môže riadok zvýrazniť.

- Props: `tabs` (`{ id, code: CodeVersions }[]`), `step`, `label`, `onLineClick`, `onLineHover`.
- Kód: `components/learn/code-panel/code-panel.tsx`; značky riadkov počíta `lib/code/line-marks.ts`.
- Katalóg: `/katalog#code-panel`.

### Cheatsheet

Karta s kódom na zapamätanie so zvýraznením a tlačidlom „Kopírovať“.

- Props: `children` (kód), `lang`, `title`.
- Kód: `components/learn/cheatsheet.tsx`.

### StepPlayer

Prehrávač krokov: klávesy, hash v URL, autoplay a ovládacia lišta. Obsah scény číta aktuálny krok cez `useStep()`.

- Props: `scene`, `steps`, `label`, `autoplayMs`, `className`, `tools`, `children`.
- Kód: `components/learn/step-player/step-player.tsx`.

### Scene

Zloží scénu lekcie: prehrávač krokov, panel kódu, náhľad v sandboxe, „Čo sa zmenilo“, vysvetlenie a predpoveď. So sandboxom pracuje cez hooky `use-*`.

- Props: `id`, `title`, `scenario`, `tabs`.
- Kód: `components/learn/scene.tsx` a hooky `use-scene.ts`, `use-css-scene.ts`.

### RuleAnatomy

Rozklad CSS pravidla: tlačidlá a prechod myšou zvýraznia selektor, blok, deklaráciu, vlastnosť alebo hodnotu a ukážu vetu o význame.

- Props: `selector`, `declarations` (`{ prop, value }[]`). MDX komponent.
- Kód: `components/learn/rule-anatomy.tsx`.
- Katalóg: `/katalog#rule-anatomy`.

### FileTabs

Záložky so súbormi (napríklad inline, interný a externý štýl), každá s vetou a blokmi kódu.

- Props: `label`, `tabs` (`{ id, label, note, files: { name, lang, code }[] }[]`). MDX komponent.
- Kód: `components/learn/file-tabs.tsx`.
- Katalóg: `/katalog#file-tabs`.

### GeneratedCss

Tlačidlo „Ukáž vygenerované CSS“: v pomocnom iframe s `@tailwindcss/browser` vykreslí HTML a prečíta pravidlá vrstvy `utilities` správou `utilities`.

- Props: `html` (HTML s Tailwind triedami). MDX komponent.
- Kód: `components/learn/generated-css.tsx`, hook `use-generated-css.ts`.
- Katalóg: `/katalog#generated-css`.

### SelectorGolf

Výzvy na napísanie selektora. Zhody sa rátajú v rodičovi cez `DOMParser`, ukazujú sa v strome prvkov; neplatný zápis má hlášku. Výzva je splnená pri rovnakej množine prvkov ako referenčný selektor, hviezdička pri zápise nie dlhšom než referenčný.

- Props: `html`, `challenges` (`{ task, solution }[]`). MDX komponent.
- Kód: `components/learn/golf/selector-golf.tsx`; porovnanie v `lib/css/golf.ts`.
- Katalóg: `/katalog#selector-golf`.
- Obmedzenie: pseudotriedy stavu (`:hover`) a pseudoprvky nemajú zhody.

### SpecificityCalculator

Kalkulačka: napísaný selektor rozloží na časti, označí ich (ID, trieda, prvok, 0) farbou aj textom a ukáže vektor. Selektor so zoznamom alebo neplatný zápis má hlášku.

- Props: žiadne (MDX komponent `<SpecificityCalculator />`).
- Kód: `components/learn/specificity/specificity-calculator.tsx`; rozklad v `lib/css/specificity.ts`.
- Katalóg: `/katalog#specificity-calculator`.

### WhichWins

Hra „Ktoré vyhrá?“: v kole sú dve pravidlá, A je v kóde pred B. Po voľbe ukáže skóre oboch a na konci výsledok.

- Props: `rounds` (`{ a, b }[]` so selektormi). MDX komponent.
- Kód: `components/learn/specificity/which-wins.tsx`.
- Katalóg: `/katalog#which-wins`.

### LinkStates

Simulácia stavov odkazu (`:visited`, `:focus-visible`, `:hover`, `:active`) s meniteľným poradím pravidiel; ukáže víťaza a ukážku s jeho farbou.

- Props: žiadne (MDX komponent `<LinkStates />`).
- Kód: `components/learn/link-states.tsx`; pravidlo víťaza v `lib/css/link-states.ts`.
- Katalóg: `/katalog#link-states`.

### HtmlScene

Scéna, v ktorej kroky menia HTML: kód so zmenenými riadkami, nákres blokov, zoznam orientačných bodov a panel zmien.

- Props: `id`, `title`, `scenario` (z `htmlScenario`).
- Kód: `components/learn/html-scene/`; výpočet v `lib/scenario/html.ts` a `lib/html/landmarks.ts`.
- Katalóg: `/katalog#html-scene`.
- Obmedzenie: prístupný názov `section` a `form` sa pozná iba z `aria-label`, `aria-labelledby` a `title`.

### HtmlBuilder

Stavebnica stránky: paleta, plátno s vnorenými blokmi, živý kód, kontrola pravidiel a výzva. Presun ťahaním (`createTransfer`), klávesnicou (medzera, šípky, medzera) alebo tlačidlami a ponukou „Presuň do…“; čítačom sa oznamuje po slovensky.

- Props: `challenge`.
- Kód: `components/learn/builder/`; model a pravidlá v `lib/html/`.
- Katalóg: `/katalog#html-builder`.
- Obmedzenie: blok nemá text ani atribúty, kontrolujú sa iba pravidlá z `lib/html/rules.ts`, nie celý validátor HTML.

### TagAtlas

Karty tagov s filtrom podľa textu a kategórie, ukážkou bez CSS a bočným panelom: predvolený štýl oproti `div` (meraný v iframe), atribúty, kategórie obsahu, odkaz na MDN a pri `a` diagram ciest.

- Props: `tags`, `obsolete`.
- Kód: `components/learn/atlas/`; dáta a typy v `lib/scenario/tags.ts`.
- Katalóg: `/katalog#tag-atlas`.

### ElementTree

Strom prvkov z HTML textu ako vnorený zoznam.

- Props: `html`, `label`.
- Kód: `components/learn/element-tree.tsx`.
- Katalóg: `/katalog#element-tree`.

### NetworkWire

`NetworkWire` zobrazuje smer prenosu a textový popis správy. `exchanges` opisuje požiadavky a odpovede, `packets` vyberie zobrazované správy. `part` je `request`, `response` alebo `body`. `detail` sa hodí na hlavičky alebo poradové číslo časti tela. Výber je riadený cez `selected` a `onSelect`. Pri nastavení obmedzeného pohybu sa správy zobrazia staticky.

### WaterfallView

`WaterfallView` zobrazuje spoločnú časovú os a pri každej požiadavke a jej závislosti uvádza presné časy v texte. `timings` môže vzniknúť cez `networkAt(exchanges, at)`. `end` nastaví minimálny koniec osi, aby mierka ostala pri krokovaní pevná. `selectedId` a `onSelect` prepoja výber s kódom. Ukážky pre oba vizualizéry sú v [sieťovom fixture](../tests/fixtures/visualizers/network.ts).

### NetworkScene a WebLayers

Lekcia 0.1 (`/uvod/ako-funguje-web/`) ukazuje obe scény. `NetworkScene` spája sieťové komponenty s HTTP kódom a krokovaním. `WebLayers` spája prepínače s kódom troch súborov a izolovaným náhľadom. Props a zápis krokov sú v [autorskej príručke](obsah.md#sieťová-scéna-a-tri-vrstvy).

### DomOverview

Zdroj HTML vľavo a graf zhora nadol vpravo: `window`, jeho vlastnosti `history`, `location`, `document` a `navigator` a pod `document` strom uzlov. Uzol pod kurzorom, vo fokuse alebo po ťuknutí označí svoje riadky a naopak; pod grafom sa vypíše jeho typ, `nodeName`, rodič a počet detí. Graf je jedna zastávka tabulátora: ↑ rodič, ↓ prvé dieťa, ← → súrodenci, `Home` koreň, `Escape` zruší výber. Pre čítačky je to vnorený zoznam. Od šírky 32 rem sa kreslí graf, pod ňou odsadený strom; od 48 rem stojí kód vedľa grafu.

- Props: `data` (`DomOverviewData` z `domOverview(source)`).
- Kód: `components/learn/dom-overview/`; dáta v `lib/scenario/dom-overview.ts`, rozloženie v `lib/dom/overview-layout.ts`.
- Katalóg: `/katalog#dom-overview`.
- Obmedzenie: zdroj má jeden prvok, text alebo komentár na začiatku riadka a každý prvok má koncovú značku. Značky, ktoré by parser doplnil sám (napríklad `tbody`), treba napísať, inak by v grafe chýbali. Textové uzly z bielych znakov a `doctype` graf nekreslí. Šírka grafu sa nezmenšuje: strom širší než 32 rem potrebuje vyšší prah v triedach `@min-[32rem]`, stráži to `tests/dom-overview.test.ts`.

### DomTree

Strom odsadených uzlov a graf vetiev nad tou istou snímkou. Prvky, texty a komentáre majú farebné okraje a textové označenia. Zobrazenie označí aktuálny uzol, poradové číslo zhody, zmeny, biele znaky aj prvky doplnené parserom.

- Props: `snapshot`, `initialGraph?`, `compact?`, `current?`, `matches?`, `changed?`, `onSelect?`.
- Klávesnica: Tab prechádza medzi tlačidlami, Enter alebo medzera aktivuje režim alebo uzol. Rozvetvenie je čitateľné aj ako hierarchia zoznamov.
- Živá ukážka: `/katalog#dom-tree`.

### DomResults

Výsledky pomenovaných čítaní, referencie na uzly, typy a dĺžky kolekcií. Konzola uvedie výpis alebo výnimku spolu s číslom riadka.

- Props: `snapshot`.
- Živá ukážka: `/katalog#dom-results`.

### DomScene

Skladá panel kódu a výsledok. Pod kompaktným náhľadom je strom s vlastným posunom na aktuálny alebo zmenený uzol, potom panel zmien a vysvetlenie. Navigátor je pri širšom paneli vedľa stromu. Scenár určuje, či krok prehrá JavaScript alebo spracuje časť HTML zdroja.

- Props: `id`, `title`, `scenario`.
- Živá ukážka: `/katalog#dom-scene`.

### PipelineView, ThreeTreesView a ReaderPreview

`PipelineView` dostane `stage` a `snapshot`. Prepojí HTML → DOM a CSS → CSSOM s modelom render tree, odmeraným layoutom a modelom paint. Dosiahnuté stanice si ponechajú údaje, predpoveď cez `pending` odloží naplnenie označenej stanice. Layout kreslí obsah a padding v pomere odčítaných rozmerov. Krátka animácia po spojnici sa vypne pri obmedzenom pohybe. `ThreeTreesView` dostane `snapshot` a porovná DOM, model podľa `display` a zjednodušený odhad stromu prístupnosti. V renderi odlíši neprítomný box od boxu bez viditeľnej kresby.

`ReaderPreview` odvodí zo značky a atribútov v `snapshot` výkladový text. Používateľ môže text prehrať cez Web Speech API. Čítanie sa ruší pri odpojení kroku, pri odchode zo scény z viewportu alebo pri skrytí stránky.

Stavy sú v katalógu `/katalog#pipeline-view` a [fixtures](../tests/fixtures/visualizers/rendering.ts).

### TraceScene a TraceSnippets

Scéna nad `traceScenario`: vľavo kód (nevykonané riadky sú stlmené, riadky kroku zvýraznené), vpravo predpoveď, vizualizér podľa pohľadu, panel zmien, vysvetlenie a konzola s `[Riadok N]`. „Kopírovať“ vždy skopíruje celý kód. `TraceSnippets` vyberá scény záložkami; pripojená je iba vybraná a hash `#krok-<id>-<úryvok>-<n>` otvorí správnu záložku.

- Props: `TraceScene` `id`, `title`, `scenario`; `TraceSnippets` `id`, `title`, `snippets` (`{ id, label, scenario }`).
- Živá ukážka: `/katalog#trace-scene`.

### MemoryDiagram

Model pamäte: premenné vľavo, objekty ako karty vpravo (vnorené v druhom stĺpci) a SVG šípky merané zo skutočných polôh. Šípky sa prepočítajú po zmene veľkosti, po načítaní písma a pri posúvaní. Karta s dvomi a viac odkazmi má hrubý okraj, ikonu a počet. Nový objekt, zmenené pole a nová šípka sú zvýraznené farbou aj znakom alebo hrúbkou. Textový prepis je pre čítače obrazovky. Kde engine hodnoty ukladá, diagram netvrdí.

- Props: `state`, `previous`, `declarations`.
- Živá ukážka: `/katalog#memory-diagram` a [fixtures](../tests/fixtures/visualizers/trace.ts).

### ReachDiagram

Graf odkazov od koreňov: karta `window`, premenné skriptu a objekty v mriežke, šípky ako v `MemoryDiagram`. Stav karty je napísaný textom („dosiahnuteľný“, „nedosiahnuteľný“, „✓ označený“, „✕ neoznačený“) a tvarom okraja (hrubý, čiarkovaný); šípky z nedosiahnuteľných kariet sú čiarkované. Mark a sweep sú fázy modelu, kód ich nespúšťa.

- Props: `state`, `previous` (`ReachState`: premenné, objekty, poloha kariet, fáza).
- Kód: `components/learn/reach-diagram/`; dosiahnuteľnosť počíta `lib/memory/reachability.ts`, riadky panelu `lib/diff/reach-diff.ts`.
- Živá ukážka: `/katalog#reach-diagram` a [fixtures](../tests/fixtures/visualizers/memory.ts).

### LeakDemo, HolderPath a RetainedMeter

`LeakDemo` ukazuje štyri úniky v záložkách s prepínačom únik a oprava. Zobrazený kód z `lib/memory/leak-sources.ts` sa spúšťa v skrytom `iframe`; `HolderPath` ukazuje cestu odkazov od `window` a `RetainedMeter` počet z inštrumentácie (najviac 100 volaní na okno).

- Props: `LeakDemo` nemá; `HolderPath` dostáva `path` (`null` pred behom), `RetainedMeter` `value`, `max`, `unit`.
- Kód: `components/learn/leak-demo/`; beh a počítanie v `lib/memory/`.
- Živé ukážky: `/katalog#leak-demo`.

### ScopeDiagram

Oblasti platnosti ako vnorené rámy podľa zápisu v kóde. Hľadanie mena čísluje navštívené scope zvnútra von, premenná v temporal dead zone má prerušovaný okraj a text, držaný scope uvádza, kto ho drží.

- Props: `state`, `previous`.
- Živá ukážka: `/katalog#scope-diagram`.

### LaneBoard

Pruhy Call Stack, Web APIs, Microtask Queue, Task Queue a Console a fáza event loopu. Karta s rovnakým `id` sa po kroku presunie (iba `transform` a `opacity`, pri obmedzenom pohybe bez animácie). Nová karta má `+`, presunutá `→`. Konzolu kreslí sám, `TraceBody` ju preto nepridáva.

- Props: `state`, `previous` (`LaneState` z `lib/scenario/trace-lanes.ts`), `log`, `added`.
- Živá ukážka: `/katalog#lane-board`.

### ChainPipeline

Články reťaze pod sebou so stavom, vstupnou hodnotou a žetónom hodnoty pre ďalší článok. Odsadenie (`depth`) ukazuje vnorenie callbackov.

- Props: `state`, `previous` (`ChainState` z `lib/scenario/trace-chain.ts`).
- Živá ukážka: `/katalog#chain-pipeline`.

### PromiseCard

Skutočný Promise zo zdroja `lib/async/promise-source.ts`: stav, hodnota, vetvy `then`, `catch`, `finally` a panel zmien po volaní.

- Props: žiadne.
- Živá ukážka: `/katalog#promise-card`.

### PromiseCombinators

Tri skutočné Promise pod `Promise.all` alebo `Promise.race` s pruhmi priebehu (UI SDK `Progress`) a voľbou zlyhania jednej úlohy. Zdroj je v `lib/async/combinator-source.ts`.

- Props: žiadne.
- Živá ukážka: `/katalog#promise-combinators`.

### LinkedCode

Dva zápisy vedľa seba s prepojenými skupinami riadkov. Skupinu vyberie tlačidlo (aj klávesnicou) alebo prechod myšou.

- Props: `data` z `linkedCode` (`lib/scenario/linked-code.ts`).
- Živá ukážka: `/katalog#linked-code`.

### FpsMeter

FPS po oknách 250 ms, pás (UI SDK `Meter`), história okien a najdlhší rozostup snímok. Okno bez snímky má `✕`. Snímky meria hook `useFrames` (`fps-meter/use-frames.ts`): beží iba, kým je prvok v okne a karta viditeľná.

- Props: `samples`, `longest`, `paused`.
- Živá ukážka: `/katalog#fps-meter`.

### FreezeDemo

Skutočný 2 s výpočet na hlavnom vlákne, po kúskoch cez `setTimeout` a vo Web Workeri. Spustený zdroj je ten istý, aký vidno v paneli (`lib/async/freeze-source.ts`). Worker vzniká z Blob URL, preto nezávisí od `basePath`; pri odchode zo stránky sa ukončí.

- Props: žiadne.
- Živá ukážka: `/katalog#freeze-demo`.

### RuntimeMap

HTML diagram: čo patrí JavaScript enginu a čo prehliadaču.

- Props: žiadne.
- Živá ukážka: `/katalog#runtime-map`.

### ModelScene a ModelSnippets

Scéna nad modelom (`modelScenario`): kód, konzola, panel zmien a vizuál podľa `view`. `ModelSnippets` prepína viac zápisov záložkami. Funkcia `verify` sa do prehliadača neposiela.

- Props: `id`, `title`, `scenario`; `ModelSnippets` má `snippets` (`{ id, label, scenario }[]`).

### FetchStage a FetchTiming

Pakety medzi prehliadačom a serverom (`NetworkWire`), karta odpovede (`status`, `ok`, `body`), časti tela, `JsonViewer`, zoznam v stránke a chyba. `FetchTiming` má posuvník latencie s predvoľbami a `WaterfallView`. Stav je simulácia.

- Props: `state` typu `FetchState` (`lib/scenario/model-states.ts`).

### BlockingTimelines

Dve časové osi: sieť a hlavné vlákno pri synchrónnom XHR a pri `fetch`. Je to simulácia, synchrónna požiadavka sa neposiela.

- Props: `state`: ktorá strana je aktívna a čas v ms.

### ServerEcho

Model servera: čo je uložené v prehliadači a čo dostane server v hlavičke `Cookie` a v tele. Web je statický, preto je to simulácia.

- Props: `state` typu `EchoState`.

### RealRequest

Skutočný `fetch` alebo `XMLHttpRequest` na `public/api/data.json` a na chýbajúci súbor. Zdroj v paneli je ten, ktorý sa spustí (`lib/async/request-source.ts`), s adresou podľa `basePath`. Stránka navyše vypne cache a pri odchode požiadavku zruší.

- Props: `api`: `"fetch"` (predvolené) alebo `"xhr"`.

### JsonViewer

Strom hodnoty po `JSON.parse` (UI SDK `Tree`): klávesnica, typ uzla textom, voliteľné zvýraznenie kľúča.

- Props: `value`, `label`, `highlight`.

### JsonXml

Rovnaké dáta v JSON a XML vedľa seba, veľkosť v bajtoch spočítaná z textu, výber kľúča zvýrazní riadky v oboch zápisoch.

- Props: `json`, `xml` (text súborov).

### JsonParseDemo

`JSON.stringify` a `JSON.parse` a chyba `res.json()` pri neplatnom JSON. Kód v paneli sa naozaj vykoná.

- Props: žiadne.

### StorageScene

Scéna nad skutočným úložiskom (`storageScenario`). Krok vyčistí kľúče scény a vykoná zobrazený kód od začiatku po tento krok. Tlačidlo „Vyčistiť demo“ maže iba záznamy s predponou `webte-demo:`.

- Props: `id`, `title`, `scenario`.

### StorageInspector

Záznamy `localStorage`, `sessionStorage` a cookies s predponou `webte-demo:`, veľkosť, značky `+`, `~`, `−`, odpočet expirácie a merač limitu cookie. Iné kľúče nečíta do zobrazenia.

- Props: `snapshot`, `previous`, `expires`, `expiring`, `attempt`.
- Živá ukážka: `/katalog#storage-inspector`.

### TabsDemo

Skutočné `sessionStorage`, `localStorage` a udalosť `storage` medzi tabmi; tlačidlá otvoria lekciu v novom tabe s `opener` alebo s `noopener`.

- Props: `path`: cesta cookie mazanej pri čistení, predvolene koreň webu vrátane `basePath`.

<!-- BEGIN:generated-usage -->
## Použitie v lekciách

Generované z `content/` príkazom `npm run docs`; neupravuj ručne.

- **Scene**: [Kostra dokumentu a blokové prvky](/html/kostra/) (`content/01-html/01-kostra.mdx`), [Anatómia pravidla, pripojenie CSS a Tailwind](/css/anatomia/) (`content/02-css/01-anatomia.mdx`), [Selektory](/css/selektory/) (`content/02-css/02-selektory.mdx`), [Dedičnosť, hromadná a kontextová deklarácia](/css/dedicnost/) (`content/02-css/03-dedicnost.mdx`), [Špecificita a kaskáda](/css/specificita/) (`content/02-css/04-specificita.mdx`), [Box model](/css/box-model/) (`content/02-css/05-box-model.mdx`), [Text pred CSS a po ňom](/css/text/) (`content/02-css/06-text.mdx`), [Tabuľka krok po kroku](/css/tabulka/) (`content/02-css/07-tabulka.mdx`), [Layout kedysi a dnes](/css/layout/) (`content/02-css/08-layout.mdx`), [Flexbox](/css/flexbox/) (`content/02-css/09-flexbox.mdx`), [Grid a responzivita](/css/grid/) (`content/02-css/10-grid.mdx`)
- **StepPlayer**: [Ako funguje web](/uvod/ako-funguje-web/) (`content/00-uvod/01-ako-funguje-web.mdx`), [Kostra dokumentu a blokové prvky](/html/kostra/) (`content/01-html/01-kostra.mdx`), [Sémantické tagy a stavebnica](/html/semantika/) (`content/01-html/02-semantika.mdx`), [Anatómia pravidla, pripojenie CSS a Tailwind](/css/anatomia/) (`content/02-css/01-anatomia.mdx`), [Selektory](/css/selektory/) (`content/02-css/02-selektory.mdx`), [Dedičnosť, hromadná a kontextová deklarácia](/css/dedicnost/) (`content/02-css/03-dedicnost.mdx`), [Špecificita a kaskáda](/css/specificita/) (`content/02-css/04-specificita.mdx`), [Box model](/css/box-model/) (`content/02-css/05-box-model.mdx`), [Text pred CSS a po ňom](/css/text/) (`content/02-css/06-text.mdx`), [Tabuľka krok po kroku](/css/tabulka/) (`content/02-css/07-tabulka.mdx`), [Layout kedysi a dnes](/css/layout/) (`content/02-css/08-layout.mdx`), [Flexbox](/css/flexbox/) (`content/02-css/09-flexbox.mdx`), [Grid a responzivita](/css/grid/) (`content/02-css/10-grid.mdx`), [Od HTML k pixelom](/dom/od-html-k-pixelom/) (`content/03-dom/01-od-html-k-pixelom.mdx`), [Čo je DOM a jeho história](/dom/co-je-dom/) (`content/03-dom/02-co-je-dom.mdx`), [Navigácia v strome: Node vs Element](/dom/navigacia/) (`content/03-dom/03-navigacia.mdx`), [Hierarchia rozhraní](/dom/hierarchia/) (`content/03-dom/04-hierarchia.mdx`), [Hľadanie prvkov](/dom/hladanie/) (`content/03-dom/05-hladanie.mdx`), [Tvorba, vkladanie, odstraňovanie](/dom/tvorba/) (`content/03-dom/06-tvorba.mdx`), [Udalosti](/dom/udalosti/) (`content/03-dom/07-udalosti.mdx`), [Memory leaks](/dom/memory-leaks/) (`content/03-dom/08-memory-leaks.mdx`), [Kópie a referencie](/javascript/kopie/) (`content/04-javascript/01-kopie.mdx`), [Scope a closures](/javascript/scope/) (`content/04-javascript/02-scope.mdx`), [Event loop](/javascript/event-loop/) (`content/04-javascript/03-event-loop.mdx`), [Callback → Promise → async/await](/javascript/promise-async/) (`content/04-javascript/04-promise-async.mdx`), [Fetch, AJAX a Axios](/javascript/fetch/) (`content/04-javascript/05-fetch.mdx`), [Cookies, localStorage, sessionStorage](/javascript/uloziska/) (`content/04-javascript/06-uloziska.mdx`), [SVG vs Canvas](/grafika/svg-vs-canvas/) (`content/05-grafika/01-svg-vs-canvas.mdx`), [Kreslíme na canvas](/grafika/kreslime-na-canvas/) (`content/05-grafika/02-kreslime-na-canvas.mdx`)
- **CodePanel**: [Ako funguje web](/uvod/ako-funguje-web/) (`content/00-uvod/01-ako-funguje-web.mdx`), [Kostra dokumentu a blokové prvky](/html/kostra/) (`content/01-html/01-kostra.mdx`), [Sémantické tagy a stavebnica](/html/semantika/) (`content/01-html/02-semantika.mdx`), [Anatómia pravidla, pripojenie CSS a Tailwind](/css/anatomia/) (`content/02-css/01-anatomia.mdx`), [Selektory](/css/selektory/) (`content/02-css/02-selektory.mdx`), [Dedičnosť, hromadná a kontextová deklarácia](/css/dedicnost/) (`content/02-css/03-dedicnost.mdx`), [Špecificita a kaskáda](/css/specificita/) (`content/02-css/04-specificita.mdx`), [Box model](/css/box-model/) (`content/02-css/05-box-model.mdx`), [Text pred CSS a po ňom](/css/text/) (`content/02-css/06-text.mdx`), [Tabuľka krok po kroku](/css/tabulka/) (`content/02-css/07-tabulka.mdx`), [Layout kedysi a dnes](/css/layout/) (`content/02-css/08-layout.mdx`), [Flexbox](/css/flexbox/) (`content/02-css/09-flexbox.mdx`), [Grid a responzivita](/css/grid/) (`content/02-css/10-grid.mdx`), [Od HTML k pixelom](/dom/od-html-k-pixelom/) (`content/03-dom/01-od-html-k-pixelom.mdx`), [Čo je DOM a jeho história](/dom/co-je-dom/) (`content/03-dom/02-co-je-dom.mdx`), [Navigácia v strome: Node vs Element](/dom/navigacia/) (`content/03-dom/03-navigacia.mdx`), [Hierarchia rozhraní](/dom/hierarchia/) (`content/03-dom/04-hierarchia.mdx`), [Hľadanie prvkov](/dom/hladanie/) (`content/03-dom/05-hladanie.mdx`), [Tvorba, vkladanie, odstraňovanie](/dom/tvorba/) (`content/03-dom/06-tvorba.mdx`), [Udalosti](/dom/udalosti/) (`content/03-dom/07-udalosti.mdx`), [Memory leaks](/dom/memory-leaks/) (`content/03-dom/08-memory-leaks.mdx`), [Kópie a referencie](/javascript/kopie/) (`content/04-javascript/01-kopie.mdx`), [Scope a closures](/javascript/scope/) (`content/04-javascript/02-scope.mdx`), [Event loop](/javascript/event-loop/) (`content/04-javascript/03-event-loop.mdx`), [Callback → Promise → async/await](/javascript/promise-async/) (`content/04-javascript/04-promise-async.mdx`), [Fetch, AJAX a Axios](/javascript/fetch/) (`content/04-javascript/05-fetch.mdx`), [Cookies, localStorage, sessionStorage](/javascript/uloziska/) (`content/04-javascript/06-uloziska.mdx`), [SVG vs Canvas](/grafika/svg-vs-canvas/) (`content/05-grafika/01-svg-vs-canvas.mdx`), [Kreslíme na canvas](/grafika/kreslime-na-canvas/) (`content/05-grafika/02-kreslime-na-canvas.mdx`)
- **ChangeLog**: [Ako funguje web](/uvod/ako-funguje-web/) (`content/00-uvod/01-ako-funguje-web.mdx`), [Kostra dokumentu a blokové prvky](/html/kostra/) (`content/01-html/01-kostra.mdx`), [Sémantické tagy a stavebnica](/html/semantika/) (`content/01-html/02-semantika.mdx`), [Atlas HTML tagov](/html/atlas-tagov/) (`content/01-html/03-atlas-tagov.mdx`), [Anatómia pravidla, pripojenie CSS a Tailwind](/css/anatomia/) (`content/02-css/01-anatomia.mdx`), [Selektory](/css/selektory/) (`content/02-css/02-selektory.mdx`), [Dedičnosť, hromadná a kontextová deklarácia](/css/dedicnost/) (`content/02-css/03-dedicnost.mdx`), [Špecificita a kaskáda](/css/specificita/) (`content/02-css/04-specificita.mdx`), [Box model](/css/box-model/) (`content/02-css/05-box-model.mdx`), [Text pred CSS a po ňom](/css/text/) (`content/02-css/06-text.mdx`), [Tabuľka krok po kroku](/css/tabulka/) (`content/02-css/07-tabulka.mdx`), [Layout kedysi a dnes](/css/layout/) (`content/02-css/08-layout.mdx`), [Flexbox](/css/flexbox/) (`content/02-css/09-flexbox.mdx`), [Grid a responzivita](/css/grid/) (`content/02-css/10-grid.mdx`), [Od HTML k pixelom](/dom/od-html-k-pixelom/) (`content/03-dom/01-od-html-k-pixelom.mdx`), [Čo je DOM a jeho história](/dom/co-je-dom/) (`content/03-dom/02-co-je-dom.mdx`), [Navigácia v strome: Node vs Element](/dom/navigacia/) (`content/03-dom/03-navigacia.mdx`), [Hierarchia rozhraní](/dom/hierarchia/) (`content/03-dom/04-hierarchia.mdx`), [Hľadanie prvkov](/dom/hladanie/) (`content/03-dom/05-hladanie.mdx`), [Tvorba, vkladanie, odstraňovanie](/dom/tvorba/) (`content/03-dom/06-tvorba.mdx`), [Udalosti](/dom/udalosti/) (`content/03-dom/07-udalosti.mdx`), [Memory leaks](/dom/memory-leaks/) (`content/03-dom/08-memory-leaks.mdx`), [Kópie a referencie](/javascript/kopie/) (`content/04-javascript/01-kopie.mdx`), [Scope a closures](/javascript/scope/) (`content/04-javascript/02-scope.mdx`), [Event loop](/javascript/event-loop/) (`content/04-javascript/03-event-loop.mdx`), [Callback → Promise → async/await](/javascript/promise-async/) (`content/04-javascript/04-promise-async.mdx`), [Fetch, AJAX a Axios](/javascript/fetch/) (`content/04-javascript/05-fetch.mdx`), [Cookies, localStorage, sessionStorage](/javascript/uloziska/) (`content/04-javascript/06-uloziska.mdx`), [SVG vs Canvas](/grafika/svg-vs-canvas/) (`content/05-grafika/01-svg-vs-canvas.mdx`), [Kreslíme na canvas](/grafika/kreslime-na-canvas/) (`content/05-grafika/02-kreslime-na-canvas.mdx`)
- **Explain**: [Ako funguje web](/uvod/ako-funguje-web/) (`content/00-uvod/01-ako-funguje-web.mdx`), [Kostra dokumentu a blokové prvky](/html/kostra/) (`content/01-html/01-kostra.mdx`), [Sémantické tagy a stavebnica](/html/semantika/) (`content/01-html/02-semantika.mdx`), [Anatómia pravidla, pripojenie CSS a Tailwind](/css/anatomia/) (`content/02-css/01-anatomia.mdx`), [Selektory](/css/selektory/) (`content/02-css/02-selektory.mdx`), [Dedičnosť, hromadná a kontextová deklarácia](/css/dedicnost/) (`content/02-css/03-dedicnost.mdx`), [Špecificita a kaskáda](/css/specificita/) (`content/02-css/04-specificita.mdx`), [Box model](/css/box-model/) (`content/02-css/05-box-model.mdx`), [Text pred CSS a po ňom](/css/text/) (`content/02-css/06-text.mdx`), [Tabuľka krok po kroku](/css/tabulka/) (`content/02-css/07-tabulka.mdx`), [Layout kedysi a dnes](/css/layout/) (`content/02-css/08-layout.mdx`), [Flexbox](/css/flexbox/) (`content/02-css/09-flexbox.mdx`), [Grid a responzivita](/css/grid/) (`content/02-css/10-grid.mdx`), [Od HTML k pixelom](/dom/od-html-k-pixelom/) (`content/03-dom/01-od-html-k-pixelom.mdx`), [Čo je DOM a jeho história](/dom/co-je-dom/) (`content/03-dom/02-co-je-dom.mdx`), [Navigácia v strome: Node vs Element](/dom/navigacia/) (`content/03-dom/03-navigacia.mdx`), [Hierarchia rozhraní](/dom/hierarchia/) (`content/03-dom/04-hierarchia.mdx`), [Hľadanie prvkov](/dom/hladanie/) (`content/03-dom/05-hladanie.mdx`), [Tvorba, vkladanie, odstraňovanie](/dom/tvorba/) (`content/03-dom/06-tvorba.mdx`), [Udalosti](/dom/udalosti/) (`content/03-dom/07-udalosti.mdx`), [Memory leaks](/dom/memory-leaks/) (`content/03-dom/08-memory-leaks.mdx`), [Kópie a referencie](/javascript/kopie/) (`content/04-javascript/01-kopie.mdx`), [Scope a closures](/javascript/scope/) (`content/04-javascript/02-scope.mdx`), [Event loop](/javascript/event-loop/) (`content/04-javascript/03-event-loop.mdx`), [Callback → Promise → async/await](/javascript/promise-async/) (`content/04-javascript/04-promise-async.mdx`), [Fetch, AJAX a Axios](/javascript/fetch/) (`content/04-javascript/05-fetch.mdx`), [Cookies, localStorage, sessionStorage](/javascript/uloziska/) (`content/04-javascript/06-uloziska.mdx`), [SVG vs Canvas](/grafika/svg-vs-canvas/) (`content/05-grafika/01-svg-vs-canvas.mdx`), [Kreslíme na canvas](/grafika/kreslime-na-canvas/) (`content/05-grafika/02-kreslime-na-canvas.mdx`)
- **Predict**: [Ako funguje web](/uvod/ako-funguje-web/) (`content/00-uvod/01-ako-funguje-web.mdx`), [Kostra dokumentu a blokové prvky](/html/kostra/) (`content/01-html/01-kostra.mdx`), [Sémantické tagy a stavebnica](/html/semantika/) (`content/01-html/02-semantika.mdx`), [Atlas HTML tagov](/html/atlas-tagov/) (`content/01-html/03-atlas-tagov.mdx`), [Anatómia pravidla, pripojenie CSS a Tailwind](/css/anatomia/) (`content/02-css/01-anatomia.mdx`), [Selektory](/css/selektory/) (`content/02-css/02-selektory.mdx`), [Dedičnosť, hromadná a kontextová deklarácia](/css/dedicnost/) (`content/02-css/03-dedicnost.mdx`), [Špecificita a kaskáda](/css/specificita/) (`content/02-css/04-specificita.mdx`), [Box model](/css/box-model/) (`content/02-css/05-box-model.mdx`), [Text pred CSS a po ňom](/css/text/) (`content/02-css/06-text.mdx`), [Tabuľka krok po kroku](/css/tabulka/) (`content/02-css/07-tabulka.mdx`), [Layout kedysi a dnes](/css/layout/) (`content/02-css/08-layout.mdx`), [Flexbox](/css/flexbox/) (`content/02-css/09-flexbox.mdx`), [Grid a responzivita](/css/grid/) (`content/02-css/10-grid.mdx`), [Od HTML k pixelom](/dom/od-html-k-pixelom/) (`content/03-dom/01-od-html-k-pixelom.mdx`), [Čo je DOM a jeho história](/dom/co-je-dom/) (`content/03-dom/02-co-je-dom.mdx`), [Navigácia v strome: Node vs Element](/dom/navigacia/) (`content/03-dom/03-navigacia.mdx`), [Hierarchia rozhraní](/dom/hierarchia/) (`content/03-dom/04-hierarchia.mdx`), [Hľadanie prvkov](/dom/hladanie/) (`content/03-dom/05-hladanie.mdx`), [Tvorba, vkladanie, odstraňovanie](/dom/tvorba/) (`content/03-dom/06-tvorba.mdx`), [Udalosti](/dom/udalosti/) (`content/03-dom/07-udalosti.mdx`), [Memory leaks](/dom/memory-leaks/) (`content/03-dom/08-memory-leaks.mdx`), [Kópie a referencie](/javascript/kopie/) (`content/04-javascript/01-kopie.mdx`), [Scope a closures](/javascript/scope/) (`content/04-javascript/02-scope.mdx`), [Event loop](/javascript/event-loop/) (`content/04-javascript/03-event-loop.mdx`), [Callback → Promise → async/await](/javascript/promise-async/) (`content/04-javascript/04-promise-async.mdx`), [Fetch, AJAX a Axios](/javascript/fetch/) (`content/04-javascript/05-fetch.mdx`), [Cookies, localStorage, sessionStorage](/javascript/uloziska/) (`content/04-javascript/06-uloziska.mdx`), [SVG vs Canvas](/grafika/svg-vs-canvas/) (`content/05-grafika/01-svg-vs-canvas.mdx`), [Kreslíme na canvas](/grafika/kreslime-na-canvas/) (`content/05-grafika/02-kreslime-na-canvas.mdx`)
- **NthRuler**: [Tabuľka krok po kroku](/css/tabulka/) (`content/02-css/07-tabulka.mdx`)
- **NthBadges**: [Tabuľka krok po kroku](/css/tabulka/) (`content/02-css/07-tabulka.mdx`)
- **NthPlayground**: [Tabuľka krok po kroku](/css/tabulka/) (`content/02-css/07-tabulka.mdx`)
- **BoxOverlay**: [Box model](/css/box-model/) (`content/02-css/05-box-model.mdx`)
- **SelectorLens**: [Selektory](/css/selektory/) (`content/02-css/02-selektory.mdx`), [Dedičnosť, hromadná a kontextová deklarácia](/css/dedicnost/) (`content/02-css/03-dedicnost.mdx`)
- **SpecificityBoard**: [Špecificita a kaskáda](/css/specificita/) (`content/02-css/04-specificita.mdx`)
- **AxisOverlay**: [Flexbox](/css/flexbox/) (`content/02-css/09-flexbox.mdx`), [Grid a responzivita](/css/grid/) (`content/02-css/10-grid.mdx`)
- **PropertyControls**: [Kostra dokumentu a blokové prvky](/html/kostra/) (`content/01-html/01-kostra.mdx`), [Anatómia pravidla, pripojenie CSS a Tailwind](/css/anatomia/) (`content/02-css/01-anatomia.mdx`), [Dedičnosť, hromadná a kontextová deklarácia](/css/dedicnost/) (`content/02-css/03-dedicnost.mdx`), [Box model](/css/box-model/) (`content/02-css/05-box-model.mdx`), [Text pred CSS a po ňom](/css/text/) (`content/02-css/06-text.mdx`), [Flexbox](/css/flexbox/) (`content/02-css/09-flexbox.mdx`)
- **Playground**: [Kostra dokumentu a blokové prvky](/html/kostra/) (`content/01-html/01-kostra.mdx`), [Anatómia pravidla, pripojenie CSS a Tailwind](/css/anatomia/) (`content/02-css/01-anatomia.mdx`), [Dedičnosť, hromadná a kontextová deklarácia](/css/dedicnost/) (`content/02-css/03-dedicnost.mdx`), [Box model](/css/box-model/) (`content/02-css/05-box-model.mdx`), [Text pred CSS a po ňom](/css/text/) (`content/02-css/06-text.mdx`), [Layout kedysi a dnes](/css/layout/) (`content/02-css/08-layout.mdx`), [Flexbox](/css/flexbox/) (`content/02-css/09-flexbox.mdx`), [Grid a responzivita](/css/grid/) (`content/02-css/10-grid.mdx`)
- **Timeline**: [Layout kedysi a dnes](/css/layout/) (`content/02-css/08-layout.mdx`)
- **Quiz**: [Ako funguje web](/uvod/ako-funguje-web/) (`content/00-uvod/01-ako-funguje-web.mdx`), [Kostra dokumentu a blokové prvky](/html/kostra/) (`content/01-html/01-kostra.mdx`), [Sémantické tagy a stavebnica](/html/semantika/) (`content/01-html/02-semantika.mdx`), [Atlas HTML tagov](/html/atlas-tagov/) (`content/01-html/03-atlas-tagov.mdx`), [Anatómia pravidla, pripojenie CSS a Tailwind](/css/anatomia/) (`content/02-css/01-anatomia.mdx`), [Selektory](/css/selektory/) (`content/02-css/02-selektory.mdx`), [Dedičnosť, hromadná a kontextová deklarácia](/css/dedicnost/) (`content/02-css/03-dedicnost.mdx`), [Špecificita a kaskáda](/css/specificita/) (`content/02-css/04-specificita.mdx`), [Box model](/css/box-model/) (`content/02-css/05-box-model.mdx`), [Text pred CSS a po ňom](/css/text/) (`content/02-css/06-text.mdx`), [Tabuľka krok po kroku](/css/tabulka/) (`content/02-css/07-tabulka.mdx`), [Layout kedysi a dnes](/css/layout/) (`content/02-css/08-layout.mdx`), [Flexbox](/css/flexbox/) (`content/02-css/09-flexbox.mdx`), [Grid a responzivita](/css/grid/) (`content/02-css/10-grid.mdx`), [Od HTML k pixelom](/dom/od-html-k-pixelom/) (`content/03-dom/01-od-html-k-pixelom.mdx`), [Čo je DOM a jeho história](/dom/co-je-dom/) (`content/03-dom/02-co-je-dom.mdx`), [Navigácia v strome: Node vs Element](/dom/navigacia/) (`content/03-dom/03-navigacia.mdx`), [Hierarchia rozhraní](/dom/hierarchia/) (`content/03-dom/04-hierarchia.mdx`), [Hľadanie prvkov](/dom/hladanie/) (`content/03-dom/05-hladanie.mdx`), [Tvorba, vkladanie, odstraňovanie](/dom/tvorba/) (`content/03-dom/06-tvorba.mdx`), [Udalosti](/dom/udalosti/) (`content/03-dom/07-udalosti.mdx`), [Memory leaks](/dom/memory-leaks/) (`content/03-dom/08-memory-leaks.mdx`), [Kópie a referencie](/javascript/kopie/) (`content/04-javascript/01-kopie.mdx`), [Scope a closures](/javascript/scope/) (`content/04-javascript/02-scope.mdx`), [Event loop](/javascript/event-loop/) (`content/04-javascript/03-event-loop.mdx`), [Callback → Promise → async/await](/javascript/promise-async/) (`content/04-javascript/04-promise-async.mdx`), [Fetch, AJAX a Axios](/javascript/fetch/) (`content/04-javascript/05-fetch.mdx`), [Cookies, localStorage, sessionStorage](/javascript/uloziska/) (`content/04-javascript/06-uloziska.mdx`), [SVG vs Canvas](/grafika/svg-vs-canvas/) (`content/05-grafika/01-svg-vs-canvas.mdx`), [Kreslíme na canvas](/grafika/kreslime-na-canvas/) (`content/05-grafika/02-kreslime-na-canvas.mdx`)
- **Cheatsheet**: [Ako funguje web](/uvod/ako-funguje-web/) (`content/00-uvod/01-ako-funguje-web.mdx`), [Kostra dokumentu a blokové prvky](/html/kostra/) (`content/01-html/01-kostra.mdx`), [Sémantické tagy a stavebnica](/html/semantika/) (`content/01-html/02-semantika.mdx`), [Atlas HTML tagov](/html/atlas-tagov/) (`content/01-html/03-atlas-tagov.mdx`), [Anatómia pravidla, pripojenie CSS a Tailwind](/css/anatomia/) (`content/02-css/01-anatomia.mdx`), [Selektory](/css/selektory/) (`content/02-css/02-selektory.mdx`), [Dedičnosť, hromadná a kontextová deklarácia](/css/dedicnost/) (`content/02-css/03-dedicnost.mdx`), [Špecificita a kaskáda](/css/specificita/) (`content/02-css/04-specificita.mdx`), [Box model](/css/box-model/) (`content/02-css/05-box-model.mdx`), [Text pred CSS a po ňom](/css/text/) (`content/02-css/06-text.mdx`), [Tabuľka krok po kroku](/css/tabulka/) (`content/02-css/07-tabulka.mdx`), [Layout kedysi a dnes](/css/layout/) (`content/02-css/08-layout.mdx`), [Flexbox](/css/flexbox/) (`content/02-css/09-flexbox.mdx`), [Grid a responzivita](/css/grid/) (`content/02-css/10-grid.mdx`), [Od HTML k pixelom](/dom/od-html-k-pixelom/) (`content/03-dom/01-od-html-k-pixelom.mdx`), [Čo je DOM a jeho história](/dom/co-je-dom/) (`content/03-dom/02-co-je-dom.mdx`), [Navigácia v strome: Node vs Element](/dom/navigacia/) (`content/03-dom/03-navigacia.mdx`), [Hierarchia rozhraní](/dom/hierarchia/) (`content/03-dom/04-hierarchia.mdx`), [Hľadanie prvkov](/dom/hladanie/) (`content/03-dom/05-hladanie.mdx`), [Tvorba, vkladanie, odstraňovanie](/dom/tvorba/) (`content/03-dom/06-tvorba.mdx`), [Udalosti](/dom/udalosti/) (`content/03-dom/07-udalosti.mdx`), [Memory leaks](/dom/memory-leaks/) (`content/03-dom/08-memory-leaks.mdx`), [Kópie a referencie](/javascript/kopie/) (`content/04-javascript/01-kopie.mdx`), [Scope a closures](/javascript/scope/) (`content/04-javascript/02-scope.mdx`), [Event loop](/javascript/event-loop/) (`content/04-javascript/03-event-loop.mdx`), [Callback → Promise → async/await](/javascript/promise-async/) (`content/04-javascript/04-promise-async.mdx`), [Fetch, AJAX a Axios](/javascript/fetch/) (`content/04-javascript/05-fetch.mdx`), [Cookies, localStorage, sessionStorage](/javascript/uloziska/) (`content/04-javascript/06-uloziska.mdx`), [SVG vs Canvas](/grafika/svg-vs-canvas/) (`content/05-grafika/01-svg-vs-canvas.mdx`), [Kreslíme na canvas](/grafika/kreslime-na-canvas/) (`content/05-grafika/02-kreslime-na-canvas.mdx`)
- **RuleAnatomy**: [Anatómia pravidla, pripojenie CSS a Tailwind](/css/anatomia/) (`content/02-css/01-anatomia.mdx`)
- **FileTabs**: [Anatómia pravidla, pripojenie CSS a Tailwind](/css/anatomia/) (`content/02-css/01-anatomia.mdx`)
- **GeneratedCss**: [Anatómia pravidla, pripojenie CSS a Tailwind](/css/anatomia/) (`content/02-css/01-anatomia.mdx`), [Špecificita a kaskáda](/css/specificita/) (`content/02-css/04-specificita.mdx`)
- **SelectorGolf**: [Selektory](/css/selektory/) (`content/02-css/02-selektory.mdx`)
- **SpecificityCalculator**: [Špecificita a kaskáda](/css/specificita/) (`content/02-css/04-specificita.mdx`)
- **WhichWins**: [Špecificita a kaskáda](/css/specificita/) (`content/02-css/04-specificita.mdx`)
- **LinkStates**: [Text pred CSS a po ňom](/css/text/) (`content/02-css/06-text.mdx`)
- **HtmlScene**: [Sémantické tagy a stavebnica](/html/semantika/) (`content/01-html/02-semantika.mdx`)
- **HtmlBuilder**: [Sémantické tagy a stavebnica](/html/semantika/) (`content/01-html/02-semantika.mdx`)
- **TagAtlas**: [Atlas HTML tagov](/html/atlas-tagov/) (`content/01-html/03-atlas-tagov.mdx`)
- **ElementTree**: [Kostra dokumentu a blokové prvky](/html/kostra/) (`content/01-html/01-kostra.mdx`)
- **PredictCard**: [Atlas HTML tagov](/html/atlas-tagov/) (`content/01-html/03-atlas-tagov.mdx`)
- **NetworkScene**: [Ako funguje web](/uvod/ako-funguje-web/) (`content/00-uvod/01-ako-funguje-web.mdx`)
- **WebLayers**: [Ako funguje web](/uvod/ako-funguje-web/) (`content/00-uvod/01-ako-funguje-web.mdx`)
- **NetworkWire**: [Ako funguje web](/uvod/ako-funguje-web/) (`content/00-uvod/01-ako-funguje-web.mdx`), [Fetch, AJAX a Axios](/javascript/fetch/) (`content/04-javascript/05-fetch.mdx`), [Cookies, localStorage, sessionStorage](/javascript/uloziska/) (`content/04-javascript/06-uloziska.mdx`)
- **WaterfallView**: [Ako funguje web](/uvod/ako-funguje-web/) (`content/00-uvod/01-ako-funguje-web.mdx`), [Fetch, AJAX a Axios](/javascript/fetch/) (`content/04-javascript/05-fetch.mdx`)
- **DomScene**: [Čo je DOM a jeho história](/dom/co-je-dom/) (`content/03-dom/02-co-je-dom.mdx`), [Navigácia v strome: Node vs Element](/dom/navigacia/) (`content/03-dom/03-navigacia.mdx`), [Hierarchia rozhraní](/dom/hierarchia/) (`content/03-dom/04-hierarchia.mdx`), [Hľadanie prvkov](/dom/hladanie/) (`content/03-dom/05-hladanie.mdx`), [Tvorba, vkladanie, odstraňovanie](/dom/tvorba/) (`content/03-dom/06-tvorba.mdx`), [Udalosti](/dom/udalosti/) (`content/03-dom/07-udalosti.mdx`)
- **DomOverview**: [Čo je DOM a jeho história](/dom/co-je-dom/) (`content/03-dom/02-co-je-dom.mdx`)
- **DomTree**: [Čo je DOM a jeho história](/dom/co-je-dom/) (`content/03-dom/02-co-je-dom.mdx`), [Navigácia v strome: Node vs Element](/dom/navigacia/) (`content/03-dom/03-navigacia.mdx`), [Hierarchia rozhraní](/dom/hierarchia/) (`content/03-dom/04-hierarchia.mdx`), [Hľadanie prvkov](/dom/hladanie/) (`content/03-dom/05-hladanie.mdx`), [Tvorba, vkladanie, odstraňovanie](/dom/tvorba/) (`content/03-dom/06-tvorba.mdx`), [Udalosti](/dom/udalosti/) (`content/03-dom/07-udalosti.mdx`)
- **DomResults**: [Čo je DOM a jeho história](/dom/co-je-dom/) (`content/03-dom/02-co-je-dom.mdx`), [Navigácia v strome: Node vs Element](/dom/navigacia/) (`content/03-dom/03-navigacia.mdx`), [Hierarchia rozhraní](/dom/hierarchia/) (`content/03-dom/04-hierarchia.mdx`), [Hľadanie prvkov](/dom/hladanie/) (`content/03-dom/05-hladanie.mdx`), [Tvorba, vkladanie, odstraňovanie](/dom/tvorba/) (`content/03-dom/06-tvorba.mdx`), [Udalosti](/dom/udalosti/) (`content/03-dom/07-udalosti.mdx`)
- **LayerStack**: [Hierarchia rozhraní](/dom/hierarchia/) (`content/03-dom/04-hierarchia.mdx`)
- **EventPath**: [Udalosti](/dom/udalosti/) (`content/03-dom/07-udalosti.mdx`)
- **EventObject**: [Udalosti](/dom/udalosti/) (`content/03-dom/07-udalosti.mdx`)
- **DomConsole**: [Tvorba, vkladanie, odstraňovanie](/dom/tvorba/) (`content/03-dom/06-tvorba.mdx`)
- **OrderQuiz**: [Udalosti](/dom/udalosti/) (`content/03-dom/07-udalosti.mdx`), [Kópie a referencie](/javascript/kopie/) (`content/04-javascript/01-kopie.mdx`), [Event loop](/javascript/event-loop/) (`content/04-javascript/03-event-loop.mdx`)
- **RenderingScene**: [Od HTML k pixelom](/dom/od-html-k-pixelom/) (`content/03-dom/01-od-html-k-pixelom.mdx`)
- **ThreeTreesScene**: [Od HTML k pixelom](/dom/od-html-k-pixelom/) (`content/03-dom/01-od-html-k-pixelom.mdx`)
- **PipelineView**: [Od HTML k pixelom](/dom/od-html-k-pixelom/) (`content/03-dom/01-od-html-k-pixelom.mdx`)
- **ThreeTreesView**: [Od HTML k pixelom](/dom/od-html-k-pixelom/) (`content/03-dom/01-od-html-k-pixelom.mdx`)
- **ReaderPreview**: [Od HTML k pixelom](/dom/od-html-k-pixelom/) (`content/03-dom/01-od-html-k-pixelom.mdx`)
- **TraceScene**: [Memory leaks](/dom/memory-leaks/) (`content/03-dom/08-memory-leaks.mdx`), [Kópie a referencie](/javascript/kopie/) (`content/04-javascript/01-kopie.mdx`), [Scope a closures](/javascript/scope/) (`content/04-javascript/02-scope.mdx`), [Callback → Promise → async/await](/javascript/promise-async/) (`content/04-javascript/04-promise-async.mdx`)
- **TraceSnippets**: [Kópie a referencie](/javascript/kopie/) (`content/04-javascript/01-kopie.mdx`), [Event loop](/javascript/event-loop/) (`content/04-javascript/03-event-loop.mdx`)
- **MemoryDiagram**: [Kópie a referencie](/javascript/kopie/) (`content/04-javascript/01-kopie.mdx`)
- **ScopeDiagram**: [Scope a closures](/javascript/scope/) (`content/04-javascript/02-scope.mdx`)
- **LaneBoard**: [Event loop](/javascript/event-loop/) (`content/04-javascript/03-event-loop.mdx`), [Callback → Promise → async/await](/javascript/promise-async/) (`content/04-javascript/04-promise-async.mdx`)
- **ChainPipeline**: [Callback → Promise → async/await](/javascript/promise-async/) (`content/04-javascript/04-promise-async.mdx`), [Fetch, AJAX a Axios](/javascript/fetch/) (`content/04-javascript/05-fetch.mdx`)
- **PromiseCard**: [Callback → Promise → async/await](/javascript/promise-async/) (`content/04-javascript/04-promise-async.mdx`)
- **PromiseCombinators**: [Callback → Promise → async/await](/javascript/promise-async/) (`content/04-javascript/04-promise-async.mdx`)
- **LinkedCode**: [Callback → Promise → async/await](/javascript/promise-async/) (`content/04-javascript/04-promise-async.mdx`)
- **FpsMeter**: [Event loop](/javascript/event-loop/) (`content/04-javascript/03-event-loop.mdx`), [SVG vs Canvas](/grafika/svg-vs-canvas/) (`content/05-grafika/01-svg-vs-canvas.mdx`)
- **FreezeDemo**: [Event loop](/javascript/event-loop/) (`content/04-javascript/03-event-loop.mdx`)
- **RuntimeMap**: [Event loop](/javascript/event-loop/) (`content/04-javascript/03-event-loop.mdx`)
- **ModelScene**: [Fetch, AJAX a Axios](/javascript/fetch/) (`content/04-javascript/05-fetch.mdx`), [Cookies, localStorage, sessionStorage](/javascript/uloziska/) (`content/04-javascript/06-uloziska.mdx`), [SVG vs Canvas](/grafika/svg-vs-canvas/) (`content/05-grafika/01-svg-vs-canvas.mdx`)
- **ModelSnippets**: [Fetch, AJAX a Axios](/javascript/fetch/) (`content/04-javascript/05-fetch.mdx`)
- **FetchStage**: [Fetch, AJAX a Axios](/javascript/fetch/) (`content/04-javascript/05-fetch.mdx`)
- **FetchTiming**: [Fetch, AJAX a Axios](/javascript/fetch/) (`content/04-javascript/05-fetch.mdx`)
- **BlockingTimelines**: [Fetch, AJAX a Axios](/javascript/fetch/) (`content/04-javascript/05-fetch.mdx`)
- **ServerEcho**: [Cookies, localStorage, sessionStorage](/javascript/uloziska/) (`content/04-javascript/06-uloziska.mdx`)
- **JsonViewer**: [Fetch, AJAX a Axios](/javascript/fetch/) (`content/04-javascript/05-fetch.mdx`)
- **JsonXml**: [Fetch, AJAX a Axios](/javascript/fetch/) (`content/04-javascript/05-fetch.mdx`)
- **JsonParseDemo**: [Fetch, AJAX a Axios](/javascript/fetch/) (`content/04-javascript/05-fetch.mdx`)
- **RealRequest**: [Fetch, AJAX a Axios](/javascript/fetch/) (`content/04-javascript/05-fetch.mdx`)
- **StorageScene**: [Cookies, localStorage, sessionStorage](/javascript/uloziska/) (`content/04-javascript/06-uloziska.mdx`)
- **StorageInspector**: [Cookies, localStorage, sessionStorage](/javascript/uloziska/) (`content/04-javascript/06-uloziska.mdx`)
- **TabsDemo**: [Cookies, localStorage, sessionStorage](/javascript/uloziska/) (`content/04-javascript/06-uloziska.mdx`)
- **ReachDiagram**: [Memory leaks](/dom/memory-leaks/) (`content/03-dom/08-memory-leaks.mdx`)
- **LeakDemo**: [Memory leaks](/dom/memory-leaks/) (`content/03-dom/08-memory-leaks.mdx`)
- **HolderPath**: [Memory leaks](/dom/memory-leaks/) (`content/03-dom/08-memory-leaks.mdx`)
- **RetainedMeter**: [Memory leaks](/dom/memory-leaks/) (`content/03-dom/08-memory-leaks.mdx`)
- **CanvasScene**: [Kreslíme na canvas](/grafika/kreslime-na-canvas/) (`content/05-grafika/02-kreslime-na-canvas.mdx`)
- **CanvasStage**: [Kreslíme na canvas](/grafika/kreslime-na-canvas/) (`content/05-grafika/02-kreslime-na-canvas.mdx`)
- **CanvasPlayground**: [Kreslíme na canvas](/grafika/kreslime-na-canvas/) (`content/05-grafika/02-kreslime-na-canvas.mdx`)
- **SvgCanvasStage**: [SVG vs Canvas](/grafika/svg-vs-canvas/) (`content/05-grafika/01-svg-vs-canvas.mdx`)
- **PointsBenchmark**: [SVG vs Canvas](/grafika/svg-vs-canvas/) (`content/05-grafika/01-svg-vs-canvas.mdx`)
<!-- END:generated-usage -->

## Súvisiace

- [Protokol sandboxu](sandbox-protokol.md)
- [Testovanie](testovanie.md)
- [Dizajn](dizajn.md)
- [Postup pri práci na UI](postup-ui.md)

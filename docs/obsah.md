# Obsah a lekcie

Tu nájdeš, ako napísať novú lekciu v `content/`: pravidlá súborov, frontmatter, zápis CSS scény, MDX komponenty, úplný príklad a podmienky hotovej lekcie.

## Čo tu nájdeš

- [Nová lekcia](#nová-lekcia), [nová kapitola](#nová-kapitola) a [zdroje a autorské práva](#zdroje-a-autorské-práva)
- [Súbory a priečinky](#súbory-a-priečinky)
- [Frontmatter](#frontmatter)
- [CSS scéna v `.steps.ts`](#css-scéna-v-stepsts)
- [Úpravy používateľom a ihrisko](#úpravy-používateľom-a-ihrisko) a [šírka náhľadu](#šírka-náhľadu-a-media)
- [Kroky, ktoré menia HTML](#kroky-ktoré-menia-html) a [stavebnica a atlas](#stavebnica-a-atlas-tagov)
- [DOM scény](#dom-scény)
- [Vykresľovanie a ARIA](#vykresľovanie-a-aria)
- [Ako písať `explain`](#ako-písať-explain)
- [MDX komponenty](#mdx-komponenty)
- [Úplný príklad](#úplný-príklad)
- [Hotová lekcia](#hotová-lekcia)
- [Súvisiace](#súvisiace)

## Nová lekcia

```bash
npm run new -- css 11-animacie "Animácie"
npm run new -- css flex-wrap "Flex wrap"   # číslo sa doplní (najvyššie + 1)
npm run content:check
```

`npm run new` vytvorí v existujúcej kapitole (`css` alebo `02-css`) dvojicu `NN-slug.mdx` a `NN-slug.steps.ts`: funkčnú scénu so štyrmi krokmi, kvíz, zhrnutie a ťahák. Lekcia sa dá hneď zobraziť; miesta označené `TODO` prepíš. Príkaz nič neprepíše: odmietne existujúci súbor a číslo alebo slug, ktoré v kapitole už sú. Novú kapitolu vytvor ručne ako priečinok `NN-slug`. Scéna je buď CSS (`cssScenario`: HTML, ku ktorému kroky pridávajú CSS pravidlá, Tailwind triedy alebo prvky), alebo HTML (`htmlScenario`: kroky menia samotné HTML).

`npm run content:check` skontroluje celý `content/` vrátane konceptov; beží aj v CI. Scenáre kontroluje v súboroch `NN-slug.steps.ts` a `NN-slug.*.steps.ts` vedľa lekcie; ostatné pomocné súbory overí až build pri importe.

Po zmene lekcie spusti `npm run docs`: prepíšu sa aj referencie skillu pre AI asistentov, inak `npm run docs:check` zlyhá. Nový pojem pridaj do `content/_glossary.json` (tvar je v [ai.md](ai.md)); `content:check` overí jeho lekciu a krok.

| Chyba (zastaví CI) | Upozornenie (iba výpis) |
|---|---|
| názov kapitoly alebo lekcie nemá tvar `NN-slug` | scenár nemá žiadne `tw` |
| dve kapitoly alebo lekcie majú rovnaké číslo alebo slug | krok nemá `watch` ani `changes` |
| neplatný frontmatter alebo `_meta.json` | |
| GFM tabuľka v lekcii (použi JSX tabuľku s bunkami `th`) | |
| chybný scenár v `.steps.ts` | |
| krok bez nových Tailwind tried, hoci iné kroky ich majú | |
| otázka kvízu s menej ako 2 možnosťami alebo `answer` mimo rozsahu | |
| odkaz s `{…}` v cieli, import na neexistujúci súbor, opakované `<Scene id>` | |

## Nová kapitola

1. Vytvor priečinok `content/NN-slug/`, kde `NN` je o jedno vyššie ako posledná kapitola. Slug nesmie byť `glosar`, `katalog` ani `pre-ai-asistentov`, lebo to sú iné stránky webu.
2. Pridaj `_meta.json` s poľami `title`, `description` a `icon` ([povolené ikony](#súbory-a-priečinky)).
3. Pridaj prvú lekciu (`npm run new`). Kapitola bez publikovanej lekcie sa na webe zobrazí prázdna.
4. Spusti `npm run docs`: vznikne `skills/webte-tutor/references/<slug>.md`.
5. Ručne doplň miesta, ktoré kapitoly vymenúvajú: zoznam súborov v `skills/webte-tutor/SKILL.md` (stráži ho `npm run test`) a popis v jeho frontmatteri, `eyebrow` a `lead` v `app/page.tsx` a `SUMMARY` v `lib/ai/llms.ts`.

Navigácia, domovská stránka, vyhľadávanie, `llms.txt` a E2E testy novú kapitolu nájdu samy.

## Zdroje a autorské práva

Slajdy z prednášok sú chránené. Text, obrázky, dáta ukážok a kresby z nich neprepisuj ani nepreberaj (sú často prevzaté od tretích strán).

- Tému vysvetli vlastnými slovami a na vlastných ukážkových dátach. Vizualizáciu nakresli sám.
- Do frontmatteru zapíš `lecture` (číslo prednášky) a `slides` (napríklad `"P02 s. 13"`), teda iba odkaz na miesto.
- Tvrdenia o správaní prehliadača over v špecifikácii alebo na MDN a odkaz uveď na konci lekcie.
- Ak číslo prednášky ani slajdu nepoznáš, obe polia vynechaj a povedz to používateľovi. Nevymýšľaj ich.

## Súbory a priečinky

```text
content/
  02-css/                  kapitola: NN-slug
    _meta.json             údaje o kapitole (nepovinné)
    07-tabulka.mdx         lekcia: NN-slug.mdx  ->  /css/tabulka/
    07-tabulka.steps.ts    pomocný súbor lekcie (scéna, kvíz)
```

| Pravidlo | Účinok |
|---|---|
| Názov kapitoly a lekcie je `NN-slug`; slug má iba malé písmená bez diakritiky, číslice a pomlčky | `NN` určuje poradie, slug tvorí adresu. Iný názov sa ticho ignoruje. |
| Lekcia je iba súbor `.mdx` | `.steps.ts` a iné súbory sa v navigácii neobjavia. |
| Predpona `_` pri priečinku alebo súbore | Položka sa ignoruje (rozpracované veci, spoločné súbory). |
| `draft: true` vo frontmatteri | Lekcia je viditeľná iba vo vývoji (`npm run dev`), v builde nie je. |

`_meta.json` kapitoly:

| Pole | Význam |
|---|---|
| `title` | názov kapitoly; bez neho sa odvodí zo slugu |
| `description` | text na stránke kapitoly a na domovskej stránke |
| `icon` | ikona v bočnom paneli: `book-open`, `braces`, `code`, `file-code`, `globe`, `layout`, `palette`, `server`, `shapes`; iná hodnota dá `book-open` |
| `color` | schéma ho prijme, web ho zatiaľ nepoužíva |

### Kresba na karte lekcie

Karta lekcie na domovskej stránke a stránke kapitoly má dekoratívnu čiarovú kresbu. Nová lekcia dostane automaticky ikonu svojej kapitoly (`icon` v `_meta.json`), netreba nič pridať. Vlastnú kresbu zapíš do [components/shell/cards/drawings.ts](../components/shell/cards/drawings.ts) pod kľúčom `kapitola/lekcia` (slugy bez čísel). Kresba je cesta SVG v poli 96 × 56, iba obrys. Čítačky obrazovky ju nevidia, preto v nej nesmie byť informácia, ktorú nehovorí názov alebo popis.

V dev režime sa nový súbor objaví po obnovení stránky. Chybný frontmatter alebo scenár zastaví build s cestou k súboru, resp. s id kroku.

## Frontmatter

Schému definuje [lib/content/schema.ts](../lib/content/schema.ts).

| Pole | Typ | Povinné | Kde sa použije |
|---|---|---|---|
| `title` | text | áno | nadpis, navigácia, vyhľadávanie |
| `description` | text | áno | úvodná veta pod nadpisom („čo lekcia ukazuje“), karta lekcie na domovskej stránke a stránke kapitoly, vyhľadávanie |
| `lecture` | zoznam čísel | nie | „Prednáška N“ v riadku nad nadpisom lekcie |
| `tags` | zoznam textov | nie | vyhľadávanie |
| `draft` | áno/nie | nie | skryje lekciu v builde |
| `slides` | text | nie | odkaz na slajdy; web ho zatiaľ nezobrazuje |
| `minutes` | kladné číslo | nie | „N min“ v riadku pod úvodnou vetou |
| `level` | `zaklad`, `stredne`, `pokrocile` | nie | zatiaľ sa nezobrazuje |
| `icon` | text | nie | zatiaľ sa nezobrazuje |

## CSS scéna v `.steps.ts`

Súbor smie importovať iba `@/lib/scenario/*` a `@/components/mdx/*` (stráži to ESLint). Dlhú lekciu rozdeľ do ďalších súborov a importuj ich z `.mdx`. Súbor so scenármi na kontrolu pomenuj napríklad `NN-slug.doplnky.steps.ts`. Scénu vyrobí `cssScenario`:

```ts
import { cssScenario } from "@/lib/scenario/css"

export const mojaScena = cssScenario({ html, base, watch, steps })
```

Novú CSS ukážku vlož s `columns`: `<Scene id="a" title="…" scenario={mojaScena} columns />`. Vľavo je HTML s CSS (prepínač interné a externé), vpravo HTML s Tailwindom. Podmienky sú v [engine.md](engine.md#dva-stĺpce-kódu).

### Polia scenára

| Pole | Povinné | Význam |
|---|---|---|
| `html` | áno | HTML náhľadu (obsah `<body>`), ukáže sa v záložke HTML |
| `steps` | áno | kroky v poradí |
| `frame` | nie | `{ before, after }`: riadky dokumentu okolo `html`, iba v záložke HTML |
| `base` | nie | východiskové CSS, ktoré sa v kóde neukazuje; píš ho do `@layer base { … }`, aby ho prebili pravidlá krokov aj Tailwind |
| `watch` | nie | predvolené sledovanie pre kroky bez vlastného `watch` |
| `overlay` | nie | `"nth"`, `"box"`, `"selector"`, `"specificity"`, `"flex"` alebo `"grid"`, pozri [Prekrytia](#prekrytia); iná hodnota zastaví build |
| `controls`, `numbers`, `toggles` | nie | čo smie používateľ meniť, pozri [Úpravy](#úpravy-používateľom-a-ihrisko) |
| `switches`, `counters` | nie | prepínače obsahu a počítadlá položiek, pozri [Prepínače a počítadlá](#prepínače-a-počítadlá) |
| `viewport` | pri `@media` a `width` | nastaviteľná šírka náhľadu, pozri [Šírka náhľadu a @media](#šírka-náhľadu-a-media) |
| `container` | nie | selektor kontajnera pre `flex` a `grid`; predvolene `watch.selector` |

### Polia kroku

Krok N zobrazí pravidlá a triedy krokov 1 až N.

| Pole | Povinné | Význam |
|---|---|---|
| `id` | áno | jedinečné v scéne; malé písmená, číslice, pomlčky |
| `title` | áno | krátky názov na časovej osi |
| `explain` | áno | 1–2 vety, pozri [štýl](#ako-písať-explain); povolené je `**tučné**` a `` `kód` `` |
| `css` | áno, ak krok nemá `attrs`, `add` ani `changes` | aspoň jedna deklarácia v plochom pravidle `selektor { … }` |
| `attrs` | nie | atribúty, ktoré krok nastaví prvkom: `{ "h1": { style: "color: green" } }`. Selektor ako v `tw`; `class` a `on…` sú zakázané. V záložke HTML má atribút vlastný riadok. |
| `add` | nie | selektor prvkov, ktoré v kroku pribudnú, pozri [Kroky, ktoré menia HTML](#kroky-ktoré-menia-html) |
| `tw` | nie | Tailwind triedy toho istého kroku: `{ "selektor": "triedy" }` |
| `watch` | nie | `{ selector, props }`: ktorý selektor a ktoré vlastnosti ukáže panel „Čo sa zmenilo“ |
| `target` | nie | selektor, ktorý sa pred zmenou zvýrazní; predvolene selektory z `css` |
| `width` | nie | šírka náhľadu v px v tomto kroku (vyžaduje `viewport` scenára) |
| `inherits` | nie | `{ selector, prop }`: prvky, ktoré v kroku prevzali hodnotu od rodiča; strom ukáže šípky (iba `overlay: "selector"`) |
| `math` | nie | výpočet pod zoznamom zmien, napr. `200 + 20 + 20 = 240` |
| `changes` | nie | ručný zoznam `{ selector, prop, before, after }`, ktorý nahradí zmeny vypočítané v náhľade |
| `focus` | nie | `{ css: [od, do] }` (aj `tailwind`, `html`): riadky finálneho kódu so zvýraznením, číslované od 0 |

### Šírka náhľadu a @media

`viewport` pridá nad náhľad posuvník „Šírka náhľadu“ s aktuálnou hodnotou. Mení skutočný viewport iframe, takže `@media` naň reaguje a merania ostávajú v skutočných px; náhľad širší než panel sa zmenší. Pod posuvníkom je pri každej podmienke `@media` z CSS „platí“ alebo „neplatí“ (pozná `min-width`, `max-width`, `width <` a `width >=` v px).

| Pole `viewport` | Význam |
|---|---|
| `width` | predvolená šírka; bez nej šírka panela |
| `min`, `max` | rozsah posuvníka, predvolene 280 a 1200 px |
| `height` | výška náhľadu, predvolene 240 px |
| `presets` | tlačidlá `{ label, width, screen? }`; `screen` zmenší náhľad na danú šírku (simulácia telefónu bez `meta viewport`) |

Krok má vlastnú `width`, aby bol výsledok rovnaký na každom displeji. Voľba používateľa má prednosť a ostáva aj v ďalších krokoch, kým ju nezruší tlačidlom „Obnoviť šírku“; panel zmien sa prepočíta pre zvolenú šírku a `math` sa skryje. V `css` smie byť jedna úroveň `@media (…) { … }`:

```ts
cssScenario({
  html, viewport: { width: 700 },
  steps: [
    { id: "mobil", title: "max-width", explain: "…", width: 400,
      css: `@media (max-width: 599px) { .stranka { grid-template-columns: 1fr; } }`,
      tw: { ".stranka": "max-[600px]:grid-cols-[1fr]" } },
  ],
})
```

`max-[600px]:` znamená `width < 600px`, pri celých pixeloch to isté ako `max-width: 599px`; `min-[900px]:` zodpovedá `min-width: 900px`. Bloky s rovnakou podmienkou sa zlúčia do jedného. Políčka (`toggles`) fungujú aj v `@media`, `numbers` a `controls` menia iba pravidlá mimo neho. `overlay: "specificity"` s `@media` sa nedá použiť.

### `watch` a panel zmien

Bez `watch` (v kroku ani v scenári) panel ukáže „Bez viditeľnej zmeny“. Vlastnosti v `props` sú názvy CSS (`padding`, `border-width`, `background-color`). `padding` zachytí aj strany `padding-left` a podobne. `width` a `height` sledujú aj skutočný rozmer boxu. Sleduje sa iba jeden selektor na krok. Panel zobrazí najviac 5 riadkov, pravidlá sú v [engine.md](engine.md#changelog).

### Prekrytia

| `overlay` | Čo ukáže | Ktoré prvky | Poznámka pre autora |
|---|---|---|---|
| `nth` | poradie súrodencov | cieľ kroku s `nth-*`, `first-child`, `last-child` | |
| `box` | vrstvy box modelu s číslami, výpočet, `box-sizing`, medzery medzi prvkami | `watch.selector`, inak cieľ kroku (najviac 6 zhôd) | kolaps marginov sa ukáže, keď selektor vyberie dva prvky pod sebou |
| `selector` | zhody selektora, strom prvkov, ktorá časť vybrala čo | `target` kroku, inak selektory z `css` | `html` musí byť zapísané ako v prehliadači (s `<tbody>`, bez neuzavretých značiek) |
| `specificity` | súboj deklarácií sledovaných vlastností | prvý prvok `watch.selector`, vlastnosti `watch.props` | každý krok potrebuje `watch` (kontroluje `content:check`); iba záložka CSS |
| `flex` | hlavná a priečna os, poradie, voľné miesto, `flex-grow`, `flex-shrink`, `flex-basis`, `order` | `container`, inak `watch.selector` a jeho priame deti | kým prvok nie je flex, panel to napíše |
| `grid` | čiary s číslami, pomenované oblasti a rozmer každej položky v px | rovnako | pri `justify-content` typu `space-*` čiary nesedia presne |

```ts
// box: dve karty pod sebou
cssScenario({ overlay: "box", html: `<div class="karta">1</div><div class="karta">2</div>`,
  watch: { selector: ".karta", props: ["width", "padding", "margin"] }, steps })

// selector: čo sa vyberie, určuje css kroku alebo `target`
cssScenario({ overlay: "selector", html, steps: [
  { id: "dieta", title: "Dieťa", explain: "…", css: "ul > li { color: red; }" },
] })

// specificity: prvok a vlastnosť z `watch`
cssScenario({ overlay: "specificity", html: `<h1 id="header" class="title">Nadpis</h1>`,
  watch: { selector: "h1", props: ["color"] }, steps })
```

Tabuľa špecificity porovnáva celé názvy vlastností: `background` a `background-color` sú pre ňu rôzne. Inline štýl číta z atribútu `style` v `html` alebo z `attrs` kroku:

```ts
{ id: "inline", title: "Inline štýl", explain: "…",
  attrs: { h1: { style: "color: green" } } }
```

## Úpravy používateľom a ihrisko

Používateľ môže nad stavom kroku meniť hodnoty. Stav kroku sa tým nemení: **úpravy platia pre jeden krok a jednu záložku, po zmene kroku alebo záložky sa zahodia**. Kým sú úpravy, panel má nadpis „Čo zmenili tvoje úpravy“, ukazuje rozdiel oproti stavu kroku, `math` je skryté a tlačidlo „Obnoviť krok“ ich zruší.

| Pole | Čo zapne | Záložka |
|---|---|---|
| `toggles: true` | políčko pri každom pravidle a deklarácii (ako v DevTools) | CSS |
| `numbers: [{ selector, prop, min, max, step? }]` | číslo v kóde sa dá ťahať vodorovne a meniť šípkami (`Shift` po 10, `Home`, `End`, `Escape`) | CSS |
| `controls: [...]` | posuvníky, prepínače a zoznamy pod náhľadom | CSS; Tailwind iba s `tw` |

`numbers` musí ukazovať na deklaráciu, ktorú niektorý krok má (inak build zlyhá). Ovládač smie nastaviť aj vlastnosť, ktorú krok nemá; riadok sa v kóde pridá.

```ts
controls: [
  { type: "slider", selector: ".karta", prop: "margin", min: 0, max: 40,
    tw: "m-[{value}]", label: "margin" },
  { type: "toggle", selector: ".karta", prop: "box-sizing", options: [
    { value: "content-box", tw: "box-content" },
    { value: "border-box", tw: "box-border" },
  ] },
  { type: "select", selector: ".nav", prop: "justify-content",
    options: ["flex-start", "center", "space-between"] },
]
```

| Pole ovládača | Význam |
|---|---|
| `selector`, `prop` | pravidlo a vlastnosť |
| `label` | popis; predvolene `selector prop` |
| `min`, `max`, `step`, `unit`, `initial` | posuvník; `unit` je predvolene `px`, pre číslo bez jednotky `""` |
| `options` | prepínač a zoznam: reťazce alebo `{ value, label?, tw? }`, aspoň 2 |
| `tw` | Tailwind trieda; pri posuvníku so zástupkou `{value}`. Nahradí triedu kroku rovnakej skupiny. |

Ihrisko pre časti „Vyskúšaj“ je scéna bez krokov:

```ts
import { cssPlayground } from "@/lib/scenario/playground"

export const flexIhrisko = cssPlayground({
  html: `<ul class="rad"><li>Jedna</li><li>Dva</li></ul>`,
  css: `.rad { display: flex; gap: 8px; }`,
  overlay: "flex",
  container: ".rad",
  toggles: true,
  numbers: [{ selector: ".rad", prop: "gap", min: 0, max: 40 }],
  controls: [{ type: "toggle", selector: ".rad", prop: "flex-direction",
    options: ["row", "column"] }],
})
```

```mdx
<Playground title="Vyskúšaj flexbox" scenario={flexIhrisko} />
```

`cssPlayground` berie `html`, `css` a nepovinné `base`, `tw`, `controls`, `numbers`, `toggles`, `switches`, `counters`, `viewport`, `overlay`, `container`, `watch`, `explain`.

### Prepínače a počítadlá

```ts
switches: [
  { label: "Dlhý text v paneli", attrs: { ".dlhy": { hidden: null } } },
  { label: "Panel vľavo", css: `.panel { order: -1; }`, tw: { ".panel": "order-[-1]" } },
],
counters: [{ label: "Položky", selector: ".polozka", initial: 4 }],
```

- `switches`: zaškrtávacie políčko. `attrs` nastaví atribúty (`null` atribút odstráni), `css` pridá pravidlá na koniec, `tw` triedy. Prepínač s `css` bez `tw` je v záložke Tailwind neaktívny.
- `counters`: tlačidlá − a +. Zobrazených ostane prvých N prvkov `selector`, ostatné dostanú `hidden`. `min` je predvolene 1, `initial` všetky; všetky položky musia byť v `html`.
- Kód v záložkách sa prepínačmi nemení (okrem tried `tw`); čo sa zmenilo, ukáže panel podľa `watch`.

### Obmedzenia CSS

- Pravidlá `selektor { vlastnosť: hodnota; }`, prípadne v jednej úrovni `@media (…) { … }`. Ostatné at-pravidlá (`@keyframes`) a vnorenie scenár odmietne. Komentáre sa zahodia.
- Rovnaký selektor vo viacerých krokoch sa v kóde zlúči do jedného bloku. Rovnaká vlastnosť sa prepíše na pôvodnom riadku: do kroku prepisu panel ukazuje starú hodnotu, od neho novú a riadok je označený ako zmenený.
- Hodnota CSS môže byť na viacerých riadkoch, napríklad `grid-template-areas` s jedným reťazcom na riadok. V ďalších krokoch sa už nesmie meniť, build by zlyhal.
- V `base` at-pravidlá povolené sú, lebo sa neparsuje.

### Obmedzenia `tw`

- Selektor v `tw` smie byť značka, `.trieda`, `#id`, ich spojenie (`li.aktivna`) a kombinátory medzera a `>`. Pseudotriedy ani atribúty nie; stav zapíš variantom (`even:…`, `last:…`, `[&_td:nth-child(n+2)]:…` na rodičovi).
- Selektor musí v `html` nájsť aspoň jeden prvok, inak build zlyhá.
- `html` píš tak, ako ho vidí prehliadač: v tabuľke uveď `<tbody>` a neuzavreté značky nenechávaj. Triedy sa do náhľadu posielajú podľa polohy prvku v zdrojovom HTML.
- Triedy krokov sa sčítavajú. **Konflikt:** novšia trieda nahradí staršiu, ak pri rovnakom variante nastavuje tú istú skupinu vlastností: `p-5` → `p-8`, `px-4` → `p-2`, `bg-sky-100` → `bg-black`, `text-[24px]` → `text-lg`.
- `grid-area` nahradí na riadku skoršie `grid-column` alebo `grid-row`, v CSS aj v Tailwinde (`[grid-area:…]`).
- Triedy rôznych skupín ostanú vedľa seba: `border-4` a `border-[#ccc]` (šírka a farba), `text-[24px]`, `text-black` a `text-right` (veľkosť, farba, zarovnanie), `flex` a `flex-1`, `even:…` a `odd:…`.
- Skratka po jednotlivej strane ju nahradí (`px-4`, potom `p-2`); jednotlivá strana po skratke ostane spolu s ňou (`p-4 px-2`). Ak novšia trieda nahradí viac starších, zaberie riadok prvej a ostatné riadky ostanú prečiarknuté.
- `border-none` nastaví štýl okraja, nie šírku. Po ňom pridaj k šírke aj štýl (`border-4 border-solid`).
- Skupiny pozná `twMerge` z balíka `cn` ([ADR 0007](rozhodnutia/0007-konflikty-tailwind-tried.md)).

### Zhoda záložiek CSS a Tailwind

V záložke Tailwind sa načíta aj preflight Tailwindu (napr. `box-sizing: border-box`, nulové okraje prvkov). Aby obe záložky vyzerali rovnako, nastav v `base` to, na čom ukážka závisí (`box-sizing`, `margin`, `padding` pre `body`). Po napísaní prejdi všetky kroky v oboch záložkách a porovnaj panel zmien.

## Kroky, ktoré menia HTML

### Pribúdajúce prvky (`add`)

Krok s `add` ukáže prvky, ktoré boli dovtedy v náhľade skryté (`hidden`). V záložke HTML sú ich riadky pred krokom stlmené a v kroku označené ako nové. `frame` doplní okolo `html` riadky celého dokumentu.

```ts
cssScenario({
  frame: { before: "<body>", after: "</body>" },
  html: `  <div id="prvy">Prvý</div>
  <div id="druhy">Druhý</div>`,
  steps: [
    { id: "prvy", title: "Prvý div", add: "#prvy",
      watch: { selector: "#prvy", props: ["display", "box-width"] }, explain: "…" },
    { id: "druhy", title: "Druhý div", add: "#druhy", explain: "…" },
  ],
})
```

Pridávaný prvok píš na vlastné riadky. `add` sa nedá kombinovať s `tw` a `attrs` v tom istom scenári. Scénu s jedinou zmysluplnou záložkou zapíš ako `tabs={["html"]}`.

### Zmena HTML (`htmlScenario`)

Keď kroky menia značky, nie CSS, každý krok dá **celý stav HTML** s rovnakým počtom riadkov. Zmenené riadky kódu, zmenené značky a orientačné body (landmarks) sa vyrátajú z rozdielu susedných stavov. Vpravo je nákres blokov, nie iframe. JavaScript nad skutočným DOM pokrýva `domScenario`.

```ts
import { htmlScenario } from "@/lib/scenario/html"

export const semantika = htmlScenario({
  steps: [
    { id: "div", title: "div", html: `<div id="nav">Odkazy</div>`, explain: "…" },
    { id: "nav", title: "nav", html: `<nav>Odkazy</nav>`, explain: "…",
      math: "Vzhľad: bez zmeny" },
  ],
})
```

```mdx
<HtmlScene id="a" title="Z div na sémantiku" scenario={semantika} />
```

Krok má polia `id`, `title`, `explain`, `html` a voliteľne `math`.

## DOM scény

Prehľad stromu bez krokov robí `domOverview(source)` z `@/lib/scenario/dom-overview`; vkladá sa cez `<DomOverview data={prehlad} />`. Pravidlá zdroja sú v [vizualizery.md](vizualizery.md#domoverview), príklad v [lekcii Čo je DOM](../content/03-dom/02-co-je-dom.steps.ts).

`domScenario` použiješ pre skutočný JavaScript v izolovanom náhľade. `html` je zdroj celého dokumentu alebo jeho obsahu. Pre bežnú ukážku uveď `<!doctype html>`. Voliteľné `css` nastaví štýly bez vloženia uzla do DOM.

```ts
import { domScenario } from "@/lib/scenario/dom"

export const scena = domScenario({
  html: '<!doctype html><p id="text">Obsah</p>',
  steps: [
    { id: "vytvor", title: "Vytvor prvok", explain: "Čiara čaká mimo dokumentu.",
      code: 'const ciara = document.createElement("hr");',
      bindings: ["ciara"], focus: "ciara" },
    { id: "pripoj", title: "Pripoj prvok", explain: "Čiara pribudne pod odsek.",
      code: "document.body.append(ciara);", focus: "ciara" },
  ],
})
```

Krok pridá jeden kompletný blok `code`. V kroku N sa vykonajú bloky 1 až N v spoločnom rozsahu. `bindings` sleduje pomenované premenné od ich zavedenia po koniec scény. `inspect` je mapa `{ popis: "výraz" }` pre čítania v aktuálnom kroku. Výraz zapisuj bez vedľajších účinkov, pretože po mutácii sa číta znova. `focus` ukazuje na meno z `bindings` alebo `inspect`. Výnimka v ukážke sa vypíše spolu s konzolou. `npm run content:check` overí syntax kumulatívnych blokov bez vykonania zdroja.

`formatted` pridá prepínač alternatívneho HTML. `navigation: { goal: "Druhý odsek" }` pridá ovládanie natívnej navigácie s cieľovým textom. `keep: "#zoznam"` zachová deti, ktoré používateľ pridal na začiatok alebo na koniec tohto prvku, aj po prechode na iný krok. Vracajú sa z HTML bez vlastných poslucháčov, preto na nich klik obslúž na rodičovi. Zmeny prvkov z HTML alebo z kódu kroku sa nedržia; vysvetlenie kroku potom nesmie uvádzať ich presný počet. Scénu vlož cez `<DomScene id="a" title="Tvorba prvku" scenario={scena} />`.

`domParserScenario({ prefix, steps })` spracuje postupne pridávané úseky `html`. Voliteľný `prefix` typicky obsahuje doctype a nový riadok. `stack` uvádza otvorené prvky tesne pred koncom vstupu, `implied` je zoznam selektorov uzlov doplnených parserom a `target` označuje výsledok v kroku. Voliteľné `tokens` rozdelia jeden úsek na menšie hranice, pričom spojením musia dať presné `html` kroku. Žiadna lekcia ho teraz nepoužíva, [ukážka parsera](../tests/fixtures/scenarios/parser.ts) je v katalógu.

V kroku použi `result: ["názov čítania"]`, keď do hlavného panelu patria konkrétne výsledky z `inspect` alebo `bindings`. `result: []` ponechá zmeny stromu, atribútov a textu. Doplňujúce čítania ostávajú pod vysvetlením.

Panel a tlačidlo „Kopírovať“ používajú iba `code`. Do `after` zapíš skryté meranie alebo doplňujúce ovládanie náhľadu. Vykoná sa v tom istom rozsahu po kóde kroku a pred odčítaním `inspect`. `npm run content:check` odmietne názov `domLab` v zobrazenom kóde.

V scéne s `lab: "prototype"` zavolaj `domLab.prototype(uzol, ["click", "disabled"], ["click"])` v `after`. Druhý argument vyberá členy, tretí zvýraznené členy. V `inspect` môžeš čítať `domLab.layers()`. Pri `lab: "events"` runtime automaticky zaznamenáva volania registrovaných poslucháčov vrátane `eventPhase`, `currentTarget` a `composedPath()`. V meraní použi `domLab.event()` a `domLab.listeners(tlacidlo)`. Vpravo je cesta udalosti (`EventPath`). `lab: "event-object"` zaznamenáva to isté, ale namiesto cesty ukáže kartu poslednej udalosti (`EventObject`), hodí sa na jednoduché reakcie na klik a písanie. Náhľad obnoví snímku po kliknutí alebo zmene ovládacieho prvku. Udalosť `submit` v náhľade nenastane, lebo iframe nemá `allow-forms`.

`lab: "markup"` dovoľuje použiť `execution` ako vykonateľnú náhradu `code`, napríklad pri inertnej analýze vstupu. Rozdiel vysvetli v texte lekcie. `lab: "console"` pridá mini konzolu s pevnou sadou príkazov. Žiadna lekcia ich teraz nepoužíva, [scéna s konzolou](../tests/fixtures/visualizers/dom.ts) a [spracovanie vstupu](../tests/fixtures/scenarios/inertny-vstup.ts) sú v katalógu. Rozhodnutia: [izolácia](rozhodnutia/0012-obmedzena-dom-konzola.md), [vyradenie z lekcie](rozhodnutia/0050-vyradenie-innerhtml.md).

## Vykresľovanie a ARIA

Lekcia [Od HTML k pixelom](../content/03-dom/01-od-html-k-pixelom.mdx) používa `renderingScenario({ mode, steps })` v režime `pipeline`. Režim `aria` (odhad textu čítačky) už žiadna lekcia nemá, drží ho test s [vlastným tlačidlom](../tests/fixtures/scenarios/aria-tlacidlo.ts). Každý krok má `id`, `title`, `explain`, `files: { html, css?, js? }` a `focus` (číslované riadky od nuly). Zdroj v kóde aj pri kopírovaní obsahuje HTML spolu so štýlom a skriptom. Validácia pri `content:check` overuje poradie, cieľ merania, rozsah riadkov, predpovede a syntax skriptu.

Režim `pipeline` ukazuje päť pohľadov na rovnaký dokument. Režim `aria` ukazuje kroky od klikateľného `div` po natívny `button`. Skrývanie prvku ukazuje karta `<HideCard />`, jej texty a kód sú v `lib/css/hide-ways.ts`.

## Sieťová scéna a Tri vrstvy

`networkScenario({ url, exchanges, steps })` zostaví statickú simuláciu HTTP. Každá výmena má `id`, `request`, čas odoslania `start`, čakanie `wait` a odpoveď s dĺžkou sťahovania `download`. Chybu spojenia zapíš ako `failure` bez HTTP odpovede. Závislosť `{ from, at, reason }` uvádza id zdrojovej požiadavky, čas objavenia a jeho dôvod. Časy sú v ms od začiatku ukážky.

```ts
// Krok z tests/fixtures/scenarios/cesta-stranky.ts
{
  id: "get", title: "Požiadavka GET", at: 10,
  packets: [{ exchange: "html", part: "request" }],
  changes: [{ label: "Požiadavky", before: "0", after: "1 · čaká" }],
  explain: "Prvý riadok uvádza metódu, cestu a verziu HTTP.",
}
```

`<NetworkScene id="a" title="Cesta stránky" scenario={cesta} page={stranka} />` zobrazí správy a zvýrazní ich riadky. Voliteľné `focus` určí konkrétne riadky kódu. `view: "waterfall"` pridá časovú os a `view: "page"` aj náhľad. Builder pri importe overí časovanie, závislosti, kroky, predpovede a odkazy na správy, takže chyby zachytí aj `content:check`.

`<WebLayers files={stranka} />` prijíma `{ html, css, js, document?, watch }`. `html` je obsah tela pre iframe. Voliteľný `document` je celý súbor do záložky kódu. `watch: { trigger: "#pridat", items: "#ulohy > li" }` určí tlačidlo a prvky, ktorých počet sa po kliknutí zmeria. `js` je zdrojový kód z repozitára. Prepnutie vrstvy obnoví náhľad.

## Trace scény

Lekcie JavaScriptu používajú `traceScenario`. Kód je skutočný program, ktorý sa dá skopírovať a spustiť. Riadky drž do 45 znakov a krokov maj 4 až 9.

```ts
import { traceScenario } from "@/lib/scenario/trace"
import { memoryView, ref, verifyMemory } from "@/lib/scenario/trace-memory"

export const scena = traceScenario({
  view: memoryView,
  verify: verifyMemory,
  code: `const a = { x: 1 };
const b = a;
b.x = 2;
console.log(a.x);`,
  steps: [
    {
      id: "objekt",
      title: "Objekt",
      lines: [1],
      state: { vars: { a: ref(1) }, objects: { 1: { x: 1 } } },
      explain: "`a` drží odkaz na nový objekt.",
    },
    {
      id: "vypis",
      title: "Zmena a výpis",
      lines: [2, 3, 4],
      state: { vars: { a: ref(1), b: ref(1) }, objects: { 1: { x: 2 } } },
      log: [{ line: 4, text: "2" }],
      explain: "Obe premenné vedú na jeden objekt.",
    },
  ],
})
```

- `lines` sú čísla riadkov od 1; `state` je úplný stav po kroku; `log` sú iba nové výpisy.
- Riadky panelu zmien sa vypočítajú z dvoch stavov. `note` pridá autorský riadok pred ne, napríklad keď sa stav nemení.
- Scope scény používajú `scopeView` z `@/lib/scenario/trace-scope` a `verifyConsole` z `@/lib/scenario/trace-verify`.
- Event loop: `lanesView`, `laneState` a `verifyLanes` z `@/lib/scenario/trace-lanes`. Každá karta má stále `id`; callback má aj `line`, riadok volania `setTimeout`, `then` alebo `queueMicrotask`, ktoré ho naplánovalo. Na jednom riadku naplánuj najviac jeden callback. `then` volaj iba na už splnenom Promise, inak `verifyLanes` nesedí. Funkciu, ktorú pozastavil `await`, uveď v `paused`; v pruhoch vtedy nie je.
- Vnorené callbacky: `callbacksView` z `@/lib/scenario/trace-callbacks`. Hodnoty parametrov porovnáva s behom `tests/async-lessons.test.ts`.
- Reťaz: `chainView` z `@/lib/scenario/trace-chain`. `verifyChain` porovná hodnoty článkov s `line`.
- Porovnanie dvoch zápisov: `linkedCode` z `@/lib/scenario/linked-code` a `<LinkedCode data={…} />`. `content:check` oba zápisy spustí a porovná výpisy.
- `<FreezeDemo />`, `<RuntimeMap />`, `<PromiseCard />`, `<PromiseCombinators />` sú bez props; ich zdroje sú v `lib/async/`.
- Riadky kódu v lekciách o asynchrónnosti drž do 40 znakov.
- V MDX: `<TraceScene id="a" title="…" scenario={scena} />` alebo `<TraceSnippets id="a" title="…" snippets={zalozky} />`, kde `zalozky` je exportované pole `{ id, label, scenario }`. Atribúty `scenario` a `snippets` musia byť meno importu z `.steps.ts`, lebo z nich vzniká aj mapa krokov pre skill.
- Čo sa overuje, je v [testovanie.md](testovanie.md#trace-scenáre-a-verify).

## Stavebnica a atlas tagov

| Komponent | Props | Význam |
|---|---|---|
| `<HtmlBuilder>` | `challenge` (nepovinné, HTML cieľa) | stavebnica s kontrolou pravidiel; výzva porovná stromy značiek |
| `<TagAtlas>` | `tags`, `obsolete` | karty tagov s filtrom a detailom |
| `<ElementTree>` | `html`, `label` | strom prvkov z HTML textu |
| `<PredictCard>` | `predict` (`{ question, options, answer }`) | predpoveď mimo scény |

Značky ponúkané stavebnicou sú v `lib/html/builder.ts`, pravidlá vnárania a poradia v `lib/html/rules.ts`. Atlas má dáta v `NN-slug.tags.ts`; nový tag je jeden objekt:

```ts
import { tagAtlas } from "@/lib/scenario/tags"

export const tagy = tagAtlas([
  { name: "p", group: "Text", display: "block", categories: ["flow"],
    purpose: "Odsek textu.", demo: `<p>Text</p>` },
])
```

`tagAtlas` zastaví build pri duplicitnej značke a pri ukážke, ktorá prvok neobsahuje. Prvok, ktorý sa nezobrazuje, má namiesto `demo` pole `code`. Keď je v ukážke viac než samotný prvok, `mark` je selektor časti, ktorá sa zvýrazní. `display` je predvolená hodnota v prehliadači; E2E ju porovná s Chromiom pre karty s ukážkou. Prázdne prvky (nepárové) pozná `lib/scenario/tags.ts`.

## Modelové scény a scény úložiska

Modelová scéna (`modelScenario`) sa používa, keď kód nemožno overiť vo `vm`. Každý krok má `id`, `title`, `explain`, `lines` (od 1), `state` (celý stav po kroku), `rows` (riadky panelu) a voliteľne `log`. Zoznam v `rows` píše autor: uvádzaj iba to, čo sa v kroku zmenilo.

Scéna úložiska (`storageScenario`) má v kroku `code` namiesto `lines`; kroky spolu tvoria jeden program, ktorý sa naozaj vykoná.

```ts
import { storageScenario } from "@/lib/scenario/storage"

export const uloziska = storageScenario({
  area: "local",
  paths: ["/"],
  steps: [
    { id: "zapis", title: "setItem", explain: "Zápis uloží dvojicu reťazcov.",
      code: `localStorage.setItem("webte-demo:tema", "tmava");` },
  ],
})
```

- Každý kľúč a cookie začína `webte-demo:`, inak ho model neukáže a pred krokom sa nezmaže.
- `area` je úložisko scény (`local`, `session`, `cookies`), `paths` cesty, z ktorých sa mažú cookies.
- Krok smie mať najviac jeden `console.log`; z neho sa určí číslo riadku v konzole. Riadky panelu zmien vznikajú samy.
- Viac scén v záložkách: `<StorageSnippets id="a" title="…" snippets={zalozky} />`.
- Adresy v spúšťanom kóde skladaj cez `apiUrl` a `siteRoot` (`lib/scenario/api-files.ts`), aby fungovali s `basePath`.
- Riadky kódu drž do 40 znakov.

## Canvas scény

`canvasScenario` je pre kreslenie cez 2D kontext. Píše sa jeden skutočný program (riadky do 36 znakov), ktorý plátno získa cez `document.querySelector("canvas")`, a kroky so zoznamom riadkov (od 1, v rastúcom poradí). Riadky panelu zmien sa vypočítajú, nepíšu sa.

```ts
import { canvasScenario } from "@/lib/scenario/canvas"

export const scena = canvasScenario({
  code: `const ctx =
  document.querySelector("canvas")
    .getContext("2d");
ctx.fillRect({{x}}, 20, 80, 40);`,
  params: { x: { type: "number", label: "x", value: 20, min: 0, max: 220 } },
  steps: [
    { id: "kontext", title: "getContext", lines: [1, 2, 3], explain: "…" },
    { id: "obdlznik", title: "fillRect", lines: [4], explain: "…" },
  ],
})
```

- `size` je predvolene 300 × 200.
- `params`: zástupka `{{meno}}` v kóde. `number` má `min`, `max` a posuvník, `choice` zoznam `options` a tlačidlá.
- `handles`: úchyty na plátne `{ group, label, mark, x, y }`, kde `x` a `y` sú mená číselných parametrov.
- Podporované: `beginPath`, `moveTo`, `lineTo`, `arc`, `closePath`, `stroke`, `fill`, `fillRect`, `clearRect`, `fillText`, oba gradienty, `addColorStop`, `translate`, `rotate`, `scale`, `save`, `restore` a vlastnosti `fillStyle`, `strokeStyle`, `lineWidth`, `font`, `textAlign`, `textBaseline`.
- V MDX: `<CanvasScene id="a" title="…" scenario={scena} />` alebo `<CanvasPlayground title="…" scenario={ihrisko} />`.

`compareScenario({ svg, canvas, steps })` z `@/lib/scenario/compare` porovnáva `<svg>` a `<canvas>` s kódmi vedľa seba. Strana je HTML: značka, prázdny riadok a `<script>`. Krok má `svg` a `canvas` (riadky v jednotlivých kódoch), `rows`, `explain` s časťami `svg`, `canvas`, `why`, `use` a `state` (`x`, `circles`, `zoom`), ktorý `content:check` overí spustením kódu. Vkladá sa cez `<ModelScene>`.

## Ako písať `explain`

- Vecne: príčina → efekt. Ktorý zápis čo zmenil na stránke.
- 1–2 vety, jedna zmena na krok. Výnimkou je `compareScenario`, kde má 1–2 vety každá zo štyroch častí.
- Bez príbehov, postáv, metafor a výziev typu „pozrime sa“.
- Názvy vlastností a hodnôt ako `` `kód` ``.

Dobre: „`padding` odsadí text o 20 px od každej strany. Pri `border-box` ostáva box široký 240 px.“

Zle: „Text sa konečne môže nadýchnuť.“

## MDX komponenty

Tieto komponenty sú v každej lekcii bez importu (zoznam je v `components/mdx/index.ts`). Ktorý na čo použiť a v ktorej lekcii je vzor, hovorí [katalóg komponentov](../skills/webte-author/references/komponenty.md). Nadpisy, odseky, zoznamy, `code` a odkazy majú štýl automaticky.

| Komponent | Props |
|---|---|
| `<Scene>` | `id` (povinné, jedinečné na stránke, tvorí adresu `#krok-<id>-<n>`), `title` (povinné), `scenario` (povinné), `tabs` (nepovinné, napr. `["css", "html"]`; predvolene `css`, `tailwind` ak má scenár `tw`, a `html`) |
| `<RenderingScene>` | `id`, `title`, `scenario` z `renderingScenario` |
| `<HideCard />` | žiadne |
| `<DomWalk />` | žiadne |
| `<DomScene>` | `id`, `title`, `scenario` z `domScenario` alebo `domParserScenario` |
| `<DomOverview>` | `data` z `domOverview(source)` |
| `<ModelScene>`, `<ModelSnippets>` | `id`, `title`, `scenario` alebo `snippets` z `modelScenario` |
| `<StorageScene>`, `<StorageSnippets>` | `id`, `title`, `scenario` alebo `snippets` zo `storageScenario` |
| `<TabsDemo />` | `path` (nepovinné) |
| `<LeakDemo />` | bez props |
| `<CanvasScene>` | `id`, `title`, `scenario` z `canvasScenario` |
| `<CanvasPlayground>` | `title`, `scenario` s jedným krokom |
| `<PointsBenchmark />` | bez props |
| `<RealRequest>` | `api` (`fetch` alebo `xhr`) |
| `<JsonXml>` | `json`, `xml` |
| `<JsonParseDemo />` | žiadne |
| `<OrderQuiz>` | Vlastnosti otázky z `orderQuestion({ items, answer, explain })`, zápis `<OrderQuiz {...otazka} />`; voliteľne `title`. `items` obsahujú dvojice `{ id, label }`, `answer` je správne poradie identifikátorov. |
| `<Quiz>` | `id` (povinné), `questions` (`{ question, options, answer, explain? }[]`), `title` (predvolene „Over sa“). Má ho mať každá lekcia, ale web ho nevykreslí, rovnako ako `<OrderQuiz>` a `<PredictCard>` ([ADR 0051](rozhodnutia/0051-kvizy-sa-nezobrazuju.md)). Na kvíz v texte lekcie neodkazuj. |
| `<Term>` | pojem z `content/_glossary.json` s definíciou po kliknutí: `<Term>prototyp</Term>` alebo `<Term term="kaskáda">kaskádou</Term>`. Používaj iba tam, kde lekcia prvýkrát použije pojem z inej kapitoly; nie v nadpisoch, odkazoch a v `## Zhrnutie`. Neznámy pojem zastaví build. |
| `<Cheatsheet>` | `children` (text s kódom), `lang` (`css`, `html`, `javascript`, `json`, `http`; predvolene `css`), `title` (predvolene „Ťahák“) |
| `<Playground>` | `title` (povinné), `scenario` (z `cssPlayground`), `tabs`, `stacked` (CSS a pod ním HTML namiesto záložiek), `columns` (dva stĺpce ako v `Scene`; každá hodnota ovládača potrebuje `tw`) |
| `<Timeline>` | `label`, `items` (`{ id, year, label, note, scenario }[]`): záložky s rokmi, každá s hodnotením a ihriskom |
| `<HtmlScene>` | `id`, `title`, `scenario` z `htmlScenario` |
| `<NetworkScene>`, `<WebLayers>` | pozri [Sieťová scéna a Tri vrstvy](#sieťová-scéna-a-tri-vrstvy) |
| `<TraceScene>`, `<TraceSnippets>`, `<LinkedCode>`, `<FreezeDemo />`, `<RuntimeMap />`, `<PromiseCard />`, `<PromiseCombinators />` | pozri [Trace scény](#trace-scény) |
| `<NthPlayground />` | žiadne |
| `<RuleAnatomy>` | `selector`, `declarations` (`{ prop, value }[]`) |
| `<FileTabs>` | `label`, `tabs` (`{ id, label, note, files }[]`) |
| `<GeneratedCss>` | `html` s Tailwind triedami, `notes` (`{ selector, text }[]`: zvýraznené pravidlá s komentárom) |
| `<SelectorGolf>` | `html`, `challenges` (`{ task, solution }[]`) |
| `<SpecificityCalculator />` | žiadne |
| `<WhichWins>` | `rounds` (`{ a, b }[]`: selektory, A je v kóde pred B) |
| `<LinkStates />` | žiadne |
| `<LinkStatesTable />` | žiadne |
| `<FontUnits />` | žiadne |
| `<PositionCards />` | žiadne |
| `<FloatCard />` | žiadne |
| `<FlexContainer />` | žiadne |
| `<FlexItems />` | žiadne |
| `<AutoFitCard />` | žiadne |
| `<MediaCard />` | žiadne |
| `<SpecificityBoard>` | `property`, `rules` (`{ selector, value, inline? }[]` v poradí kódu, `value` smie končiť `!important`), `element`, `reorderable` (tlačidlá poradia) |

V otázkach, možnostiach a vysvetleniach `Quiz` a `PredictCard` platí `**tučné**` a `` `kód` ``. `Cheatsheet` dostane text cez premennú (`<Cheatsheet>{tahak}</Cheatsheet>`). Výraz v `{}` sa v cieli Markdown odkazu nevyhodnotí, takže `[text]({premenna})` dá nefunkčný odkaz; adresu napíš priamo do zátvorky.

## Čo skryje prepínač „Vysvetlenie“

Čitateľ si v hornej lište môže vysvetlenia vypnúť ([ADR 0029](rozhodnutia/0029-prepinac-vysvetleni.md)). Autor nič neoznačuje, pri builde to urobí `lib/content/mark-explanations.mjs`:

| Časť lekcie | Vypnuté |
|---|---|
| popis sekcie: odseky a zoznamy medzi nadpisom a prvou ukážkou | ostane |
| ostatné odseky a zoznamy, tabuľky, HTML bloky bez komponentu, `<Cheatsheet>` | skryté |
| nadpis, pod ktorým je v jeho sekcii ukážka | ostane |
| nadpis bez ukážky (Zhrnutie) | skrytý |
| vysvetlenie kroku v scéne | skryté |
| „Čo sa zmenilo“, ukážky a všetky ostatné komponenty vrátane `<TagAtlas>` | ostanú |
| `<Quiz>`, `<OrderQuiz>`, `<PredictCard>` | na webe nie sú nikdy, nadpis samy neudržia |

Daj preto každej ukážke nadpis, ktorý hovorí, čo sa v nej mení. Pokyn, čo má čitateľ urobiť alebo sledovať, napíš pred ukážku, nie za ňu.

## Úplný príklad

Príklad je zhodný so súbormi [priklad-karta.steps.ts](../tests/fixtures/docs/priklad-karta.steps.ts) a [priklad-karta.mdx](../tests/fixtures/docs/priklad-karta.mdx); scenár overuje `tests/docs-example.test.ts`. Ulož ich ako `content/02-css/99-priklad.steps.ts` a `content/02-css/99-priklad.mdx`.

`99-priklad.steps.ts`:

```ts
import { cssScenario } from "@/lib/scenario/css"

export const karta = cssScenario({
  html: `<div class="karta">Položka 1</div>`,
  base: `@layer base {
  *, ::before, ::after { box-sizing: border-box; }
  body { margin: 0; padding: 16px; font: 16px/1.5 system-ui, sans-serif; }
}`,
  watch: {
    selector: ".karta",
    props: ["width", "padding", "border-width", "border-radius"],
  },
  steps: [
    {
      id: "sirka",
      title: "Šírka",
      css: `.karta { width: 240px; }`,
      tw: { ".karta": "w-[240px]" },
      explain:
        "`width` nastaví šírku boxu na 240 px, preto už box nevypĺňa celý riadok.",
    },
    {
      id: "padding",
      title: "Padding",
      css: `.karta { padding: 20px; }`,
      tw: { ".karta": "p-5" },
      math: "240 − 2 × 20 = 200 px na text",
      explain:
        "`padding` odsadí text o 20 px od každej strany. Pri `border-box` ostáva box široký 240 px.",
    },
    {
      id: "okraj",
      title: "Okraj",
      css: `.karta { border: 4px solid #71717b; }`,
      tw: { ".karta": "border-4 border-zinc-500" },
      explain:
        "Pri `border-box` sa okraj počíta do `width`. Box ostane 240 px a na text ostane 192 px.",
    },
    {
      id: "zaoblenie",
      title: "Zaoblenie",
      css: `.karta { border-radius: 12px; }`,
      tw: { ".karta": "rounded-xl" },
      explain:
        "`border-radius` zaoblí rohy s polomerom 12 px. Rozmery boxu sa nezmenia.",
    },
  ],
})

export const kviz = [
  {
    question: "Čo sa započíta do width pri box-sizing: border-box?",
    options: ["Iba obsah", "Obsah, padding a okraj", "Aj margin"],
    answer: 1,
    explain: "Margin je mimo boxu, preto sa nezapočíta.",
  },
]

export const tahak = `.karta {
  width: 240px;
  padding: 20px;
  border: 4px solid #71717b;
  border-radius: 12px;
}`
```

`99-priklad.mdx`:

```mdx
---
title: Karta krok za krokom
description: Ako sa mení box pridaním šírky, paddingu, okraja a zaoblenia
lecture: [2]
tags: [css]
---

import { karta, kviz, tahak } from "./99-priklad.steps"

Štyri pravidlá postupne menia jeden `div`.

<Scene id="a" title="Karta krok za krokom" scenario={karta} columns />

## Zhrnutie

- `width` určuje šírku boxu.
- `padding` je medzera medzi obsahom a okrajom.
- Pri `border-box` sa padding aj okraj počítajú do `width`.

<Quiz id="karta" questions={kviz} />

<Cheatsheet>{tahak}</Cheatsheet>
```

## Hotová lekcia

- [ ] Frontmatter prejde schémou a má `lecture` a `slides` (ak téma vychádza z prednášky, pozri [zdroje](#zdroje-a-autorské-práva)).
- [ ] `description` jednou vetou hovorí, čo lekcia ukazuje.
- [ ] Scéna má 3–9 krokov (referenčná lekcia má 11, lebo ukážka má 11 pravidiel). Každý krok mení jednu vec, má `explain` a v paneli „Čo sa zmenilo“ aspoň jeden riadok, ak zmena má byť viditeľná.
- [ ] CSS scéna má `columns`, každý krok má `tw` a CSS aj Tailwind dávajú rovnaký výsledok.
- [ ] Záverečný kvíz s 3–5 otázkami (iba v súbore).
- [ ] Zhrnutie s 3–5 bodmi a ťahák.
- [ ] Pri vypnutom prepínači „Vysvetlenie“ sú ukážky zrozumiteľné z nadpisu a popisu lekcie.
- [ ] Funguje klávesnica (← → medzera R T ?), mobil, tmavý režim a `prefers-reduced-motion`.
- [ ] `npm run content:check`, `npm run lint`, `npm run typecheck`, `npm run test`, `npm run build` a `npm run e2e` prejdú. E2E otestuje novú lekciu sám vrátane axe a chýb v konzole, pozri [testovanie.md](testovanie.md).
- [ ] `npm run docs` (prepíše zoznam použití vo [vizualizery.md](vizualizery.md)).
- [ ] Nový vizualizér má fixture v `/katalog` a záznam vo vizualizery.md.

## Súvisiace

- [Engine: Scene, StepPlayer, CodePanel, ChangeLog](engine.md)
- [Architektúra](architektura.md)
- [Vizualizéry](vizualizery.md)
- [Testovanie](testovanie.md)
- [PLAN.md, §7](../PLAN.md)

import { cssScenario } from "@/lib/scenario/css"
import { cssPlayground } from "@/lib/scenario/playground"

/** Obrysy so štítkami značiek. Štítky sú absolútne, takže rozmery nemenia. */
const base = `@layer base {
  *, ::before, ::after { box-sizing: border-box; }
  body { margin: 0; padding: 12px 0 0; color: #111; font: 16px/24px system-ui, sans-serif; }
  p { margin: 0; }
  div, p, span, li { position: relative; outline: 1px dashed #1d4ed8; outline-offset: -1px; }
  div::after, p::after, span::after, li::after {
    position: absolute; top: 0; right: 0; padding: 0 3px; background: #1d4ed8;
    color: #fff; font: 10px/12px ui-monospace, monospace;
  }
  div::after { content: "div"; }
  p::after { content: "p"; }
  li::after { content: "li"; }
  span::after { content: "span"; top: -10px; }
}`

const hideOutlines = `div, p, span, li { outline: 0; }
div::after, p::after, span::after, li::after { display: none; }`

const outlineSwitch = {
  label: "Skryť obrysy a štítky",
  css: hideOutlines,
}

/** Kostra dokumentu ako text pre strom prvkov. */
export const kostraStrom = `<html><head><meta charset="utf-8"><title></title></head><body></body></html>`

/** Scéna A: prvky postupne pribúdajú do `body`. */
export const prvky = cssScenario({
  base,
  frame: {
    before: `<!DOCTYPE html>
<html lang="sk">
<head>
  <meta charset="utf-8">
  <title>Moja stránka</title>
</head>
<body>`,
    after: `</body>
</html>`,
  },
  html: `  <div id="prvy">Prvý div</div>
  <div id="druhy">Druhý div</div>
  <p>Text pred <span>slovom v span</span> a za ním.</p>`,
  switches: [outlineSwitch],
  steps: [
    {
      id: "kostra",
      title: "Kostra dokumentu",
      focus: { html: [0, 6] },
      target: "body",
      changes: [
        {
          selector: "html",
          prop: "vetvy dokumentu",
          before: "—",
          after: "head, body",
        },
      ],
      explain:
        "`<!DOCTYPE html>` zapne štandardný režim prehliadača. `head` nesie údaje o dokumente, ktoré sa nezobrazujú, a `body` obsah stránky; ten je zatiaľ prázdny.",
    },
    {
      id: "prvy-div",
      title: "Prvý div",
      add: "#prvy",
      watch: { selector: "#prvy", props: ["display", "box-width"] },
      math: "šírka boxu = šírka rodiča body",
      explain:
        "Predvolený štýl prehliadača dáva `div` hodnotu `display: block`. Blokový box zaberie celú šírku rodiča, aj keď je text krátky.",
    },
    {
      id: "druhy-div",
      title: "Druhý div",
      add: "#druhy",
      changes: [
        { selector: "#druhy", prop: "display", before: "—", after: "block" },
        {
          selector: "#druhy",
          prop: "poloha od vrchu stránky",
          before: "—",
          after: "36px",
        },
      ],
      predict: {
        question: "Kde sa zobrazí druhý `div`?",
        options: ["Vedľa prvého, ak sa zmestí", "Pod prvým", "Cez prvý"],
        answer: 1,
      },
      explain:
        "Blokové boxy sa skladajú pod seba. Prvý začína 12 px od vrchu (`padding` tela) a je vysoký 24 px, preto druhý začína na 36 px.",
    },
    {
      id: "span",
      title: "Span v odseku",
      add: "p",
      watch: { selector: "span", props: ["box-width"] },
      explain:
        "`span` má predvolene `display: inline`, preto tečie v riadku textu. Jeho box je široký iba toľko, koľko zaberá text v ňom.",
    },
  ],
})

const zakladB = `<p>Text pred <span class="slovo">dôležité slovo</span> a text za ním.</p>`

/** Scéna B: ten istý `span` s rôznym `display`. */
export const zobrazenie = cssScenario({
  html: zakladB,
  base,
  switches: [
    {
      ...outlineSwitch,
      tw: {
        p: "outline-0 after:hidden",
        span: "outline-0 after:hidden",
      },
    },
  ],
  steps: [
    {
      id: "sirka",
      title: "Šírka na riadkovom prvku",
      css: `.slovo { width: 200px; }`,
      tw: { ".slovo": "w-[200px]" },
      watch: { selector: ".slovo", props: ["box-width"] },
      predict: {
        question: "Aký široký bude `span` po `width: 200px`?",
        options: ["200 px", "Rovnaký ako predtým", "Široký ako celý riadok"],
        answer: 1,
      },
      explain:
        "Na riadkový (`inline`) prvok s textom sa `width` neuplatňuje. Šírku ďalej určuje text v ňom.",
    },
    {
      id: "inline-block",
      title: "inline-block",
      css: `.slovo { display: inline-block; }`,
      tw: { ".slovo": "inline-block" },
      watch: { selector: ".slovo", props: ["display", "box-width"] },
      explain:
        "`inline-block` nechá box v riadku textu, ale správa sa vnútri ako blok. Preto už `width: 200px` platí.",
    },
    {
      id: "block",
      title: "block",
      css: `.slovo { display: block; }`,
      tw: { ".slovo": "block" },
      watch: { selector: ".slovo", props: ["display", "box-width"] },
      explain:
        "`display: block` dá `span` vlastný riadok, takže text za ním sa posunie pod neho. Šírka ostáva 200 px, lebo je zadaná.",
    },
    {
      id: "none",
      title: "none",
      css: `.slovo { display: none; }`,
      tw: { ".slovo": "hidden" },
      watch: { selector: ".slovo", props: ["display", "box-width"] },
      explain:
        "`display: none` nevytvorí žiadny box. Text pred a za sa spojí a čítačka obrazovky obsah neprečíta.",
    },
  ],
})

const volby = [
  { value: "block", tw: "block" },
  { value: "inline", tw: "inline" },
  { value: "inline-block", tw: "inline-block" },
  { value: "none", tw: "hidden" },
]

/** Ihrisko: `display` troch prvkov. */
export const ihrisko = cssPlayground({
  html: `<div class="blok">Obsah div</div>
<p>Text <span class="riadok">obsah span</span> a ďalší text.</p>
<ul>
  <li class="polozka">Prvá položka</li>
  <li class="polozka">Druhá položka</li>
</ul>`,
  base,
  css: `.blok { width: 160px; }
.riadok { width: 160px; }`,
  tw: { ".blok": "w-[160px]", ".riadok": "w-[160px]" },
  watch: { selector: ".riadok", props: ["display", "box-width"] },
  controls: [
    {
      type: "select",
      selector: ".blok",
      prop: "display",
      label: "div: display",
      options: volby,
    },
    {
      type: "select",
      selector: ".riadok",
      prop: "display",
      label: "span: display",
      options: volby,
    },
    {
      type: "select",
      selector: ".polozka",
      prop: "display",
      label: "li: display",
      options: [{ value: "list-item", tw: "list-item" }, ...volby],
    },
  ],
})

export const kviz = [
  {
    question:
      "Ktoré prvky sa predvolene zobrazia na samostatnom riadku (`block` alebo `list-item`)?",
    options: [
      "`p`, `li`, `section`",
      "`a`, `strong`, `span`",
      "`p`, `a`, `strong`",
      "Iba `p`",
    ],
    answer: 0,
    explain:
      "`p` a `section` majú `display: block`, `li` má `list-item`. `a` a `strong` sú `inline`.",
  },
  {
    question: "Čo urobí `span { width: 200px; }` bez ďalších pravidiel?",
    options: [
      "Rozšíri `span` na 200 px",
      "Nezmení šírku, lebo `span` je riadkový prvok",
      "Zalomí riadok",
      "Skryje `span`",
    ],
    answer: 1,
    explain: "`width` sa na riadkový prvok s textom neuplatňuje. Výnimkou sú prvky ako `img` alebo `video`.",
  },
  {
    question: "Ktorá hodnota dovolí nastaviť šírku a nechá prvok v riadku?",
    options: ["`inline`", "`block`", "`inline-block`", "`none`"],
    answer: 2,
  },
  {
    question: "Kam patrí `title` stránky?",
    options: [
      "Do `body`",
      "Do `head`",
      "Pred `<!DOCTYPE html>`",
      "Za `</html>`",
    ],
    answer: 1,
    explain: "`head` obsahuje údaje o dokumente vrátane názvu.",
  },
]

export const tahak = `<!DOCTYPE html>
<html lang="sk">
<head>
  <meta charset="utf-8">
  <title>Názov stránky</title>
</head>
<body>
  <div>blok: vlastný riadok, celá šírka</div>
  <p>text <span>riadkový prvok</span> text</p>
</body>
</html>`

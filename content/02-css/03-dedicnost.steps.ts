import { cssScenario } from "@/lib/scenario/css"
import { cssPlayground } from "@/lib/scenario/playground"

const stromBase = `@layer base {
  *, ::before, ::after { box-sizing: border-box; }
  body { margin: 0; padding: 10px; color: #111; font: 14px/1.4 system-ui, sans-serif; }
  h1 { margin: 0 0 6px; font-size: 20px; font-weight: 700; }
  p { margin: 0 0 6px; }
  ul { margin: 0 0 6px; padding: 0 0 0 20px; list-style-type: disc; }
  strong { font-weight: 700; }
}`

const stromHtml = `<main>
  <h1>Nadpis</h1>
  <p>Odsek s <strong>dôležitým</strong> slovom.</p>
  <ul>
    <li>Prvá položka</li>
    <li>Druhá položka</li>
  </ul>
  <aside>
    <p>Poznámka na okraj.</p>
  </aside>
</main>`

/** Scéna A: ktoré hodnoty sa šíria z rodiča na potomkov. */
export const sirenie = cssScenario({
  html: stromHtml,
  base: stromBase,
  overlay: "selector",
  steps: [
    {
      id: "farba",
      title: "Farba sa dedí",
      css: `main { color: brown; }`,
      tw: { main: "text-[brown]" },
      target: "main, main *",
      watch: { selector: "main, main *", props: ["color"] },
      explain:
        "Farbu dostal iba `main`. Potomkovia vlastnú farbu nemajú, preto ju zdedia a hnedý je každý text v `main`.",
    },
    {
      id: "okraj",
      title: "Okraj sa nededí",
      css: `main { border: 1px solid; }`,
      tw: { main: "border border-solid" },
      target: "main",
      watch: { selector: "main, main *", props: ["border-width"] },
      predict: {
        question:
          "Koľko prvkov dostane rámik po `main { border: 1px solid; }`?",
        options: ["Iba `main`", "`main` a všetci potomkovia", "Iba priame deti"],
        answer: 0,
      },
      explain:
        "`border` sa nededí, preto má rámik iba `main`. Bez zadanej farby má rámik farbu textu prvku.",
    },
    {
      id: "padding",
      title: "Padding sa nededí",
      css: `main { padding: 8px; }`,
      tw: { main: "p-2" },
      target: "main",
      watch: { selector: "main, main *", props: ["padding"] },
      explain:
        "Ani `padding` sa nededí. Odsadenie pribudlo iba vnútri `main`, potomkovia ostali bez zmeny.",
    },
    {
      id: "prepis",
      title: "Vlastná hodnota v podstrome",
      css: `aside { color: dimgray; }`,
      tw: { aside: "text-[dimgray]" },
      target: "aside, aside *",
      watch: { selector: "aside, aside *", props: ["color"] },
      explain:
        "`aside` má vlastnú deklaráciu `color`, tá má prednosť pred zdedenou. Jeho potomok zdedí sivú od neho.",
    },
    {
      id: "inherit",
      title: "Vynútené dedenie",
      css: `aside { border: inherit; }`,
      tw: { aside: "[border:inherit]" },
      target: "aside",
      watch: { selector: "aside", props: ["border-width", "border-color"] },
      explain:
        "`inherit` prevezme hodnotu rodiča aj pri vlastnosti, ktorá sa sama nededí. `aside` dostane rámik ako `main`, v jeho vlastnej sivej farbe textu.",
    },
  ],
})

/** Ihrisko: vypni deklaráciu a sleduj, odkiaľ prvok berie farbu. */
export const ihrisko = cssPlayground({
  html: stromHtml,
  base: stromBase,
  css: `main { color: brown; border: 1px solid; }
aside { color: dimgray; }`,
  toggles: true,
  watch: { selector: "aside, aside *", props: ["color"] },
  controls: [
    {
      type: "select",
      selector: "main",
      prop: "color",
      options: ["brown", "teal", "navy"],
    },
  ],
})

const listBase = `@layer base {
  *, ::before, ::after { box-sizing: border-box; }
  body { margin: 0; padding: 8px 12px; color: #111; font: 14px/1.4 system-ui, sans-serif; }
  h1, h2, h3 { margin: 0 0 4px; font-weight: 700; }
  h1 { font-size: 20px; }
  h2 { font-size: 17px; }
  h3 { font-size: 15px; }
  p { margin: 0 0 4px; }
  ul { margin: 0 0 4px; padding: 0 0 0 20px; list-style-type: disc; }
  a { color: #1d4ed8; text-decoration: underline; }
}`

const listHtml = `<h1>Hlavný nadpis</h1>
<h2>Podnadpis</h2>
<h3>Menší nadpis</h3>
<p class="cervena">Odsek s triedou cervena.</p>
<ul>
  <li>Položka s <a href="#a">odkazom</a></li>
  <li>Položka bez odkazu</li>
</ul>
<p><a href="#b">Odkaz mimo zoznamu</a></p>`

/** Scéna B: čiarka (hromadná deklarácia) a medzera (kontextová deklarácia). */
export const zoznamy = cssScenario({
  html: listHtml,
  base: listBase,
  overlay: "selector",
  steps: [
    {
      id: "ciarka",
      title: "Hromadná deklarácia",
      css: `h1, h2, h3, .cervena { color: #b91c1c; }`,
      tw: {
        h1: "text-[#b91c1c]",
        h2: "text-[#b91c1c]",
        h3: "text-[#b91c1c]",
        ".cervena": "text-[#b91c1c]",
      },
      watch: { selector: "h1, h2, h3, .cervena", props: ["color"] },
      explain:
        "Čiarka spája selektory: pravidlo platí pre `h1`, pre `h2`, pre `h3` a pre `.cervena`. Zhody sú 4.",
    },
    {
      id: "bez-ciarky",
      title: "Chýbajúca čiarka",
      css: `h1 h2 { background-color: #fde68a; }`,
      tw: { h1: "[&_h2]:bg-[#fde68a]" },
      watch: { selector: "h1 h2", props: ["background-color"] },
      predict: {
        question: "Koľko prvkov vyberie `h1 h2`?",
        options: ["Žiadny", "Dva: `h1` aj `h2`", "Jeden: `h2`"],
        answer: 0,
      },
      explain:
        "Bez čiarky je `h1 h2` kontextový selektor: `h2` vnútri `h1`. Taký prvok v stránke nie je, preto sa nič nezmení.",
    },
    {
      id: "kontext",
      title: "Kontextová deklarácia",
      css: `li a { font-weight: 700; }`,
      tw: { li: "[&_a]:font-bold" },
      watch: { selector: "li a", props: ["font-weight"] },
      explain:
        "`li a` vyberie iba odkazy, ktoré sú vnútri `li`. Odkaz mimo zoznamu ostane bez zmeny.",
    },
    {
      id: "poradie",
      title: "Záleží na poradí",
      css: `a li { font-style: italic; }`,
      tw: { a: "[&_li]:italic" },
      watch: { selector: "a li", props: ["font-style"] },
      explain:
        "`a li` hľadá `li` vnútri odkazu. Opačné poradie nevyberie nič, lebo odkaz neobsahuje žiadnu položku zoznamu.",
    },
    {
      id: "ciarka-a-medzera",
      title: "Čiarka namiesto medzery",
      css: `li, a { letter-spacing: 1px; }`,
      tw: { li: "tracking-[1px]", a: "tracking-[1px]" },
      watch: { selector: "li, a", props: ["letter-spacing"] },
      explain:
        "`li, a` vyberie všetky položky aj všetky odkazy, spolu 4 prvky. `li a` vybralo iba jeden.",
    },
  ],
})

/** Zápis hromadnej deklarácie v Tailwinde cez `@apply`. */
export const apply = `.nadpis {
  @apply text-red-700;
}`

/** Otázky záverečného kvízu. */
export const kviz = [
  {
    question: "Ktorá vlastnosť sa dedí z rodiča?",
    options: ["`color`", "`border`", "`padding`", "`width`"],
    answer: 0,
    explain: "Textové vlastnosti ako `color` a `font-*` sa dedia, box vlastnosti nie.",
  },
  {
    question: "Čo vyberie `h1, h2`?",
    options: [
      "`h2` vnútri `h1`",
      "Všetky `h1` aj všetky `h2`",
      "`h1` vnútri `h2`",
    ],
    answer: 1,
    explain: "Čiarka je zoznam selektorov.",
  },
  {
    question: "Čo vyberie `li a`?",
    options: [
      "Všetky `li` a všetky `a`",
      "Odkazy vnútri `li`",
      "Položky vnútri odkazu",
    ],
    answer: 1,
    explain: "Medzera je potomok, rozhoduje poradie.",
  },
  {
    question: "Čo urobí `border: inherit` na dieťati?",
    options: [
      "Zmaže okraj",
      "Prevezme okraj rodiča",
      "Zdedí okraj na všetkých súrodencov",
    ],
    answer: 1,
    explain: "`inherit` vynúti prevzatie hodnoty rodiča.",
  },
]

export const tahak = `body { color: brown; }      /* color a font-* sa dedia */
aside { border: inherit; } /* vynútené dedenie */
h1, h2, .cervena { }       /* čiarka: a aj */
li a { }                   /* medzera: a vnútri li */`

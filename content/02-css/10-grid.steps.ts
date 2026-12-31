import { cssScenario } from "@/lib/scenario/css"

const reset = `*, ::before, ::after { box-sizing: border-box; }
  body { margin: 0; padding: 8px; color: #111827; font: 14px/20px system-ui, sans-serif; }
  h1, p { margin: 0; }`

const pageBase = `@layer base {
  ${reset}
  .hlavicka, .navigacia, .obsah, .panel, .pata { padding: 6px 8px; border: 1px solid #1d4ed8; background-color: #dbeafe; }
}`

const page = `<div class="stranka">
  <header class="hlavicka">Hlavička</header>
  <nav class="navigacia">Navigácia</nav>
  <main class="obsah">Obsah</main>
  <aside class="panel">Panel</aside>
  <footer class="pata">Päta</footer>
</div>`

/** Názvy pod sebou, aby kód mal tvar stránky. */
const AREAS = `
    "hlavicka  hlavicka hlavicka"
    "navigacia obsah    panel"
    "pata      pata     pata"`
const twAreas =
  "[grid-template-areas:'hlavicka_hlavicka_hlavicka'_'navigacia_obsah_panel'_'pata_pata_pata']"
const namedCss = `.hlavicka { grid-area: hlavicka; }
.navigacia { grid-area: navigacia; }
.obsah { grid-area: obsah; }
.panel { grid-area: panel; }
.pata { grid-area: pata; }`
const named = {
  ".hlavicka": "[grid-area:hlavicka]",
  ".navigacia": "[grid-area:navigacia]",
  ".obsah": "[grid-area:obsah]",
  ".panel": "[grid-area:panel]",
  ".pata": "[grid-area:pata]",
}

const cells = {
  selector: ".hlavicka, .navigacia, .obsah, .panel, .pata",
  props: ["width", "height"],
}
const tracks = {
  selector: ".stranka",
  props: ["grid-template-columns", "grid-template-rows"],
}
const wide = { width: 600, min: 320, max: 900 }

/** Scéna: stopy, čiary, oblasti a `fr`. */
export const mriezka = cssScenario({
  html: page,
  base: pageBase,
  overlay: "grid",
  container: ".stranka",
  viewport: wide,
  steps: [
    {
      id: "stlpce",
      title: "Stĺpce",
      css: `.stranka { display: grid; grid-template-columns: 150px 1fr 150px; }`,
      tw: { ".stranka": "grid grid-cols-[150px_1fr_150px]" },
      watch: tracks,
      math: "1fr = 584 − 150 − 150 = 284 px",
      explain:
        "`grid-template-columns` vytvorí tri stĺpce a prvky ich obsadia v poradí HTML. Bočné majú pevnú šírku, stredný `1fr` dostane zvyšok, preto sa pri zmene šírky okna mení iba on.\n\nV Tailwinde `grid-cols-[150px_1fr_150px]`: medzeru v hranatých zátvorkách nahrádza podčiarkovník.",
    },
    {
      id: "riadky",
      title: "Riadky",
      css: `.stranka { grid-template-rows: 40px 100px; }`,
      tw: { ".stranka": "grid-rows-[40px_100px]" },
      watch: tracks,
      explain:
        "`grid-template-rows` určí výšku prvých dvoch riadkov. Bez neho je riadok vysoký iba podľa obsahu. Položky sa predvolene roztiahnu na celú bunku, preto sa zväčšili aj ony.\n\nV Tailwinde `grid-rows-[40px_100px]`.",
    },
    {
      id: "gap",
      title: "gap",
      css: `.stranka { gap: 8px; }`,
      tw: { ".stranka": "gap-2" },
      watch: tracks,
      math: "1fr = 584 − 300 − 2 × 8 = 268 px",
      explain:
        "`gap` vloží 8 px medzi riadky a stĺpce, na okraje mriežky nič nepridá. `fr` sa počíta až po odpočítaní medzier, preto sa stredný stĺpec zúžil.\n\nV Tailwinde `gap-2`, teda 2 × 4 px.",
    },
    {
      id: "ciary",
      title: "Čísla čiar",
      css: `.hlavicka { grid-column: 1 / 3; }`,
      tw: { ".hlavicka": "[grid-column:1/3]" },
      watch: { selector: ".hlavicka", props: ["width"] },
      math: "150 + 8 + 268 = 426 px",
      explain:
        "Hlavička má byť širšia než jeden stĺpec, preto jej `grid-column` povie, od ktorej čiary po ktorú siaha. Čísla sú čísla čiar, nie stĺpcov: medzi čiarami 1 a 3 sú dva stĺpce a medzera. Ostatné položky sa posunuli za ňu.",
    },
    {
      id: "oblasti",
      title: "Oblasti",
      css: `.stranka { grid-template-areas:${AREAS}; }
${namedCss}`,
      tw: { ".stranka": twAreas, ...named },
      watch: cells,
      explain:
        "`grid-template-areas` nakreslí stránku názvami: každý reťazec je jeden riadok a opakovaný názov znamená, že oblasť zaberie viac stĺpcov. `grid-area` potom priradí prvok k názvu.\n\nOproti číslam čiar je tvar stránky vidieť priamo v kóde. Riadok `grid-column` nahradil `grid-area`, lebo miesto hlavičky už určuje názov.",
    },
    {
      id: "fr",
      title: "fr",
      css: `.stranka { grid-template-columns: 1fr 2fr 1fr; }`,
      tw: { ".stranka": "grid-cols-[1fr_2fr_1fr]" },
      watch: tracks,
      math: "584 − 16 = 568; 1fr = 568 / 4 = 142 px",
      explain:
        "Voľné miesto sa rozdelí na 4 diely a prostredný stĺpec dostane dva. Všetky tri stĺpce sa teraz menia spolu s oknom a držia pomer 1 : 2 : 1. `fr` nezmenší stĺpec pod šírku jeho najdlhšieho slova.",
    },
  ],
})

export const kviz = [
  {
    question: "Čo znamenajú čísla v `grid-column: 1 / 3`?",
    options: ["Stĺpce 1 až 3", "Čiary mriežky 1 a 3", "Šírku 1 ku 3"],
    answer: 1,
    explain: "Medzi čiarami 1 a 3 sú dva stĺpce.",
  },
  {
    question: "Kedy platí `@media (max-width: 599px)`?",
    options: ["Ak je šírka viewportu najviac 599 px", "Ak je šírka viewportu aspoň 599 px", "Iba na telefónoch"],
    answer: 0,
    explain: "Podmienka sa vyhodnocuje zo šírky viewportu, nie z typu zariadenia.",
  },
  {
    question: "Čo spraví telefón so stránkou bez `meta viewport`?",
    options: [
      "Použije šírku displeja",
      "Rozloží ju na širokej ploche (bežne 980 px) a zmenší",
      "Stránku nezobrazí",
    ],
    answer: 1,
    explain: "Media queries pre malé šírky sa vtedy neuplatnia.",
  },
  {
    question: "Čo vytvorí `repeat(auto-fit, minmax(150px, 1fr))`?",
    options: [
      "Vždy 150 stĺpcov",
      "Toľko stĺpcov po aspoň 150 px, koľko sa zmestí",
      "Stĺpce presne 150 px",
    ],
    answer: 1,
    explain: "Zvyšné miesto sa rozdelí rovnako medzi vytvorené stĺpce.",
  },
]

export const tahak = `<meta name="viewport" content="width=device-width, initial-scale=1">

.stranka {
  display: grid;
  grid-template-columns: 200px 1fr 200px;
  grid-template-areas: "hlavicka hlavicka hlavicka" "navigacia obsah panel";
  gap: 8px;
}
.obsah { grid-area: obsah; }
.karty { grid-template-columns: repeat(auto-fit, minmax(150px, 1fr)); }

@media (max-width: 599px) {
  .stranka { grid-template-columns: 1fr; }
}`

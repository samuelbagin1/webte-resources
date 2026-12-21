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

const AREAS = `"hlavicka hlavicka hlavicka" "navigacia obsah panel" "pata pata pata"`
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

/** Scéna A: stopy, čiary, oblasti a `fr`. */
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
        "`grid-template-columns` vytvorí tri stĺpce a prvky ich obsadia v poradí HTML. Stredný stĺpec `1fr` dostane zvyšok šírky.",
    },
    {
      id: "riadky",
      title: "Riadky",
      css: `.stranka { grid-template-rows: 40px 100px; }`,
      tw: { ".stranka": "grid-rows-[40px_100px]" },
      watch: tracks,
      explain:
        "`grid-template-rows` určí výšku prvých dvoch riadkov. Položky sa predvolene roztiahnu na celú bunku.",
    },
    {
      id: "gap",
      title: "gap",
      css: `.stranka { gap: 8px; }`,
      tw: { ".stranka": "gap-2" },
      watch: tracks,
      math: "1fr = 584 − 300 − 2 × 8 = 268 px",
      explain:
        "`gap` vloží 8 px medzi riadky a stĺpce. `fr` sa počíta až po odpočítaní medzier, preto sa stredný stĺpec zúži.",
    },
    {
      id: "ciary",
      title: "Čísla čiar",
      css: `.hlavicka { grid-column: 1 / 3; }`,
      tw: { ".hlavicka": "[grid-column:1/3]" },
      watch: { selector: ".hlavicka", props: ["width"] },
      predict: {
        question: "Cez koľko stĺpcov bude hlavička po `grid-column: 1 / 3`?",
        options: ["Cez jeden", "Cez dva", "Cez tri"],
        answer: 1,
      },
      math: "150 + 8 + 268 = 426 px",
      explain:
        "Čísla v `grid-column` sú čísla čiar, nie stĺpcov. Od čiary 1 po čiaru 3 ležia dva stĺpce a medzera medzi nimi.",
    },
    {
      id: "oblasti",
      title: "Oblasti",
      css: `.stranka { grid-template-areas: ${AREAS}; }
${namedCss}`,
      tw: { ".stranka": twAreas, ...named },
      watch: cells,
      explain:
        "`grid-template-areas` nakreslí rozloženie názvami a `grid-area` priradí prvok k názvu. Priradenie nahradí aj skôr nastavený `grid-column`.",
    },
    {
      id: "fr",
      title: "fr",
      css: `.stranka { grid-template-columns: 1fr 2fr 1fr; }`,
      tw: { ".stranka": "grid-cols-[1fr_2fr_1fr]" },
      watch: tracks,
      math: "584 − 16 = 568; 1fr = 568 / 4 = 142 px",
      explain:
        "Voľné miesto sa rozdelí na 4 diely a prostredný stĺpec dostane dva. `fr` nezmenší stĺpec pod šírku jeho najdlhšieho obsahu.",
    },
  ],
})

/** Scéna C: media queries. */
export const responzivita = cssScenario({
  html: page,
  base: pageBase,
  overlay: "grid",
  container: ".stranka",
  viewport: { width: 700, min: 320, max: 1000, height: 280 },
  steps: [
    {
      id: "desktop",
      title: "Desktop",
      css: `.stranka { display: grid; grid-template-columns: 150px 1fr 150px; grid-template-areas: ${AREAS}; gap: 8px; }
${namedCss}`,
      tw: {
        ".stranka": `grid grid-cols-[150px_1fr_150px] ${twAreas} gap-2`,
        ...named,
      },
      width: 700,
      watch: cells,
      explain:
        "Tri stĺpce a pomenované oblasti tvoria rozloženie pre široké okno.",
    },
    {
      id: "mobil",
      title: "max-width",
      css: `@media (max-width: 599px) {
  .stranka { grid-template-columns: 1fr; grid-template-areas: "hlavicka" "navigacia" "obsah" "panel" "pata"; }
}`,
      tw: {
        ".stranka":
          "max-[600px]:grid-cols-[1fr] max-[600px]:[grid-template-areas:'hlavicka'_'navigacia'_'obsah'_'panel'_'pata']",
      },
      width: 400,
      watch: tracks,
      predict: {
        question: "Náhľad má 400 px. Čo spraví pravidlo v `@media (max-width: 599px)`?",
        options: [
          "Nič, platí iba pre tlač",
          "Zoradí všetky oblasti pod seba",
          "Zmenší písmo",
        ],
        answer: 1,
      },
      explain:
        "Podmienka platí, lebo šírka je najviac 599 px. Mriežka má jeden stĺpec a oblasti idú pod seba; rozšír náhľad nad 599 px a vráti sa pôvodné rozloženie.",
    },
    {
      id: "siroke",
      title: "min-width",
      css: `@media (min-width: 900px) {
  .stranka { grid-template-columns: 200px 1fr 200px; }
}`,
      tw: { ".stranka": "min-[900px]:grid-cols-[200px_1fr_200px]" },
      width: 960,
      watch: tracks,
      explain:
        "`min-width: 900px` platí od 900 px nahor. Bočné stĺpce sa rozšíria na 200 px; pri užšom okne sa pravidlo neuplatní.",
    },
    {
      id: "skrytie",
      title: "Skrytie na mobile",
      css: `@media (max-width: 599px) {
  .navigacia { display: none; }
}`,
      tw: { ".navigacia": "max-[600px]:hidden" },
      width: 400,
      watch: { selector: ".navigacia", props: ["display"] },
      explain:
        "Ďalšie pravidlo pod tou istou podmienkou skryje navigáciu iba v úzkom okne. Jej riadok v mriežke ostane prázdny s nulovou výškou, medzery okolo neho zostávajú.",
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

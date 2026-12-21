import { cssScenario } from "@/lib/scenario/css"

const reset = `*, ::before, ::after { box-sizing: border-box; }
  body { margin: 0; padding: 8px; color: #111827; font: 16px/24px system-ui, sans-serif; }`

const listaBase = `@layer base {
  ${reset}
  .lista { height: 200px; background-color: #f3f4f6; border: 1px solid #6b7280; }
  .polozka { padding: 4px 10px; background-color: #bfdbfe; border: 1px solid #1d4ed8; }
}`

const navbar = `<div class="lista">
  <div class="polozka logo">Logo</div>
  <div class="polozka">Domov</div>
  <div class="polozka">Kurzy</div>
  <div class="polozka">Kontakt</div>
</div>`

const items = { selector: ".polozka", props: ["width", "height"] }
const lista = (...props: string[]) => ({ selector: ".lista", props })

/** Scéna A: osi a vlastnosti kontajnera. */
export const kontajner = cssScenario({
  html: navbar,
  base: listaBase,
  overlay: "flex",
  container: ".lista",
  steps: [
    {
      id: "flex",
      title: "display: flex",
      css: `.lista { display: flex; }`,
      tw: { ".lista": "flex" },
      watch: items,
      explain:
        "`display: flex` rozmiestni priame deti vedľa seba po hlavnej osi. Na priečnej osi sa predvolene roztiahnu na výšku kontajnera.",
    },
    {
      id: "column",
      title: "column",
      css: `.lista { flex-direction: column; }`,
      tw: { ".lista": "flex-col" },
      watch: items,
      explain:
        "`flex-direction: column` otočí hlavnú os zhora nadol. Položky sa teraz roztiahnu po priečnej, vodorovnej osi.",
    },
    {
      id: "justify-center",
      title: "justify-content",
      css: `.lista { justify-content: center; }`,
      tw: { ".lista": "justify-center" },
      watch: lista("justify-content"),
      predict: {
        question:
          "Smer je `column`. Kam posunie `justify-content: center` položky?",
        options: [
          "Vodorovne do stredu",
          "Zvisle do stredu",
          "Do stredu oboch smerov",
        ],
        answer: 1,
      },
      explain:
        "`justify-content` pracuje vždy po hlavnej osi. Pri `column` je zvislá, preto sa voľná výška rozdelí nad a pod položky.",
    },
    {
      id: "row",
      title: "späť row",
      css: `.lista { flex-direction: row; }`,
      tw: { ".lista": "flex-row" },
      watch: items,
      explain:
        "Hlavná os je opäť vodorovná, takže ten istý `justify-content: center` centruje položky vodorovne. Na výšku sa znova roztiahnu.",
    },
    {
      id: "align",
      title: "align-items",
      css: `.lista { align-items: center; }`,
      tw: { ".lista": "items-center" },
      watch: items,
      explain:
        "`align-items` zarovnáva po priečnej osi. Položky majú už iba výšku svojho obsahu a sú v strede kontajnera.",
    },
    {
      id: "gap",
      title: "gap",
      css: `.lista { gap: 16px; }`,
      tw: { ".lista": "gap-4" },
      watch: lista("row-gap", "column-gap"),
      explain:
        "`gap` pridá 16 px medzi susedné položky, nie na okraje kontajnera. Skupina ostáva v strede.",
    },
    {
      id: "between",
      title: "space-between",
      css: `.lista { justify-content: space-between; }`,
      tw: { ".lista": "justify-between" },
      watch: lista("justify-content"),
      explain:
        "`space-between` dá prvú a poslednú položku na okraje a voľné miesto rozdelí medzi susedov. `gap` je pritom najmenšia medzera.",
    },
  ],
})

export const kviz = [
  {
    question: "Po ktorej osi zarovnáva `justify-content`?",
    options: ["Vždy vodorovne", "Po hlavnej osi", "Po priečnej osi"],
    answer: 1,
    explain: "Hlavnú os určuje `flex-direction`.",
  },
  {
    question: "Čo znamená skratka `flex: 1`?",
    options: ["`flex: 1 1 auto`", "`flex: 1 1 0%`", "`flex: 0 1 1px`"],
    answer: 1,
    explain: "Pri nulovej východiskovej veľkosti sa delí celé miesto, nie iba zvyšok.",
  },
  {
    question: "Ktorá deklarácia odsunie poslednú položku riadku úplne doprava?",
    options: ["`align-self: flex-end`", "`margin-left: auto`", "`float: right`"],
    answer: 1,
    explain: "Automatický margin pohltí voľné miesto. `float` sa na flex položky neuplatní.",
  },
  {
    question: "Kontajner nemá `flex-wrap`. Čo spravia položky, ktoré sa nezmestia?",
    options: [
      "Zalomia sa do ďalšieho riadku",
      "Zmenšia sa, najviac po šírku najdlhšieho obsahu",
      "Skryjú sa",
    ],
    answer: 1,
    explain: "`flex-shrink` je 1 a `min-width: auto` nedovolí zmenšiť pod min-content.",
  },
]

export const tahak = `.lista {
  display: flex;
  flex-direction: row;            /* hlavná os */
  flex-wrap: wrap;                /* zalamovanie */
  justify-content: space-between; /* hlavná os */
  align-items: center;            /* priečna os */
  gap: 16px;
}
.polozka { flex: 1; }             /* 1 1 0% */
.kontakt { margin-left: auto; }`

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

/** Scéna C: ktoré hodnoty sa šíria z rodiča na potomkov. */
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

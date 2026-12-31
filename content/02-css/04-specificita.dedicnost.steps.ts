import { cssScenario } from "@/lib/scenario/css"

const stromBase = `@layer base {
  *, ::before, ::after { box-sizing: border-box; }
  body { margin: 0; padding: 10px; color: #111; font: 14px/1.4 system-ui, sans-serif; }
  h1 { margin: 0 0 6px; font-size: 20px; font-weight: 700; }
  p { margin: 0 0 6px; }
  ul { margin: 0 0 6px; padding: 0 0 0 20px; list-style-type: disc; }
}`

const stromHtml = `<main>
  <h1>Nadpis</h1>
  <p>Odsek s <a href="#viac">odkazom</a>.</p>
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
      inherits: { selector: "main *:not(a)", prop: "color" },
      explain:
        "Farbu nastavuje iba pravidlo pre `main`. Potomkovia vlastnú farbu nemajú, preto ju zdedia. Odkaz ostal modrý, lebo mu farbu nastavuje predvolený štýl prehliadača.",
    },
    {
      id: "odkaz",
      title: "Odkaz prevezme farbu",
      css: `a { color: inherit; }`,
      tw: { a: "text-inherit" },
      target: "a",
      watch: { selector: "a", props: ["color"] },
      inherits: { selector: "a", prop: "color" },
      explain:
        "`inherit` znamená „vezmi hodnotu rodiča“. Rodičom odkazu je hnedý odsek, preto zhnedne aj odkaz. V Tailwinde je to `text-inherit`; základné štýly Tailwindu to odkazom nastavujú aj bez triedy.",
    },
    {
      id: "okraj",
      title: "Okraj a padding sa nededia",
      css: `main { border: 1px solid; padding: 8px; }`,
      tw: { main: "border border-solid p-2" },
      target: "main",
      watch: { selector: "main, main *", props: ["border-width", "padding"] },
      explain:
        "Rámik aj vnútorný okraj má iba `main`, potomkovia ostali bez zmeny. Rámik nemá zadanú farbu, preto má farbu textu prvku, teda hnedú.",
    },
    {
      id: "prepis",
      title: "Vlastná hodnota v podstrome",
      css: `aside { color: dimgray; }`,
      tw: { aside: "text-[dimgray]" },
      target: "aside, aside *",
      watch: { selector: "aside, aside *", props: ["color"] },
      inherits: { selector: "aside p", prop: "color" },
      explain:
        "`aside` má vlastnú deklaráciu `color`, tá má prednosť pred zdedenou. Odsek v ňom dedí od najbližšieho rodiča, preto je tiež sivý.",
    },
    {
      id: "inherit",
      title: "Vynútené dedenie",
      css: `aside { border: inherit; }`,
      tw: { aside: "[border:inherit]" },
      target: "aside",
      watch: { selector: "aside", props: ["border-width", "border-color"] },
      inherits: { selector: "aside", prop: "border" },
      explain:
        "`inherit` funguje aj pri vlastnosti, ktorá sa sama nededí. `aside` prevezme rámik od `main`. Farba v ňom zadaná nie je, preto je rámik sivý ako text v `aside`.",
    },
  ],
})

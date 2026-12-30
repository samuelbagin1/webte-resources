import { cssScenario } from "@/lib/scenario/css"

const TAGS = ["header", "nav", "main", "h1", "section", "h2", "p", "span", "div", "footer"]
const each = (suffix = "") => TAGS.map((tag) => `${tag}${suffix}`).join(", ")

/** Obrysy so štítkami značiek. Štítky sú absolútne, takže rozmery nemenia. */
const base = `@layer base {
  *, ::before, ::after { box-sizing: border-box; }
  body { margin: 0; padding: 12px 0 0; color: #111; font: 16px/24px system-ui, sans-serif; }
  h1, h2, p { margin: 0; }
  h1 { font-size: 22px; line-height: 28px; }
  h2 { font-size: 18px; line-height: 24px; }
  main, section { padding: 14px 10px 6px; }
  ${each()} { position: relative; outline: 1px dashed #1d4ed8; outline-offset: -1px; }
  ${each("::after")} {
    position: absolute; top: 0; right: 0; padding: 0 3px; background: #1d4ed8;
    color: #fff; font: 10px/12px ui-monospace, monospace;
  }
  ${TAGS.map((tag) => `${tag}::after { content: "${tag}"; }`).join("\n  ")}
  span::after { top: -10px; }
}`

/** Kostra dokumentu ako text pre strom prvkov. */
export const kostraStrom = `<html><head><meta charset="utf-8"><title></title></head><body><header></header><nav></nav><main><section></section></main><footer></footer></body></html>`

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
  html: `  <header>Názov webu</header>
  <nav>Odkazy</nav>
  <main>
    <h1>Nadpis stránky</h1>
    <section>
      <h2>Nadpis časti</h2>
      <p>Text <span>v span</span> a za ním.</p>
    </section>
    <div>Blok bez významu</div>
  </main>
  <footer>Autor a kontakt</footer>`,
  switches: [
    {
      label: "Skryť obrysy a štítky",
      css: `${each()} { outline: 0; }
${each("::after")} { display: none; }`,
    },
  ],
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
      id: "header",
      title: "header",
      add: "header",
      watch: { selector: "header", props: ["display", "box-width"] },
      math: "šírka boxu = šírka rodiča body",
      explain:
        "`header` je hlavička stránky, napríklad názov webu a logo. Je to blokový prvok: zaberie celú šírku rodiča, aj keď je text krátky.",
    },
    {
      id: "nav",
      title: "nav",
      add: "nav",
      changes: [
        { selector: "nav", prop: "display", before: "—", after: "block" },
        {
          selector: "nav",
          prop: "poloha od vrchu stránky",
          before: "—",
          after: "36px",
        },
      ],
      explain:
        "`nav` obsahuje hlavné odkazy webu. Blokové prvky sa skladajú pod seba, preto `nav` začína až pod `header`.",
    },
    {
      id: "main",
      title: "main",
      add: "main",
      changes: [
        { selector: "body", prop: "hlavný obsah", before: "—", after: "main" },
        { selector: "main", prop: "nadpis", before: "—", after: "h1" },
      ],
      explain:
        "`main` obaľuje hlavný obsah stránky a viditeľný smie byť iba jeden. `h1` je nadpis celej stránky.",
    },
    {
      id: "section",
      title: "section",
      add: "section",
      changes: [
        { selector: "main", prop: "časti", before: "—", after: "section" },
        { selector: "section", prop: "nadpis", before: "—", after: "h2" },
      ],
      explain:
        "`section` je tematická časť obsahu a má mať vlastný nadpis, tu `h2`. Je vnorená v `main`, preto je užšia o jeho vnútorné odsadenie.",
    },
    {
      id: "odsek",
      title: "p a span",
      add: "p",
      watch: { selector: "span", props: ["box-width"] },
      explain:
        "`p` je odsek a zaberie celý riadok. `span` je riadkový prvok: tečie v texte a je široký iba toľko, koľko jeho obsah.",
    },
    {
      id: "div",
      title: "div",
      add: "div",
      watch: { selector: "div", props: ["display", "box-width"] },
      explain:
        "`div` je blok bez významu. Použi ho, keď potrebuješ prvky iba zoskupiť a žiadny z významových prvkov sa nehodí.",
    },
    {
      id: "footer",
      title: "footer",
      add: "footer",
      watch: { selector: "footer", props: ["display", "box-width"] },
      explain:
        "`footer` je pätička, napríklad autor, kontakt a rok. Stojí za `main`, preto sa zobrazí pod celým hlavným obsahom.",
    },
  ],
})

/** Cieľové rozloženie výzvy. */
export const ciel = `<header><h1></h1></header>
<nav></nav>
<main>
  <article><h2></h2><p></p></article>
  <aside></aside>
</main>
<footer></footer>`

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
    question: "Do ktorého prvku patrí hlavný obsah stránky?",
    options: ["`header`", "`main`", "`nav`", "`footer`"],
    answer: 1,
    explain:
      "`header` je hlavička, `nav` odkazy a `footer` pätička. Hlavný obsah patrí do `main`.",
  },
  {
    question: "Kedy použiješ `div`?",
    options: [
      "Na každú časť stránky",
      "Keď treba prvky iba zoskupiť a nehodí sa žiadny významový prvok",
      "Iba vnútri odseku `p`",
    ],
    answer: 1,
    explain: "`div` nehovorí, čo obsahuje. Na časti stránky sú `header`, `nav`, `main`, `section` a `footer`.",
  },
  {
    question: "Kde nesmie byť `header`?",
    options: ["V `article`", "Vo `footer`", "V `body`", "V `main`"],
    answer: 1,
    explain: "Obsah `footer` nesmie obsahovať `header` ani `footer`.",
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
  <header>hlavička, názov webu</header>
  <nav>hlavné odkazy</nav>
  <main>
    <h1>Nadpis stránky</h1>
    <section>
      <h2>Nadpis časti</h2>
      <p>text <span>v riadku</span></p>
    </section>
    <div>blok bez významu</div>
  </main>
  <footer>autor, kontakt</footer>
</body>
</html>`

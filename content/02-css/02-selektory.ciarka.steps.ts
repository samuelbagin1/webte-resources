import { cssScenario } from "@/lib/scenario/css"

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

/** Scéna B: čiarka (hromadná deklarácia) oproti medzere (kontextová deklarácia). */
export const ciarka = cssScenario({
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
        "Čiarka spája selektory: pravidlo platí pre `h1`, pre `h2`, pre `h3` a pre `.cervena`. Zhody sú 4. Tailwind taký spoločný zápis nemá, triedu má každý z týchto prvkov zvlášť.",
    },
    {
      id: "bez-ciarky",
      title: "Chýbajúca čiarka",
      css: `h1 h2 { background-color: #fde68a; }`,
      tw: { h1: "[&_h2]:bg-[#fde68a]" },
      watch: { selector: "h1 h2", props: ["background-color"] },
      explain:
        "Bez čiarky je `h1 h2` kontextový selektor: `h2` vnútri `h1`. Nadpisy sú tu vedľa seba, nie v sebe, preto je zhôd 0 a nič sa nezmení. V Tailwinde je to variant `[&_h2]:` na `h1`.",
    },
    {
      id: "ciarka-a-medzera",
      title: "Čiarka namiesto medzery",
      css: `li, a { letter-spacing: 1px; }`,
      tw: { li: "tracking-[1px]", a: "tracking-[1px]" },
      watch: { selector: "li, a", props: ["letter-spacing"] },
      explain:
        "`li, a` vyberie všetky položky aj všetky odkazy, spolu 4 prvky. Väčšie medzery medzi písmenami má aj odkaz mimo zoznamu. Selektor `li a` by vybral iba odkaz v položke. V Tailwinde má triedu každý prvok zvlášť.",
    },
    {
      id: "poradie",
      title: "Záleží na poradí",
      css: `a li { font-style: italic; }`,
      tw: { a: "[&_li]:italic" },
      watch: { selector: "a li", props: ["font-style"] },
      explain:
        "Pri medzere záleží na poradí. `a li` hľadá `li` vnútri odkazu a taký prvok v stránke nie je, zhôd je 0. Selektor `li a` by vybral jeden odkaz. V Tailwinde je to variant `[&_li]:` na odkaze.",
    },
  ],
})

/** Zápis hromadnej deklarácie v Tailwinde cez `@apply`. */
export const apply = `.nadpis {
  @apply text-red-700;
}`

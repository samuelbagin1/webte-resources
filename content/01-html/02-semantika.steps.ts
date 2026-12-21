import { htmlScenario } from "@/lib/scenario/html"

/** Stránka v štýle HTML4: všetko sú `div`y. */
const html4 = `<div id="header">Názov webu</div>
<div id="nav">Odkazy</div>
<div class="article">
  <div class="section">Kapitola</div>
</div>
<div id="sidebar">Súvisiace</div>
<div id="footer">Autor</div>`

/** Nový stav HTML: prepíše riadky s danými indexmi. */
function swap(html: string, lines: Record<number, string>): string {
  return html
    .split("\n")
    .map((line, i) => lines[i] ?? line)
    .join("\n")
}

const sHeader = swap(html4, { 0: "<header>Názov webu</header>" })
const sNav = swap(sHeader, { 1: "<nav>Odkazy</nav>" })
const sArticle = swap(sNav, {
  2: "<article>",
  3: "  <section>Kapitola</section>",
  4: "</article>",
})
const sAside = swap(sArticle, { 5: "<aside>Súvisiace</aside>" })
const sFooter = swap(sAside, { 6: "<footer>Autor</footer>" })

const same = "Vzhľad: bez zmeny (predvolene display: block ako div)"

/** Scéna A: `div`y sa po jednom menia na významové prvky. */
export const semantika = htmlScenario({
  steps: [
    {
      id: "divy",
      title: "Iba div",
      html: html4,
      math: "Orientačné body: 0",
      explain:
        "`div` nemá význam a `id` ani `class` ho nepridajú. Čítačka obrazovky preto nenájde žiadny orientačný bod.",
    },
    {
      id: "header",
      title: "header",
      html: sHeader,
      math: same,
      explain:
        "`header`, ktorý nie je vnútri `article`, `aside`, `main`, `nav` ani `section`, vytvorí orientačný bod `banner`.",
    },
    {
      id: "nav",
      title: "nav",
      html: sNav,
      math: same,
      explain:
        "`nav` vytvorí orientačný bod `navigation`, takže čítačka vie na odkazy skočiť priamo.",
    },
    {
      id: "clanok",
      title: "article a section",
      html: sArticle,
      math: same,
      predict: {
        question:
          "Pribudne po zmene na `article` a `section` nový orientačný bod?",
        options: ["Áno, dva", "Áno, jeden", "Nie"],
        answer: 2,
      },
      explain:
        "`article` má rolu článok, ktorá nie je orientačný bod. `section` sa ním (`region`) stane až s prístupným názvom, napríklad cez `aria-labelledby`.",
    },
    {
      id: "aside",
      title: "aside",
      html: sAside,
      math: same,
      explain:
        "`aside` priamo v `body` vytvorí orientačný bod `complementary` pre doplnkový obsah.",
    },
    {
      id: "footer",
      title: "footer",
      html: sFooter,
      math: same,
      explain:
        "`footer` mimo sekcií vytvorí orientačný bod `contentinfo`, zvyčajne s autorom a kontaktom.",
    },
    {
      id: "suhrn",
      title: "Súhrn",
      html: sFooter,
      math: "6 prvkov zmenilo značku, vzhľad sa nezmenil",
      explain:
        "Vzhľad ostal rovnaký, ale význam pribudol pre čítačku, vyhľadávač aj pre človeka, ktorý kód číta.",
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
    question: 'Čo sa zmení po prepísaní `div id="nav"` na `nav` bez CSS?',
    options: [
      "Vzhľad odkazov",
      "Poradie prvkov na stránke",
      "Význam: pribudne orientačný bod `navigation`",
      "Nič",
    ],
    answer: 2,
  },
  {
    question: "Kde nesmie byť `header`?",
    options: ["V `article`", "Vo `footer`", "V `body`", "V `main`"],
    answer: 1,
    explain: "Obsah `footer` nesmie obsahovať `header` ani `footer`.",
  },
  {
    question: "Koľko zobrazených prvkov `main` smie byť na stránke?",
    options: ["Jeden", "Dva", "Jeden v každom `article`", "Ľubovoľne"],
    answer: 0,
  },
  {
    question: "Po `h2` nasleduje ďalší nadpis. Ktorý porušuje poradie?",
    options: ["`h2`", "`h3`", "`h1`", "`h4`"],
    answer: 3,
    explain: "Úroveň smie oproti predošlému nadpisu stúpnuť najviac o 1.",
  },
  {
    question: "Na čo nie je `section` určená?",
    options: [
      "Na kapitolu s nadpisom",
      "Na tematickú časť článku",
      "Na zoskupenie iba kvôli štýlu",
      "Na časť stránky s vlastnou témou",
    ],
    answer: 2,
    explain: "Na štýlovanie bez významu slúži `div`.",
  },
]

export const tahak = `<body>
  <header><h1>Názov</h1></header>
  <nav><a href="/">Domov</a></nav>
  <main>
    <article>
      <h2>Nadpis článku</h2>
      <section>
        <h3>Kapitola</h3>
      </section>
    </article>
    <aside>Súvisiace</aside>
  </main>
  <footer><address>autor@example.com</address></footer>
</body>`

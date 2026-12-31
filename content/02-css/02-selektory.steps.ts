import { cssScenario } from "@/lib/scenario/css"

const base = `@layer base {
  *, ::before, ::after { box-sizing: border-box; }
  body { margin: 0; padding: 8px 12px; color: #111; font: 14px/1.4 system-ui, sans-serif; }
  .stlpce { display: flex; gap: 24px; align-items: flex-start; }
  h2 { margin: 0 0 4px; font-size: 16px; font-weight: 700; }
  p { margin: 0 0 4px; }
  ul { margin: 0 0 4px; padding: 0 0 0 20px; list-style-type: disc; }
  ul ul { list-style-type: circle; margin: 0; }
  a { color: #1d4ed8; text-decoration: underline; }
}`

/** Dve sekcie: zoznam s vnoreným zoznamom a zoznam s atribútmi a triedami. */
const html = `<div class="stlpce">
  <section>
    <h2>Ovocie</h2>
    <p>Lorem ipsum dolor sit.</p>
    <p>Amet consectetuer.</p>
    <ul id="ovocie">
      <li class="cena">Jablko 1 €</li>
      <li>Hruška
        <ul>
          <li>zelená</li>
          <li>žltá</li>
        </ul>
      </li>
      <li id="akcia" class="cena">Slivka 2 €</li>
    </ul>
  </section>
  <section>
    <h2>Zelenina</h2>
    <p>Vel ut vestibulum.</p>
    <ul class="zoznam">
      <li data-akcia>Mrkva</li>
      <li class="vypredane">Paprika</li>
      <li data-akcia>Cibuľa</li>
      <li>Cesnak</li>
    </ul>
    <p>
      <a href="https://example.com">Web</a> ·
      <a href="#kontakt">Kontakt</a>
    </p>
  </section>
</div>`

/** Scéna lekcie 2.2: každý krok pridá jeden selektor s vlastnou vlastnosťou. */
export const selektory = cssScenario({
  html,
  base,
  overlay: "selector",
  steps: [
    {
      id: "typ",
      title: "Typ prvku",
      css: `li { color: #1e40af; }`,
      tw: { li: "text-[#1e40af]" },
      watch: { selector: "li", props: ["color"] },
      explain:
        "Selektor typu `li` vyberie všetkých 9 prvkov `li`, aj tie vo vnorenom zozname. V Tailwinde selektor nie je, triedu má každé `li` zvlášť.",
    },
    {
      id: "trieda",
      title: "Trieda",
      css: `.cena { font-weight: 700; }`,
      tw: { ".cena": "font-bold" },
      watch: { selector: ".cena", props: ["font-weight"] },
      explain:
        "`.cena` vyberie prvky s atribútom `class=\"cena\"` bez ohľadu na značku. Tu sú to 2 položky. V Tailwinde dostanú triedu `font-bold` iba ony.",
    },
    {
      id: "id",
      title: "Identifikátor",
      css: `#akcia { background-color: #fde68a; }`,
      tw: { "#akcia": "bg-[#fde68a]" },
      watch: { selector: "#akcia", props: ["background-color"] },
      explain:
        "`#akcia` vyberie prvok s `id=\"akcia\"`. Hodnota `id` má byť v dokumente jedinečná, preto je zhoda jedna. V Tailwinde je trieda priamo na tomto prvku.",
    },
    {
      id: "potomok",
      title: "Potomok",
      css: `#ovocie li { font-style: italic; }`,
      tw: { "#ovocie": "[&_li]:italic" },
      watch: { selector: "#ovocie li", props: ["font-style"] },
      explain:
        "Medzera znamená potomka na ľubovoľnej úrovni. Kurzívu má všetkých 5 `li` vnútri `#ovocie`, aj dve vnorené. V Tailwinde stačí variant `[&_li]:` na zozname, `_` zastupuje medzeru.",
    },
    {
      id: "dieta",
      title: "Priame dieťa",
      css: `#ovocie > li { border-left: 4px solid #15803d; }`,
      tw: { "#ovocie": "[&>li]:border-l-4 [&>li]:border-l-[#15803d]" },
      watch: { selector: "#ovocie > li", props: ["border-left-width"] },
      explain:
        "Znak `>` vyberie iba priame deti, preto zhody klesnú z 5 na 3. Vnorené `li` sú deťmi vnútorného `ul`, nie `#ovocie`. V Tailwinde je to variant `[&>li]:` na zozname.",
    },
    {
      id: "sused",
      title: "Susedný súrodenec",
      css: `h2 + p { color: #b91c1c; }`,
      tw: { h2: "[&+p]:text-[#b91c1c]" },
      watch: { selector: "h2 + p", props: ["color"] },
      explain:
        "`h2 + p` vyberie iba odsek, ktorý nasleduje hneď za `h2`. V každej sekcii je to jeden, spolu 2. V Tailwinde je variant `[&+p]:` na nadpise, nie na odseku.",
    },
    {
      id: "surodenci",
      title: "Všetci ďalší súrodenci",
      css: `h2 ~ p { font-weight: 700; }`,
      tw: { h2: "[&~p]:font-bold" },
      watch: { selector: "h2 ~ p", props: ["font-weight"] },
      explain:
        "`h2 ~ p` vyberie všetky odseky za `h2`, ktoré s ním majú spoločného rodiča. Zhody sú 4, k odsekom z minulého kroku pribudli tie, ktoré nestoja hneď za nadpisom. V Tailwinde je to variant `[&~p]:` na nadpise.",
    },
    {
      id: "atribut",
      title: "Atribút",
      css: `[data-akcia] { background-color: #bbf7d0; }`,
      tw: { li: "data-akcia:bg-[#bbf7d0]" },
      watch: { selector: "[data-akcia]", props: ["background-color"] },
      explain:
        "`[data-akcia]` vyberie prvky, ktoré tento atribút majú, s akoukoľvek hodnotou. Tu sú to 2 položky. V Tailwinde majú triedu s variantom `data-akcia:` všetky `li`, prejaví sa iba na týchto dvoch.",
    },
    {
      id: "atribut-zaciatok",
      title: "Začiatok hodnoty",
      css: `a[href^="https"] { color: #15803d; }`,
      tw: { a: "[&[href^='https']]:text-[#15803d]" },
      watch: { selector: 'a[href^="https"]', props: ["color"] },
      explain:
        "Zápis `^=` porovnáva začiatok hodnoty. Vyberie sa odkaz s `href`, ktorý začína na `https`, odkaz `#kontakt` nie. V Tailwinde je tá istá podmienka v hranatých zátvorkách pred triedou.",
    },
    {
      id: "neparne",
      title: "Nepárne položky",
      css: `li:nth-child(odd) { border-bottom: 2px solid #7c3aed; }`,
      tw: { li: "odd:border-b-2 odd:border-b-[#7c3aed]" },
      watch: { selector: "li:nth-child(odd)", props: ["border-bottom-width"] },
      explain:
        "`:nth-child(odd)` vyberie `li` s poradím 1, 3, 5… medzi súrodencami. Poradie sa počíta v každom zozname osobitne, spolu je zhôd 5: Jablko, Slivka, zelená, Mrkva a Cibuľa. V Tailwinde je to variant `odd:`.",
    },
    {
      id: "prve",
      title: "Prvé dieťa",
      css: `li:first-child { text-transform: uppercase; }`,
      tw: { li: "first:uppercase" },
      watch: { selector: "li:first-child", props: ["text-transform"] },
      explain:
        "`:first-child` vyberie `li`, ktoré je prvým dieťaťom svojho zoznamu. Zoznamy sú tri, preto sú tri aj zhody: Jablko, zelená a Mrkva. V Tailwinde je to variant `first:`.",
    },
    {
      id: "nie",
      title: "Negácia",
      css: `li:not(.vypredane) { list-style-type: square; }`,
      tw: { li: "not-[.vypredane]:list-[square]" },
      watch: { selector: "li:not(.vypredane)", props: ["list-style-type"] },
      explain:
        "`:not(.vypredane)` vyberie každé `li` bez triedy `vypredane`, zhôd je 8. Tie dostanú štvorcovú odrážku, „Paprika“ ostane s okrúhlou. V Tailwinde je to variant `not-[.vypredane]:`.",
    },
    {
      id: "hover",
      title: "Stav pod myšou",
      css: `a:hover { background-color: #fde68a; }`,
      tw: { a: "hover:bg-[#fde68a]" },
      changes: [
        {
          selector: "a:hover",
          prop: "background-color",
          before: "transparent",
          after: "#fde68a",
        },
      ],
      explain:
        "`:hover` platí iba, kým je myš nad prvkom, preto strom ukazuje 0 zhôd. Prejdi myšou nad odkaz v náhľade a dostane žlté pozadie. V Tailwinde je to variant `hover:`.",
    },
  ],
})

/** Otázky záverečného kvízu. */
export const kviz = [
  {
    question: "Ktoré prvky vyberie `div > p`?",
    options: [
      "Všetky `p` kdekoľvek vnútri `div`",
      "Iba `p`, ktoré sú priamymi deťmi `div`",
      "`div` aj `p`",
      "Prvé `p` za `div`",
    ],
    answer: 1,
    explain: "`>` vyžaduje, aby bol `div` rodičom odseku.",
  },
  {
    question: "Čo vyberie `h2 + p`?",
    options: [
      "Všetky odseky za `h2`",
      "Odsek hneď za `h2`",
      "Odsek vnútri `h2`",
    ],
    answer: 1,
    explain: "`+` je susedný súrodenec, `~` by vybral všetkých nasledujúcich.",
  },
  {
    question: "Ktorý selektor vyberie odkazy s adresou začínajúcou `https`?",
    options: [
      '`a[href="https"]`',
      '`a[href$="https"]`',
      '`a[href^="https"]`',
      "`a.https`",
    ],
    answer: 2,
    explain: "`^=` porovnáva začiatok hodnoty, `$=` koniec.",
  },
  {
    question: "Čo vyberie `h1, h2`?",
    options: [
      "`h2` vnútri `h1`",
      "Všetky `h1` aj všetky `h2`",
      "`h1` vnútri `h2`",
    ],
    answer: 1,
    explain: "Čiarka je zoznam selektorov. `h2` vnútri `h1` by vybral zápis `h1 h2`.",
  },
  {
    question: "Čo robí selektor `*`?",
    options: [
      "Vyberie všetky prvky",
      "Vyberie prvky s triedou",
      "Vyberie iba `body`",
    ],
    answer: 0,
    explain: "Univerzálny selektor zodpovedá každému prvku.",
  },
]

export const tahak = `/* základ */
p { }                   /* všetky odseky */
.cena { }               /* prvky s class="cena" */
#akcia { }              /* jeden prvok s id="akcia" */
* { }                   /* všetky prvky stránky */
h1, h2 { }              /* všetky h1 aj všetky h2 */

/* vzťahy medzi prvkami */
ul li { }               /* každé li vnútri ul, aj vnorené */
ul > li { }             /* iba li priamo v ul */
h2 + p { }              /* iba p hneď za h2 */
h2 ~ p { }              /* všetky p za h2 s rovnakým rodičom */

/* atribúty */
[data-akcia] { }        /* prvky, ktoré majú tento atribút */
a[href^="https"] { }    /* odkazy, ktorých adresa začína na https */

/* poloha a stav */
li:nth-child(odd) { }   /* 1., 3., 5. položka zoznamu */
li:first-child { }      /* prvá položka zoznamu */
li:not(.vypredane) { }  /* položky bez triedy vypredane */
a:hover { }             /* odkaz, kým je nad ním myš */

/* časť prvku */
p::first-line { }       /* iba prvý riadok odseku */`

import { cssScenario } from "@/lib/scenario/css"

/** Odkaz na pôvodnú ukážku prof. Žákovej. */
export const povodnaUkazka =
  "https://webte1.fei.stuba.sk/~zakova/ukazky/tabulka.html"

/**
 * Východiskový vzhľad surovej tabuľky: okraje buniek a medzery ako v prehliadači
 * bez CSS. Je vo vrstve `base`, aby ho prebili pravidlá krokov aj Tailwind utility.
 */
const base = `@layer base {
  *, ::before, ::after { box-sizing: border-box; }
  body { margin: 0; padding: 12px 8px 8px 28px; color: #000; font: 16px/1.5 system-ui, sans-serif; }
  body table { border-collapse: separate; border-spacing: 2px; }
  body th, body td { border: 1px solid gray; padding: 1px; }
}`

/** Dáta z pôvodnej ukážky: tovar, cena, množstvo, spolu, medzisúčet, zľava 5 % a výsledná cena. */
const html = `<table>
  <tbody>
    <tr><th>Tovar</th><th>Cena</th><th>Množstvo</th><th>Spolu</th></tr>
    <tr><td>Domáca pekáreň ETA</td><td>72.00 EUR</td><td>1</td><td>72.00 EUR</td></tr>
    <tr><td>Alkoholtester</td><td>33.00 EUR</td><td>3</td><td>99.00 EUR</td></tr>
    <tr><td>Vysávač do auta Black&Decker</td><td>43.00 EUR</td><td>2</td><td>86.00 EUR</td></tr>
    <tr><td colspan="3">Medzisúčet</td><td>257.00 EUR</td></tr>
    <tr><td colspan="3">Zľava 5%</td><td>-12.85 EUR</td></tr>
    <tr><td colspan="3">Výsledná cena</td><td>244.15 EUR</td></tr>
  </tbody>
</table>`

/** Scenár lekcie 2.7: 11 pravidiel pôvodnej ukážky, jedno pravidlo na krok. */
export const tabulka = cssScenario({
  html,
  base,
  overlay: "nth",
  steps: [
    {
      id: "sirka",
      title: "Šírka a zlúčené okraje",
      css: `table { width: 600px; border-collapse: collapse; }`,
      tw: { table: "w-[600px] border-collapse" },
      watch: { selector: "table", props: ["width", "border-collapse"] },
      explain:
        "`width` nastaví šírku tabuľky na 600 px. `border-collapse: collapse` zlúči okraje susedných buniek do jednej čiary, takže zmizne medzera medzi bunkami.",
    },
    {
      id: "bez-okrajov",
      title: "Bez okrajov buniek",
      css: `th, td { border: none; }`,
      tw: { th: "border-none", td: "border-none" },
      watch: { selector: "td", props: ["border-style", "border-width"] },
      explain:
        "`border: none` odstráni okraj každej bunky `th` aj `td`. Ostane iba text v zarovnaných stĺpcoch.",
    },
    {
      id: "hlavicka",
      title: "Hlavička",
      css: `th { background-color: #000; color: #fff; }`,
      tw: { th: "bg-black text-white" },
      watch: { selector: "th", props: ["background-color", "color"] },
      explain:
        "Selektor `th` vyberie iba bunky hlavičky, teda prvý riadok. Dostanú čierne pozadie a biele písmo.",
    },
    {
      id: "parne",
      title: "Párne riadky",
      css: `tr:nth-of-type(even) { background-color: #F3F3F3; }`,
      tw: { tr: "even:bg-[#F3F3F3]" },
      watch: { selector: "tr", props: ["background-color"] },
      math: "even = 2n → n = 1, 2, 3 → riadky 2, 4, 6",
      explain:
        "`even` je vzorec `2n`: vyberie riadky s poradím 2, 4 a 6 medzi súrodencami `tr`. Dostanú svetlosivé pozadie.",
    },
    {
      id: "neparne",
      title: "Nepárne riadky",
      css: `tr:nth-of-type(odd) { background-color: #ddd; }`,
      tw: { tr: "odd:bg-[#ddd]" },
      watch: { selector: "tr", props: ["background-color"] },
      math: "odd = 2n+1 → n = 0, 1, 2, 3 → riadky 1, 3, 5, 7",
      explain:
        "`odd` je vzorec `2n+1`: vyberie riadky 1, 3, 5 a 7. Pozadie prvého riadku zakrývajú čierne bunky `th`.",
    },
    {
      id: "pravy-text",
      title: "Čísla vpravo",
      css: `td:nth-child(n+2) { text-align: right; }`,
      tw: { table: "[&_td:nth-child(n+2)]:text-right" },
      watch: { selector: "td", props: ["text-align"] },
      math: "n+2: n = 0, 1, 2 → bunky 2, 3, 4",
      explain:
        "`n+2` vyberie bunky s poradím 2, 3, 4 a ďalej, teda všetky okrem prvej. V riadkoch s `colspan` je druhou bunkou suma.",
      predict: {
        question: "Ktoré bunky vyberie td:nth-child(n+2)?",
        options: [
          "Iba bunky druhého stĺpca",
          "V každom riadku všetky bunky od druhej ďalej",
          "Všetky bunky okrem prvého riadku",
        ],
        answer: 1,
      },
    },
    {
      id: "posledny-riadok",
      title: "Posledný riadok tučne",
      css: `tr:last-child { font-weight: bold; }`,
      tw: { tr: "last:font-bold" },
      watch: { selector: "tr", props: ["font-weight"] },
      math: ":last-child = posledný zo súrodencov",
      explain:
        "`:last-child` vyberie riadok, ktorý je v tabuľke posledný. Hrúbka písma sa zdedí do všetkých jeho buniek.",
    },
    {
      id: "posledny-stlpec",
      title: "Posledný stĺpec tučne",
      css: `td:last-child { font-weight: bold; }`,
      tw: { td: "last:font-bold" },
      watch: { selector: "td", props: ["font-weight"] },
      explain:
        "`td:last-child` vyberie poslednú bunku každého riadku. Posledná bunka posledného riadku už tučná bola, preto sa jej hodnota nezmení.",
    },
    {
      id: "vysledna-cena",
      title: "Výsledná cena väčším písmom",
      css: `tr:last-child td:last-child { font-size: 24px; }`,
      tw: { table: "[&_tr:last-child_td:last-child]:text-[24px]" },
      watch: { selector: "td", props: ["font-size"] },
      explain:
        "Obe podmienky platia naraz: bunka je posledná v riadku a riadok je posledný v tabuľke. Vyberie sa preto jediná bunka s výslednou cenou.",
    },
    {
      id: "druhy-od-konca",
      title: "Druhý riadok od konca",
      css: `tr:nth-last-child(2) { color: blue; }`,
      tw: { tr: "nth-last-2:text-[#0000ff]" },
      watch: { selector: "tr", props: ["color"] },
      math: "nth-last-child(2): počíta sa od konca → riadok 6 z 7",
      explain:
        "`nth-last-child` čísluje súrodencov od konca, takže `2` je predposledný riadok („Zľava 5 %“). Jeho text je modrý.",
    },
    {
      id: "posledne-tri",
      title: "Posledné tri riadky",
      css: `tr:nth-last-child(-n+3) td { text-align: right; }`,
      tw: { table: "[&_tr:nth-last-child(-n+3)_td]:text-right" },
      watch: { selector: "td", props: ["text-align"] },
      math: "-n+3: n = 0, 1, 2 → od konca 3, 2, 1 → posledné tri riadky",
      explain:
        "`-n+3` dáva poradia 3, 2, 1, preto vyberie posledné tri riadky. Ich prvé bunky (popisky) sa zarovnajú doprava k sumám.",
      predict: {
        question: "Ktoré riadky vyberie tr:nth-last-child(-n+3)?",
        options: [
          "Prvé tri riadky",
          "Posledné tri riadky",
          "Každý tretí riadok",
        ],
        answer: 1,
      },
    },
  ],
})

/** Finálne CSS všetkých 11 krokov (ťahák). Zhodu so scenárom overuje test. */
export const finalCss = `table { width: 600px; border-collapse: collapse; }
th, td { border: none; }
th { background-color: #000; color: #fff; }
tr:nth-of-type(even) { background-color: #F3F3F3; }
tr:nth-of-type(odd) { background-color: #ddd; }
td:nth-child(n+2) { text-align: right; }
tr:last-child { font-weight: bold; }
td:last-child { font-weight: bold; }
tr:last-child td:last-child { font-size: 24px; }
tr:nth-last-child(2) { color: blue; }
tr:nth-last-child(-n+3) td { text-align: right; }`

/** Otázky záverečného kvízu (zápis s kódom v apostrofoch). */
const kvizSurovy = [
  {
    question:
      "Ktoré riadky vyberie `tr:nth-of-type(odd)` v tabuľke so 7 riadkami?",
    options: ["1, 3, 5, 7", "2, 4, 6", "Iba prvý riadok", "Každý tretí riadok"],
    answer: 0,
    explain: "`odd` je `2n+1`, teda poradia 1, 3, 5 a 7.",
  },
  {
    question: "Čo vyberie `tr:nth-last-child(-n+3)`?",
    options: [
      "Prvé tri riadky",
      "Posledné tri riadky",
      "Každý tretí riadok od konca",
      "Všetky riadky okrem posledných troch",
    ],
    answer: 1,
    explain:
      "Poradia od konca sú 3, 2 a 1 (n = 0, 1, 2), teda tri posledné riadky.",
  },
  {
    question: "Koľko buniek riadka so štyrmi `td` vyberie `td:nth-child(n+2)`?",
    options: ["1", "3", "4", "0"],
    answer: 1,
    explain: "Poradia 2, 3 a 4 vyhovujú, prvá bunka nie.",
  },
  {
    question: "Prečo `tr:last-child td:last-child` vyberie iba jednu bunku?",
    options: [
      "`:last-child` sa dá použiť iba raz na stránke",
      "Bunka musí byť posledná v riadku a riadok posledný v tabuľke",
      "Použije sa iba druhý selektor",
      "`td` nemôže mať `:last-child`",
    ],
    answer: 1,
    explain: "Medzi riadkami sa vyberie posledný a v ňom posledná bunka.",
  },
  {
    question:
      "Ktorý Tailwind zápis zodpovedá `td:nth-child(n+2) { text-align: right }`?",
    options: [
      "`nth-2:text-right` na `td`",
      "`[&_td:nth-child(n+2)]:text-right` na `table`",
      "`text-right-n+2` na `td`",
      "`even:text-right` na `td`",
    ],
    answer: 1,
    explain:
      "Arbitrárny variant vloží selektor za triedu rodiča, preto sa píše na `table`.",
  },
]

const bezKodu = (t: string) => t.replaceAll("`", "")

/** Kvíz zobrazuje obyčajný text, preto sa spätné apostrofy z kódu odstránia. */
export const kviz = kvizSurovy.map((q) => ({
  question: bezKodu(q.question),
  options: q.options.map(bezKodu),
  answer: q.answer,
  explain: bezKodu(q.explain),
}))

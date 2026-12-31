import { cssScenario } from "@/lib/scenario/css"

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
        "`width` dá tabuľke 600 px, bez neho je široká iba podľa obsahu. `border-collapse: collapse` spojí okraje susedných buniek do jednej čiary, takže medzi bunkami zmizne medzera.\n\nTailwind: `w-[600px]` je šírka, `border-collapse` má rovnaký názov ako v CSS.",
    },
    {
      id: "bez-okrajov",
      title: "Bez okrajov buniek",
      css: `th, td { border: none; }`,
      tw: { th: "border-none", td: "border-none" },
      watch: { selector: "td", props: ["border-style", "border-width"] },
      explain:
        "Mriežka odvádza pozornosť od čísel. `border: none` ju zruší v bunkách `th` aj `td`, riadky neskôr odlíši pozadie.\n\nTailwind: triedu `border-none` musí mať každá bunka, CSS stačí jedno pravidlo.",
    },
    {
      id: "hlavicka",
      title: "Hlavička",
      css: `th { background-color: #000; color: #fff; }`,
      tw: { th: "bg-black text-white" },
      watch: { selector: "th", props: ["background-color", "color"] },
      explain:
        "`th` vyberie iba bunky hlavičky. Čierne pozadie a biele písmo ju oddelia od údajov.\n\nTailwind: `bg-black` a `text-white` sú hotové farby.",
    },
    {
      id: "parne",
      title: "Párne riadky",
      css: `tr:nth-of-type(even) { background-color: #F3F3F3; }`,
      tw: { tr: "even:bg-[#F3F3F3]" },
      watch: { selector: "tr", props: ["background-color"] },
      math: "even = 2n: n = 1, 2, 3 → riadky 2, 4, 6",
      explain:
        "Striedavé pozadie pomáha oku udržať sa v riadku. `even` je vzorec `2n`. Pre `n = 0` vyjde 0 a taký riadok neexistuje, preto je prvý riadok 2.\n\nTailwind: predpona `even:` platí pre párne poradie.",
    },
    {
      id: "neparne",
      title: "Nepárne riadky",
      css: `tr:nth-of-type(odd) { background-color: #ddd; }`,
      tw: { tr: "odd:bg-[#ddd]" },
      watch: { selector: "tr", props: ["background-color"] },
      math: "odd = 2n+1: n = 0, 1, 2, 3 → riadky 1, 3, 5, 7",
      explain:
        "`odd` je vzorec `2n+1`, pre `n = 0` vyjde prvý riadok. Aj ten dostane sivé pozadie, ale nevidno ho, lebo ho zakrývajú čierne bunky `th`.\n\nTailwind: predpona `odd:` platí pre nepárne poradie.",
    },
    {
      id: "pravy-text",
      title: "Čísla vpravo",
      css: `td:nth-child(n+2) { text-align: right; }`,
      tw: { table: "[&_td:nth-child(n+2)]:text-right" },
      watch: { selector: "td", props: ["text-align"] },
      math: "n+2: n = 0, 1, 2 → bunky 2, 3, 4",
      explain:
        "Čísla zarovnané vpravo majú jednotky pod sebou a ľahšie sa porovnávajú. `n+2` znamená „od druhej bunky ďalej“, názov tovaru ostane vľavo. V riadkoch s `colspan` je druhou bunkou suma.\n\nTailwind: `[&_td:nth-child(n+2)]:` je vlastný selektor v zátvorkách. `&` je prvok s triedou, tu `table`, a `_` je medzera.",
    },
    {
      id: "posledny-riadok",
      title: "Posledný riadok tučne",
      css: `tr:last-child { font-weight: bold; }`,
      tw: { tr: "last:font-bold" },
      watch: { selector: "tr", props: ["font-weight"] },
      explain:
        "Výsledná cena je najdôležitejší riadok, preto je tučná. `:last-child` ho nájde, aj keď do tabuľky pribudne tovar. Pravidlo má `tr`, bunky hrúbku zdedia.\n\nTailwind: predpona `last:` je `:last-child`.",
    },
    {
      id: "posledny-stlpec",
      title: "Posledný stĺpec tučne",
      css: `td:last-child { font-weight: bold; }`,
      tw: { td: "last:font-bold" },
      watch: { selector: "td", props: ["font-weight"] },
      explain:
        "`td:last-child` vyberie poslednú bunku každého riadku, teda sumy. Zmení sa ich iba 5 zo 6, posledná bola tučná už z predošlého kroku.\n\nTailwind: rovnaká predpona `last:`, teraz na `td`.",
    },
    {
      id: "vysledna-cena",
      title: "Výsledná cena väčším písmom",
      css: `tr:last-child td:last-child { font-size: 24px; }`,
      tw: { table: "[&_tr:last-child_td:last-child]:text-[24px]" },
      watch: { selector: "td", props: ["font-size"] },
      explain:
        "Medzera v selektore znamená „vnútri“: posledná bunka v poslednom riadku. Obe podmienky spĺňa jediná bunka, výsledná cena.\n\nTailwind: selektor s dvoma prvkami sa zapíše na `table` ako `[&_tr:last-child_td:last-child]:`.",
    },
    {
      id: "druhy-od-konca",
      title: "Druhý riadok od konca",
      css: `tr:nth-last-child(2) { color: blue; }`,
      tw: { tr: "nth-last-2:text-[#0000ff]" },
      watch: { selector: "tr", props: ["color"] },
      explain:
        "`nth-last-child` čísluje od konca, `2` je teda predposledný riadok, zľava. Modrá ju odlíši od súm. Farbu má `tr` a bunky ju zdedia.\n\nTailwind: `nth-last-2:` je `:nth-last-child(2)`.",
    },
    {
      id: "posledne-tri",
      title: "Posledné tri riadky",
      css: `tr:nth-last-child(-n+3) td { text-align: right; }`,
      tw: { table: "[&_tr:nth-last-child(-n+3)_td]:text-right" },
      watch: { selector: "td", props: ["text-align"] },
      math: "-n+3: n = 0, 1, 2 → od konca 3, 2, 1 → posledné tri riadky",
      explain:
        "`-n+3` dá od konca poradia 3, 2 a 1, teda posledné tri riadky. Zmenia sa iba ich popisky, posunú sa k sumám. Sumy sú vpravo už od kroku 6.\n\nTailwind: opäť vlastný selektor na `table`, je dlhší než samotné CSS.",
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

/** Otázky záverečného kvízu. */
export const kviz = [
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

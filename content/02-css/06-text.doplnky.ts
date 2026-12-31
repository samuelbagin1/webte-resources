export const fontFace = `@font-face {
  font-family: "Moje";
  src: url("moje.woff2") format("woff2");
  font-display: swap; /* kým sa písmo načíta, text sa ukáže náhradným */
}
body { font-family: "Moje", system-ui, sans-serif; }`

export const kviz = [
  {
    question: "Čo znamená `line-height: 1.5`?",
    options: ["1,5 px", "1,5-násobok veľkosti písma", "Medzera 1,5 riadka"],
    answer: 1,
  },
  {
    question: "Od ktorej veľkosti sa odvíja `1rem`?",
    options: ["Od rodiča", "Od koreňového prvku `html`", "Od okna"],
    answer: 1,
  },
  {
    question:
      "Pravidlo `a:link` je v kóde až za `a:hover`. Akú farbu má nenavštívený odkaz pod myšou?",
    options: ["Z `a:hover`", "Z `a:link`"],
    answer: 1,
    explain: "Obe majú `(0,1,1)`, vyhráva neskoršie pravidlo.",
  },
  {
    question: "Koreň má 16 px, rodič 20 px. Koľko je `font-size: 1.5em`?",
    options: ["24 px", "30 px", "20 px"],
    answer: 1,
    explain: "`em` násobí písmo rodiča: 1,5 × 20 = 30 px. Pri `1.5rem` by to bolo 24 px.",
  },
]

export const tahak = `.clanok { font-family: system-ui, sans-serif; line-height: 1.6; }
p { max-width: 65ch; margin: 0 0 1rem; }
/* poradie stavov odkazu: L-V-F-H-A */
a:link { } a:visited { } a:focus-visible { } a:hover { } a:active { }
/* px: pevné, rem: podľa html, em: podľa rodiča */
h1 { font-size: 2rem; }`

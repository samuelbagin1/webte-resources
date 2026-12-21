import { cssPlayground } from "@/lib/scenario/playground"

/** Ihrisko: `px` a `rem` pri zmene základnej veľkosti písma. */
export const jednotky = cssPlayground({
  html: `<p class="px">Text s veľkosťou v px</p>
<p class="rem">Text s veľkosťou v rem</p>`,
  base: `@layer base {
  body { margin: 0; padding: 12px; color: #111827; font-family: system-ui, sans-serif; }
}`,
  css: `html { font-size: 16px; }
.px { font-size: 16px; }
.rem { font-size: 1rem; }`,
  watch: { selector: ".rem", props: ["font-size"] },
  controls: [
    {
      type: "slider",
      selector: "html",
      prop: "font-size",
      label: "veľkosť písma koreňa",
      min: 12,
      max: 32,
    },
  ],
})

export const fontFace = `@font-face {
  font-family: "Moje";
  src: url("moje.woff2") format("woff2");
  font-display: swap; /* kým sa písmo načíta, text sa ukáže náhradným */
}
body { font-family: "Moje", system-ui, sans-serif; }`

export const kviz = [
  {
    question: "Čo znamená `line-height: 1.5`?",
    options: ["1.5 px", "1.5-násobok veľkosti písma", "1.5 riadka medzera"],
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
    question: "Čo urobí `overflow-x: auto` na `pre`?",
    options: [
      "Zalomí dlhé riadky",
      "Pri presahu pridá vodorovný posuvník",
      "Skryje presah",
    ],
    answer: 1,
  },
]

export const tahak = `.clanok { font-family: system-ui, sans-serif; line-height: 1.6; }
p { max-width: 65ch; margin: 0 0 1rem; }
/* poradie stavov odkazu: L-V-F-H-A */
a:link { } a:visited { } a:focus-visible { } a:hover { } a:active { }
pre { overflow-x: auto; }`

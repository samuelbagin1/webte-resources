import { cssScenario } from "@/lib/scenario/css"

const base = `@layer base {
  *, ::before, ::after { box-sizing: border-box; }
  body { margin: 0; padding: 16px; color: #4b5563; font: 16px/1.5 system-ui, sans-serif; }
  :root h1 { margin: 0 0 8px; font-size: 28px; font-weight: 700; }
}`

const h1Color = { selector: "h1", props: ["color"] }

/** Scéna A: kto vyhrá o farbu nadpisu. */
export const nadpis = cssScenario({
  html: `<h1 id="header" class="title nadpis">Nadpis stránky</h1>`,
  base,
  overlay: "specificity",
  watch: h1Color,
  steps: [
    {
      id: "prvok",
      title: "Selektor prvku",
      css: `h1 { color: black; }`,
      explain:
        "`h1` je selektor prvku so špecificitou `(0,0,1)`. Je to jediná deklarácia farby, preto platí.",
    },
    {
      id: "trieda",
      title: "Trieda",
      css: `.title { color: crimson; }`,
      predict: {
        question: "Akú farbu bude mať nadpis po `.title { color: crimson; }`?",
        options: ["Čiernu", "Karmínovú", "Sivú"],
        answer: 1,
      },
      explain:
        "Trieda má `(0,1,0)`, prvok `(0,0,1)`. Vyhráva vyššia špecificita, preto je nadpis karmínový.",
    },
    {
      id: "remiza",
      title: "Remíza",
      css: `.nadpis { color: teal; }`,
      predict: {
        question:
          "Obe triedy majú `(0,1,0)`. Ktorá farba platí po `.nadpis { color: teal; }`?",
        options: ["Karmínová z `.title`", "Tyrkysová z `.nadpis`"],
        answer: 1,
      },
      explain:
        "Pri rovnakej špecificite vyhráva pravidlo, ktoré je v kóde neskôr. Poradie tried v atribúte `class` na tom nič nemení.",
    },
    {
      id: "id",
      title: "ID",
      css: `#header { color: blue; }`,
      explain:
        "ID má `(1,0,0)`. Stĺpce sa porovnávajú zľava, preto jedno ID prebije ľubovoľný počet tried.",
    },
    {
      id: "inline",
      title: "Inline štýl",
      attrs: { h1: { style: "color: green" } },
      watch: h1Color,
      explain:
        "Deklarácia v atribúte `style` je silnejšia než každý selektor v štýlovom hárku.",
    },
    {
      id: "important",
      title: "!important",
      css: `body h1 { color: purple !important; }`,
      explain:
        "`!important` prebije aj inline štýl, hoci `body h1` má iba `(0,0,2)`. Ďalšie prepisovanie potom vyžaduje ďalšie `!important`.",
    },
  ],
})

/** Scéna B: `:where`, `:is`, `*` a kombinátory. */
export const nula = cssScenario({
  html: `<article class="clanok">
  <h2 id="nadpis" class="title">Nadpis článku</h2>
  <p>Prvý odsek článku.</p>
</article>`,
  base: `@layer base {
  *, ::before, ::after { box-sizing: border-box; }
  body { margin: 0; padding: 16px; color: #111827; font: 16px/1.5 system-ui, sans-serif; }
  :root h2 { margin: 0 0 8px; font-size: 22px; font-weight: 700; }
  :root p { margin: 0; }
}`,
  overlay: "specificity",
  watch: { selector: "h2", props: ["color"] },
  steps: [
    {
      id: "where",
      title: ":where má nulu",
      css: `:where(#nadpis.title) { color: crimson; }`,
      explain:
        "`:where()` má vždy špecificitu `(0,0,0)`, aj keď je v zátvorke ID a trieda. Nadpis je karmínový, lebo iné pravidlo o farbu nesúťaží.",
    },
    {
      id: "prvok",
      title: "Prvok prebije :where",
      css: `h2 { color: teal; }`,
      predict: {
        question:
          "Prvé pravidlo obsahuje ID aj triedu. Vyhrá nad `h2 { color: teal; }`?",
        options: ["Áno, má ID", "Nie, `:where` má nulu"],
        answer: 1,
      },
      explain: "`h2` má `(0,0,1)` a to je viac než `(0,0,0)` z `:where()`.",
    },
    {
      id: "hviezdicka",
      title: "Univerzálny selektor",
      css: `* { color: dimgray; }`,
      watch: { selector: "p", props: ["color"] },
      explain:
        "`*` má `(0,0,0)`. Odsek zosivel, lebo nemá iné pravidlo, nadpis drží farbu z `h2`.",
    },
    {
      id: "is",
      title: ":is berie najsilnejší argument",
      css: `:is(h2, #nadpis) { color: blue; }`,
      explain:
        "`:is()` preberá špecificitu najsilnejšieho argumentu, tu `#nadpis`, teda `(1,0,0)`. Platí to aj pre prvky, ktoré zhodu našli cez `h2`.",
    },
    {
      id: "kombinatory",
      title: "Kombinátory nepridávajú nič",
      css: `article > h2 + p { color: maroon; }`,
      watch: { selector: "p", props: ["color"] },
      explain:
        "`>` a `+` nepridávajú nič, počítajú sa iba tri prvky: `(0,0,3)`. To je viac než `(0,0,0)` z `*`.",
    },
  ],
})

/** Dve pravidlá s rovnakou špecificitou na zmenu poradia. */
export const poradie = [
  { selector: ".title", value: "crimson" },
  { selector: ".nadpis", value: "teal" },
]

/** Kolá hry „Ktoré vyhrá?“. */
export const kola = [
  { a: ".menu a", b: "nav ul li a" },
  { a: "#menu a", b: ".menu .polozka a.aktivny" },
  { a: "a:hover", b: "a.odkaz" },
  { a: ":where(#menu) a", b: "a" },
  { a: "ul li:first-child", b: "ul li" },
]

/** Dve utility rovnakej vlastnosti v opačnom poradí v `class`. */
export const utility = `<p class="text-blue-700 text-red-700">Modrá, potom červená</p>
<p class="text-red-700 text-blue-700">Červená, potom modrá</p>`

export const kviz = [
  {
    question: "Aká je špecificita `#menu li.aktivny a`?",
    options: ["`(1,1,2)`", "`(1,2,1)`", "`(0,1,3)`"],
    answer: 0,
    explain: "Jedno ID, jedna trieda a dva prvky (`li`, `a`).",
  },
  {
    question: "Čo vyhrá: `.a.b.c` alebo `#x`?",
    options: ["`.a.b.c`", "`#x`"],
    answer: 1,
    explain: "`(1,0,0)` je viac než `(0,3,0)`, stĺpec ID sa porovnáva prvý.",
  },
  {
    question: "Kedy rozhoduje poradie v kóde?",
    options: [
      "Vždy",
      "Iba pri rovnakej špecificite a dôležitosti",
      "Nikdy",
    ],
    answer: 1,
    explain: "Neskoršie pravidlo vyhráva iba pri remíze.",
  },
  {
    question: "Akú špecificitu má `:where(#x) .y`?",
    options: ["`(1,1,0)`", "`(0,1,0)`", "`(0,0,0)`"],
    answer: 1,
    explain: "`:where()` sa nepočíta, ostáva iba trieda `.y`.",
  },
]

export const tahak = `/* (ID, trieda, prvok), porovnáva sa zľava */
h1 { }          /* (0,0,1) */
.title { }      /* (0,1,0) */
#header { }     /* (1,0,0) */
/* style="..." prebije selektory, !important prebije aj style */
:where(#a) { }  /* (0,0,0) */
:is(p, #a) { }  /* (1,0,0) */
* { }           /* (0,0,0), kombinátory tiež nič */`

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
        "`h1` je selektor prvku so špecificitou `(0,0,1)`. Čísla sú počty ID, tried a prvkov v selektore. Je to jediná deklarácia farby, preto platí.",
    },
    {
      id: "trieda",
      title: "Trieda",
      css: `.title { color: crimson; }`,
      explain:
        "Trieda má `(0,1,0)`, prvok `(0,0,1)`. Vyhráva vyššia špecificita, preto je nadpis karmínový.",
    },
    {
      id: "remiza",
      title: "Remíza",
      css: `.nadpis { color: teal; }`,
      explain:
        "`.title` aj `.nadpis` majú `(0,1,0)`. Pri rovnakej špecificite vyhráva pravidlo, ktoré je v kóde neskôr, preto platí `teal`. Keby boli pravidlá v opačnom poradí, vyhralo by `crimson`. Poradie tried v atribúte `class` na tom nič nemení.",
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
        "Atribút `style` je v HTML priamo na prvku. Selektor nemá, preto nemá ani skóre, a prebije každý selektor v štýlovom hárku, aj ID.",
    },
    {
      id: "important",
      title: "!important",
      css: `body h1 { color: purple !important; }`,
      explain:
        "`!important` prebije aj inline štýl, hoci `body h1` má iba `(0,0,2)`. Prepísať ho potom vie iba ďalšie `!important`, preto sa mu vyhýbaj.",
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
      css: `h2 { color: teal; }
:where(#nadpis.title) { color: crimson; }`,
      explain:
        "`:where()` má vždy `(0,0,0)`, aj keď je v zátvorke ID a trieda. Prehrá preto s `h2`, ktoré má `(0,0,1)`, hoci je v kóde neskôr.",
    },
    {
      id: "is",
      title: ":is berie najsilnejší argument",
      css: `:is(h2, #nadpis) { color: blue; }`,
      explain:
        "Samotné `:is()` nepridáva nič, preberá špecificitu najsilnejšieho argumentu. Tu je to `#nadpis`, teda `(1,0,0)`. Platí to aj pre prvky, ktoré vyberie cez `h2`.",
    },
    {
      id: "hviezdicka",
      title: "* a kombinátory majú nulu",
      css: `article > h2 + p { color: maroon; }
* { color: dimgray; }`,
      watch: { selector: "p", props: ["color"] },
      explain:
        "Teraz sa porovnáva farba odseku. Znaky `>` a `+` nepridávajú nič, počítajú sa iba tri prvky: `(0,0,3)`. Univerzálny selektor `*` má `(0,0,0)`, preto prehrá, hoci je v kóde neskôr.",
    },
  ],
})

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
  {
    question: "Ktorá vlastnosť sa dedí z rodiča?",
    options: ["`color`", "`border`", "`padding`", "`width`"],
    answer: 0,
    explain: "Textové vlastnosti ako `color` a `font-*` sa dedia, box vlastnosti nie.",
  },
]

export const tahak = `/* (ID, trieda, prvok), porovnáva sa zľava */
h1 { }          /* (0,0,1) */
.title { }      /* (0,1,0) */
#header { }     /* (1,0,0) */
/* style="..." prebije selektory, !important prebije aj style */
:where(#a) { }  /* (0,0,0) */
:is(p, #a) { }  /* (1,0,0) */
* { }           /* (0,0,0), kombinátory tiež nič */
main { color: brown; }     /* color a font-* sa dedia */
aside { border: inherit; } /* vynútené dedenie */`

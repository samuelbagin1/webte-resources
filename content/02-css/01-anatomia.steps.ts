import { cssScenario } from "@/lib/scenario/css"
import { cssPlayground } from "@/lib/scenario/playground"

const base = `@layer base {
  *, ::before, ::after { box-sizing: border-box; }
  body { margin: 0; padding: 16px; color: #111; font: 16px/1.5 system-ui, sans-serif; }
  h1 { margin: 0 0 8px; font-size: 24px; line-height: 32px; font-weight: 700; }
  p { margin: 0 0 8px; }
}`

const html = `<h1>Nadpis stránky</h1>
<p>Prvý odsek s textom.</p>
<p>Druhý odsek s textom.</p>
<p class="poznamka">Poznámka pod textom.</p>`

/** Časti pravidla pre `RuleAnatomy`. */
export const deklaracie = [
  { prop: "color", value: "blue" },
  { prop: "font-size", value: "120%" },
]

/** Scéna A: pravidlo pribúda po deklaráciách. */
export const pravidlo = cssScenario({
  html,
  base,
  steps: [
    {
      id: "farba",
      title: "Selektor a farba",
      css: `p { color: blue; }`,
      tw: { p: "text-[blue]" },
      watch: { selector: "p", props: ["color"] },
      explain:
        "Selektor `p` vyberie každý prvok `p`, teda všetky tri odseky. Deklarácia `color: blue` im nastaví modrý text. V Tailwinde selektor nie je, triedu `text-[blue]` má každý odsek zvlášť.",
    },
    {
      id: "velkost",
      title: "Druhá deklarácia",
      css: `p { font-size: 120%; }`,
      tw: { p: "text-[120%]" },
      watch: { selector: "p", props: ["font-size"] },
      math: "16 px × 120 % = 19,2 px",
      explain:
        "Do toho istého pravidla pribudla deklarácia `font-size: 120%`. Percento sa počíta z veľkosti písma rodiča, preto majú odseky 19,2 px. V Tailwinde pribudla každému odseku trieda `text-[120%]`.",
    },
    {
      id: "nadpis-farba",
      title: "Pravidlo pre nadpis",
      css: `h1 { color: green; }`,
      tw: { h1: "text-[green]" },
      watch: { selector: "h1", props: ["color"] },
      explain:
        "Nové pravidlo so selektorom `h1` mení iba nadpis. Odseky ostávajú modré, lebo ich selektor `h1` nevyberá. V Tailwinde dostane triedu `text-[green]` iba nadpis.",
    },
    {
      id: "nadpis-zarovnanie",
      title: "Zarovnanie nadpisu",
      css: `h1 { text-align: center; }`,
      tw: { h1: "text-center" },
      watch: { selector: "h1", props: ["text-align"] },
      explain:
        "`text-align: center` vycentruje text vo vnútri boxu nadpisu. Box nadpisu ostáva široký cez celý riadok. Trieda `text-center` je skratka pre tú istú deklaráciu.",
    },
    {
      id: "trieda",
      title: "Selektor triedy",
      css: `.poznamka { color: darkred; }`,
      tw: { ".poznamka": "text-[darkred]" },
      watch: { selector: ".poznamka", props: ["color"] },
      explain:
        "Selektor `.poznamka` vyberie iba prvok s atribútom `class=\"poznamka\"`. Farbu mu nastavuje aj pravidlo `p`, ale selektor triedy má prednosť pred selektorom značky. V Tailwinde trieda `text-[darkred]` nahradila `text-[blue]`.",
    },
    {
      id: "pozadie",
      title: "Pozadie a vnútorný okraj",
      css: `.poznamka { background-color: lightyellow; padding: 8px 12px; }`,
      tw: { ".poznamka": "bg-[lightyellow] px-3 py-2" },
      watch: {
        selector: ".poznamka",
        props: ["background-color", "padding-top", "padding-left"],
      },
      explain:
        "Jedna deklarácia môže mať viac hodnôt. V `padding: 8px 12px` platí prvá hore a dole, druhá vľavo a vpravo. V Tailwinde sú na to dve triedy: `py-2` je 8 px, `px-3` je 12 px.",
    },
    {
      id: "zoznam",
      title: "Viac selektorov naraz",
      css: `h1, .poznamka { text-transform: uppercase; }`,
      tw: { h1: "uppercase", ".poznamka": "uppercase" },
      watch: { selector: "h1, .poznamka", props: ["text-transform"] },
      explain:
        "Čiarka oddeľuje selektory, pravidlo platí pre nadpis aj poznámku. V HTML sa text nezmenil, veľké písmená sú iba zobrazenie. V Tailwinde treba triedu `uppercase` pridať obom prvkom.",
    },
  ],
})

/** Ihrisko: vlastnosti textu a boxu odseku. Vlastnosť, ktorú pravidlo nemá, pridá ovládač. */
export const ihrisko = cssPlayground({
  html,
  base,
  css: `p { color: blue; background-color: lightyellow; font-size: 120%; padding: 8px; }`,
  toggles: true,
  explain:
    "Ovládač zmení hodnotu v pravidle `p`. Vlastnosť, ktorú pravidlo ešte nemá, doň pribudne ako nový riadok. Políčko pri riadku deklaráciu vypne.",
  controls: [
    { type: "select", selector: "p", prop: "color", label: "farba textu", options: ["blue", "green", "crimson", "black"] },
    {
      type: "select",
      selector: "p",
      prop: "background-color",
      label: "pozadie",
      options: ["lightyellow", "lightblue", "lavender", "transparent"],
    },
    { type: "slider", selector: "p", prop: "font-size", label: "veľkosť písma", min: 80, max: 200, step: 10, unit: "%" },
    { type: "slider", selector: "p", prop: "padding", label: "vnútorný okraj", min: 0, max: 32, step: 4 },
    { type: "toggle", selector: "p", prop: "text-align", label: "zarovnanie", options: ["left", "center", "right"] },
    { type: "toggle", selector: "p", prop: "font-weight", label: "hrúbka písma", options: ["400", "700"] },
    { type: "toggle", selector: "p", prop: "font-style", label: "štýl písma", options: ["normal", "italic"] },
    { type: "slider", selector: "p", prop: "border-radius", label: "zaoblenie", min: 0, max: 24, step: 4, initial: 0 },
  ],
})

/** Otázky záverečného kvízu. */
export const kviz = [
  {
    question: "Čo je v pravidle `p { color: blue; }` selektor?",
    options: ["`p`", "`color`", "`blue`", "`color: blue`"],
    answer: 0,
    explain: "Selektor stojí pred zloženými zátvorkami a vyberá prvky.",
  },
  {
    question: "Čo je v deklarácii `font-size: 120%` hodnota?",
    options: ["`font-size`", "`120%`", "`:`", "`font-size: 120%`"],
    answer: 1,
    explain: "Za dvojbodkou je hodnota, pred ňou vlastnosť.",
  },
  {
    question: "Ktorý spôsob pripojenia zdieľa CSS medzi stránkami?",
    options: ["Atribút `style`", "Značka `<style>`", "Externý súbor cez `<link>`"],
    answer: 2,
    explain: "Každá stránka pripojí ten istý súbor.",
  },
  {
    question: "Čo vyberie selektor `h1, .poznamka`?",
    options: [
      "Prvky `h1` aj prvky s triedou `poznamka`",
      "Iba `h1` s triedou `poznamka`",
      "Prvky s triedou `poznamka` vnútri `h1`",
    ],
    answer: 0,
    explain: "Čiarka oddeľuje samostatné selektory. Pravidlo platí pre každý z nich.",
  },
]

export const tahak = `/* selektor { vlastnosť: hodnota; } */
p {
  color: blue;
  font-size: 120%;
}

/* trieda a viac selektorov */
.poznamka { color: darkred; }
h1, .poznamka { text-transform: uppercase; }

/* pripojenie: atribút style, značka <style>, súbor cez <link> */`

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
      predict: {
        question: "Ktoré prvky zmenia farbu po pravidle `p { color: blue; }`?",
        options: ["Iba prvý odsek", "Všetky tri odseky", "Aj nadpis `h1`"],
        answer: 1,
      },
      explain:
        "Selektor `p` vyberie každý prvok `p`, teda všetky tri odseky. Deklarácia `color: blue` im nastaví modrý text.",
    },
    {
      id: "velkost",
      title: "Druhá deklarácia",
      css: `p { font-size: 120%; }`,
      tw: { p: "text-[120%]" },
      watch: { selector: "p", props: ["font-size"] },
      math: "16 px × 120 % = 19,2 px",
      explain:
        "Do toho istého pravidla pribudla deklarácia `font-size: 120%`. Percento sa počíta z veľkosti písma rodiča, preto majú odseky 19,2 px.",
    },
    {
      id: "nadpis-farba",
      title: "Pravidlo pre nadpis",
      css: `h1 { color: green; }`,
      tw: { h1: "text-[green]" },
      watch: { selector: "h1", props: ["color"] },
      explain:
        "Nové pravidlo so selektorom `h1` mení iba nadpis. Odseky ostávajú modré, lebo ich selektor `h1` nevyberá.",
    },
    {
      id: "nadpis-zarovnanie",
      title: "Zarovnanie nadpisu",
      css: `h1 { text-align: center; }`,
      tw: { h1: "text-center" },
      watch: { selector: "h1", props: ["text-align"] },
      explain:
        "`text-align: center` vycentruje text vo vnútri boxu nadpisu. Box nadpisu ostáva široký cez celý riadok.",
    },
  ],
})

/** Scéna o bodkočiarke: chybná deklarácia sa zahodí. Tailwind tento zápis nemá. */
export const chyba = cssScenario({
  html: `<h1>Nadpis stránky</h1>
<p class="chybna">Poznámka s chybou v pravidle.</p>
<p class="spravna">Poznámka so správnym pravidlom.</p>`,
  base,
  steps: [
    {
      id: "bez-bodkociarky",
      title: "Chýba bodkočiarka",
      css: `.chybna { color: green font-size: 14px; }`,
      watch: { selector: ".chybna", props: ["color", "font-size"] },
      predict: {
        question: "Čo sa stane s poznámkou, ak medzi deklaráciami chýba `;`?",
        options: [
          "Zmení sa iba farba",
          "Zmení sa iba veľkosť písma",
          "Nezmení sa nič",
        ],
        answer: 2,
      },
      explain:
        "Bez `;` prehliadač číta jednu deklaráciu `color` s hodnotou `green font-size: 14px`. Hodnota je neplatná, preto ju celú zahodí.",
    },
    {
      id: "s-bodkociarkou",
      title: "Správny zápis",
      css: `.spravna { color: green; font-size: 14px; }`,
      watch: { selector: ".spravna", props: ["color", "font-size"] },
      explain:
        "`;` ukončí deklaráciu `color`, takže prehliadač prečíta dve platné deklarácie. Druhá poznámka je zelená a má 14 px.",
    },
    {
      id: "neplatna-hodnota",
      title: "Neplatná hodnota",
      css: `.chybna { font-weight: tucne; font-style: italic; }`,
      watch: { selector: ".chybna", props: ["font-weight", "font-style"] },
      explain:
        "`tucne` nie je hodnota `font-weight`, preto prehliadač zahodí iba túto deklaráciu. `font-style: italic` za ňou platí.",
    },
    {
      id: "platna-hodnota",
      title: "Platná hodnota",
      css: `.spravna { font-weight: bold; }`,
      watch: { selector: ".spravna", props: ["font-weight"] },
      explain:
        "`bold` je platná hodnota, preto druhá poznámka dostane tučné písmo (`font-weight: 700`).",
    },
  ],
})

const nadpisHtml = `<h1>Nadpis stránky</h1>
<p>Odsek pod nadpisom.</p>`

/** Scéna C: to isté v Tailwinde. Hodnoty CSS sú tie, ktoré generuje Tailwind 4. */
export const tailwind = cssScenario({
  html: nadpisHtml,
  base: `@layer base {
  *, ::before, ::after { box-sizing: border-box; }
  body { margin: 0; padding: 16px; color: #111; font: 16px/1.5 system-ui, sans-serif; }
  h1 { margin: 0 0 8px; font-size: 16px; line-height: 24px; font-weight: 400; }
  p { margin: 0; }
}`,
  steps: [
    {
      id: "modra",
      title: "Farba textu",
      css: `h1 { color: oklch(48.8% 0.243 264.376); }`,
      tw: { h1: "text-blue-700" },
      watch: { selector: "h1", props: ["color"] },
      explain:
        "Trieda `text-blue-700` nastaví `color` na modrú z palety Tailwindu. Jej hodnota je zapísaná vo formáte `oklch()`.",
    },
    {
      id: "velke",
      title: "Veľkosť textu",
      css: `h1 { font-size: 1.5rem; line-height: 2rem; }`,
      tw: { h1: "text-2xl" },
      watch: { selector: "h1", props: ["font-size", "line-height"] },
      explain:
        "Jedna trieda `text-2xl` nastaví dve vlastnosti: `font-size` na 1,5 rem (24 px) a `line-height` na 2 rem (32 px).",
    },
    {
      id: "tucne",
      title: "Hrúbka písma",
      css: `h1 { font-weight: 700; }`,
      tw: { h1: "font-bold" },
      watch: { selector: "h1", props: ["font-weight"] },
      explain: "`font-bold` je `font-weight: 700`, teda tučné písmo.",
    },
    {
      id: "stred",
      title: "Zarovnanie na stred",
      css: `h1 { text-align: center; }`,
      tw: { h1: "text-center" },
      watch: { selector: "h1", props: ["text-align"] },
      explain: "`text-center` je `text-align: center`.",
    },
  ],
})

/** HTML pre `GeneratedCss`. */
export const nadpisSTriedami = `<h1 class="text-blue-700 text-2xl">Nadpis stránky</h1>`

/** Ihrisko: hodnoty jedného pravidla. */
export const ihrisko = cssPlayground({
  html,
  base,
  css: `p { color: blue; font-size: 120%; }`,
  toggles: true,
  controls: [
    {
      type: "select",
      selector: "p",
      prop: "color",
      options: ["blue", "green", "crimson", "black"],
    },
    {
      type: "slider",
      selector: "p",
      prop: "font-size",
      min: 80,
      max: 200,
      step: 10,
      unit: "%",
    },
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
    question:
      "Pravidlo `p { color: red font-size: 20px; }` neobsahuje `;` medzi deklaráciami. Čo sa uplatní?",
    options: ["Iba červená farba", "Iba veľkosť 20 px", "Nič z toho", "Obe deklarácie"],
    answer: 2,
    explain: "Celá deklarácia má neplatnú hodnotu, preto ju prehliadač zahodí.",
  },
  {
    question: "Ktorý spôsob pripojenia zdieľa CSS medzi stránkami?",
    options: ["Atribút `style`", "Značka `<style>`", "Externý súbor cez `<link>`"],
    answer: 2,
    explain: "Každá stránka pripojí ten istý súbor.",
  },
  {
    question: "Čo nastaví trieda `text-2xl`?",
    options: [
      "Iba `font-size`",
      "`font-size` a `line-height`",
      "Iba `font-weight`",
      "Farbu textu",
    ],
    answer: 1,
    explain: "`text-2xl` nastaví veľkosť písma aj výšku riadka.",
  },
]

export const tahak = `/* selektor { vlastnosť: hodnota; } */
p {
  color: blue;
  font-size: 120%;
}

/* pripojenie: atribút style, značka <style>, súbor cez <link> */`

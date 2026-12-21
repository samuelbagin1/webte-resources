import { cssPlayground } from "@/lib/scenario/playground"

const reset = `*, ::before, ::after { box-sizing: border-box; }
  body { margin: 0; padding: 8px; color: #111827; font: 14px/20px system-ui, sans-serif; }
  p { margin: 0; }`

/* ---------- Časová os: to isté rozloženie piatimi technikami ---------- */

const eraBase = (extra = "") => `@layer base {
  ${reset}
  .hlavicka, .navigacia, .obsah, .panel, .pata { padding: 6px 8px; }
  .hlavicka, .pata { background-color: #bfdbfe; }
  .navigacia { background-color: #e5e7eb; }
  .obsah { background-color: #f3f4f6; }
  .panel { background-color: #fde68a; }
  ${extra}
}`

const LONG =
  "Dlhší text bočného panela: zoznam súvisiacich tém, odkazy na materiály a termíny, ktoré sa zalomia do viacerých riadkov."

const longText = { label: "Dlhý text v paneli", attrs: { ".dlhy": { hidden: null } } }
const panelAttr = `<p class="dlhy" hidden>${LONG}</p>`
const viewport = {
  width: 700,
  min: 280,
  max: 900,
  height: 260,
  presets: [
    { label: "Mobil 360 px", width: 360 },
    { label: "Desktop 700 px", width: 700 },
  ],
}

export const tabulkova = cssPlayground({
  html: `<table width="100%" cellpadding="0" cellspacing="0">
  <tbody>
    <tr><td class="hlavicka" colspan="2">Hlavička</td></tr>
    <tr><td class="navigacia" colspan="2">Navigácia</td></tr>
    <tr>
      <td class="obsah" valign="top">Obsah stránky</td>
      <td class="panel" valign="top" width="200">Panel ${panelAttr}</td>
    </tr>
    <tr><td class="pata" colspan="2">Päta</td></tr>
  </tbody>
</table>`,
  base: eraBase(),
  css: `.panel { width: 200px; }`,
  switches: [longText],
  viewport,
  watch: { selector: ".obsah, .panel", props: ["width", "height"] },
})

export const absolutna = cssPlayground({
  html: `<div class="obal">
  <div class="hlavicka">Hlavička</div>
  <div class="navigacia">Navigácia</div>
  <div class="obsah">Obsah stránky</div>
  <div class="panel">Panel ${panelAttr}</div>
  <div class="pata">Päta</div>
</div>`,
  base: eraBase(),
  css: `.obal { position: relative; height: 168px; }
.hlavicka { position: absolute; top: 0; left: 0; width: 100%; }
.navigacia { position: absolute; top: 32px; left: 0; width: 100%; }
.obsah { position: absolute; top: 64px; left: 0; width: 480px; }
.panel { position: absolute; top: 64px; left: 480px; width: 200px; }
.pata { position: absolute; top: 136px; left: 0; width: 100%; }`,
  switches: [
    longText,
    { label: "Panel vľavo", css: `.obsah { left: 200px; }\n.panel { left: 0; }` },
  ],
  viewport,
  watch: { selector: ".obal, .panel", props: ["height", "left"] },
})

export const plavajuca = cssPlayground({
  html: `<div class="hlavicka">Hlavička</div>
<div class="navigacia">Navigácia</div>
<div class="stlpce">
  <div class="obsah">Obsah stránky</div>
  <div class="panel">Panel ${panelAttr}</div>
</div>
<div class="pata">Päta</div>`,
  base: eraBase(),
  css: `.obsah { float: left; width: 70%; }
.panel { float: left; width: 30%; }
.stlpce::after { content: ""; display: block; clear: both; }`,
  switches: [
    longText,
    { label: "Panel vľavo", css: `.obsah { float: right; }` },
    { label: "Bez clearfixu", css: `.stlpce::after { content: none; }` },
  ],
  viewport,
  watch: { selector: ".stlpce, .obsah, .panel", props: ["float", "height"] },
})

const semantic = `<header class="hlavicka">Hlavička</header>
<nav class="navigacia">Navigácia</nav>`

export const flexova = cssPlayground({
  html: `${semantic}
<div class="stlpce">
  <main class="obsah">Obsah stránky</main>
  <aside class="panel">Panel ${panelAttr}</aside>
</div>
<footer class="pata">Päta</footer>`,
  base: eraBase(),
  css: `.stlpce { display: flex; }
.obsah { flex: 1; }
.panel { width: 200px; }
@media (max-width: 599px) {
  .stlpce { flex-direction: column; }
  .panel { width: auto; }
}`,
  tw: {
    ".stlpce": "flex max-[600px]:flex-col",
    ".obsah": "flex-1",
    ".panel": "w-[200px] max-[600px]:w-auto",
  },
  switches: [
    longText,
    { label: "Panel vľavo", css: `.panel { order: -1; }`, tw: { ".panel": "order-[-1]" } },
  ],
  viewport,
  watch: { selector: ".obsah, .panel", props: ["order", "width", "height"] },
})

export const mriezkova = cssPlayground({
  html: `<div class="obal">
  <header class="hlavicka">Hlavička</header>
  <nav class="navigacia">Navigácia</nav>
  <main class="obsah">Obsah stránky</main>
  <aside class="panel">Panel ${panelAttr}</aside>
  <footer class="pata">Päta</footer>
</div>`,
  base: eraBase(),
  css: `.obal { display: grid; grid-template-columns: 1fr 200px; grid-template-areas: "hlavicka hlavicka" "navigacia navigacia" "obsah panel" "pata pata"; }
.hlavicka { grid-area: hlavicka; }
.navigacia { grid-area: navigacia; }
.obsah { grid-area: obsah; }
.panel { grid-area: panel; }
.pata { grid-area: pata; }
@media (max-width: 599px) {
  .obal { grid-template-columns: 1fr; grid-template-areas: "hlavicka" "navigacia" "obsah" "panel" "pata"; }
}`,
  tw: {
    ".obal":
      "grid grid-cols-[1fr_200px] [grid-template-areas:'hlavicka_hlavicka'_'navigacia_navigacia'_'obsah_panel'_'pata_pata'] max-[600px]:grid-cols-[1fr] max-[600px]:[grid-template-areas:'hlavicka'_'navigacia'_'obsah'_'panel'_'pata']",
    ".hlavicka": "[grid-area:hlavicka]",
    ".navigacia": "[grid-area:navigacia]",
    ".obsah": "[grid-area:obsah]",
    ".panel": "[grid-area:panel]",
    ".pata": "[grid-area:pata]",
  },
  switches: [
    longText,
    {
      label: "Panel vľavo",
      css: `@media (min-width: 600px) {
  .obal { grid-template-columns: 200px 1fr; grid-template-areas: "hlavicka hlavicka" "navigacia navigacia" "panel obsah" "pata pata"; }
}`,
      tw: {
        ".obal":
          "min-[600px]:grid-cols-[200px_1fr] min-[600px]:[grid-template-areas:'hlavicka_hlavicka'_'navigacia_navigacia'_'panel_obsah'_'pata_pata']",
      },
    },
  ],
  viewport,
  watch: {
    selector: ".obal, .obsah, .panel",
    props: ["grid-template-columns", "width", "height"],
  },
})

export const ery = [
  {
    id: "tabulka",
    year: "1997",
    label: "tabuľka",
    note: "Bunky tvoria stĺpce, `cellpadding` a prázdne obrázky (`spacer.gif`) robili medzery. Sémantika: slabá, čítačka môže bunky oznamovať ako dátovú tabuľku. Responzivita: žiadna, stĺpce sa pod seba nepreskupia.",
    scenario: tabulkova,
  },
  {
    id: "absolute",
    year: "2000",
    label: "position",
    note: "Každý blok má ručne vypočítané `top` a `left`. Sémantika: podľa HTML. Responzivita: žiadna, dlhší text prekryje pätu, lebo absolútny prvok nezväčšuje rodiča.",
    scenario: absolutna,
  },
  {
    id: "float",
    year: "2005",
    label: "float",
    note: "Stĺpce vznikajú plávaním a rodič potrebuje clearfix, inak má výšku 0. Sémantika: podľa HTML. Responzivita: percentuálne šírky sa zužujú, preskupenie vyžaduje ďalšie pravidlá.",
    scenario: plavajuca,
  },
  {
    id: "flex",
    year: "2015",
    label: "flexbox",
    note: "`flex` rozmiestni stĺpce v jednom smere, `order` mení poradie. Sémantika: podľa HTML. Responzivita: dobrá, na celú stránku treba vnorené kontajnery.",
    scenario: flexova,
  },
  {
    id: "grid",
    year: "2017",
    label: "grid",
    note: "Jeden rodič určí riadky aj stĺpce, `grid-template-areas` kreslí rozloženie. Sémantika: podľa HTML. Responzivita: stačí zmeniť oblasti v `@media`.",
    scenario: mriezkova,
  },
]

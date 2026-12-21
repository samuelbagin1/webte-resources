import { cssScenario } from "@/lib/scenario/css"

const reset = `*, ::before, ::after { box-sizing: border-box; }
  body { margin: 0; padding: 8px; color: #111827; font: 14px/20px system-ui, sans-serif; }
  p { margin: 0; }`

const floatBase = `@layer base {
  ${reset}
  .obal { background-color: #fef9c3; }
  .obsah { padding: 8px; background-color: #bfdbfe; }
  .panel { padding: 8px; background-color: #fbcfe8; }
  .pata { padding: 8px; background-color: #d1d5db; }
}`

/** Scéna A: float, clear a výška rodiča. */
export const floaty = cssScenario({
  html: `<div class="obal">
  <div class="obsah">Obsah<br>druhý riadok<br>tretí riadok</div>
  <div class="panel">Panel</div>
</div>
<div class="pata">Päta</div>`,
  base: floatBase,
  steps: [
    {
      id: "float",
      title: "float: left",
      css: `.obsah { float: left; width: 60%; }`,
      tw: { ".obsah": "float-left w-[60%]" },
      watch: { selector: ".obsah, .panel, .obal", props: ["float", "height"] },
      explain:
        "`float: left` vyberie obsah z bežného toku a posunie ho doľava. Box panela sa posunie hore pod neho, jeho text ho obteká a `.obal` má už iba výšku panela.",
    },
    {
      id: "druhy-float",
      title: "float: right",
      css: `.panel { float: right; width: 30%; }`,
      tw: { ".panel": "float-right w-[30%]" },
      watch: { selector: ".obal", props: ["height"] },
      predict: {
        question:
          "Obe deti `.obal` budú plávať. Aká bude výška rodiča `.obal`?",
        options: ["76 px ako vyšší stĺpec", "112 px ako súčet oboch", "0 px"],
        answer: 2,
      },
      explain:
        "Plávajúce prvky sa do výšky rodiča nezapočítavajú. `.obal` nemá iný obsah, preto má výšku 0 a jeho pozadie zmizne. Päta sa posunie hore vedľa stĺpcov.",
    },
    {
      id: "clear",
      title: "clear: both",
      css: `.pata { clear: both; }`,
      tw: { ".pata": "clear-both" },
      watch: { selector: ".pata, .obal", props: ["height", "clear"] },
      explain:
        "`clear: both` posunie pätu pod oba plávajúce stĺpce. Výška `.obal` ostáva 0.",
    },
    {
      id: "flow-root",
      title: "flow-root",
      css: `.obal { display: flow-root; }`,
      tw: { ".obal": "flow-root" },
      watch: { selector: ".obal", props: ["display", "height"] },
      explain:
        "`display: flow-root` vytvorí z rodiča samostatný blok formátovania, ktorý obklopí aj plávajúce deti. Výška `.obal` je výška vyššieho stĺpca.",
    },
  ],
})

const positionBase = `@layer base {
  ${reset}
  .menu { padding: 4px; background-color: #e5e7eb; }
  .odkaz { background-color: #bfdbfe; }
  .obal { margin-top: 8px; padding: 8px; background-color: #fef9c3; }
  .blok { padding: 4px 8px; background-color: #d1d5db; }
  .stitok { background-color: #fbcfe8; padding: 4px 8px; }
}`

/** Scéna B: inline-block a position. */
export const pozicie = cssScenario({
  html: `<div class="menu">
  <span class="odkaz">Domov</span>
  <span class="odkaz">Kurzy</span>
</div>
<div class="obal">
  <div class="blok">Prvý blok</div>
  <div class="stitok">Štítok</div>
  <div class="blok">Tretí blok</div>
</div>`,
  base: positionBase,
  steps: [
    {
      id: "sirka-inline",
      title: "width na inline",
      css: `.odkaz { width: 120px; }`,
      tw: { ".odkaz": "w-[120px]" },
      watch: { selector: ".odkaz", props: ["width"] },
      explain:
        "`span` je inline prvok a `width` sa na neho neuplatní. Vypočítaná hodnota sa zapíše, ale box ostane široký podľa textu.",
    },
    {
      id: "inline-block",
      title: "inline-block",
      css: `.odkaz { display: inline-block; }`,
      tw: { ".odkaz": "inline-block" },
      watch: { selector: ".odkaz", props: ["display", "width"] },
      explain:
        "`inline-block` ostáva v riadku, ale prijme `width`, `height` aj zvislé marginy. Medzera medzi značkami v HTML sa zobrazí ako medzera medzi boxami.",
    },
    {
      id: "relative",
      title: "relative",
      css: `.stitok { position: relative; left: 40px; top: 8px; }`,
      tw: { ".stitok": "relative left-[40px] top-[8px]" },
      watch: { selector: ".stitok", props: ["position", "left", "top"] },
      explain:
        "`position: relative` posunie iba vykreslenie prvku. Jeho pôvodné miesto v toku ostáva obsadené, preto sa tretí blok nepohne.",
    },
    {
      id: "absolute",
      title: "absolute",
      css: `.stitok { position: absolute; left: auto; right: 0; top: 0; }`,
      tw: { ".stitok": "absolute left-auto right-0 top-0" },
      watch: { selector: ".stitok, .obal", props: ["position", "height"] },
      predict: {
        question: "Žiadny predok nemá `position`. Kde skončí štítok s `top: 0; right: 0`?",
        options: [
          "V pravom hornom rohu `.obal`",
          "V pravom hornom rohu stránky (náhľadu)",
          "Na pôvodnom mieste",
        ],
        answer: 1,
      },
      explain:
        "`absolute` vyberie prvok z toku, takže rodič sa skráti. Bez pozicovaného predka sa `top` a `right` merajú od východiskového obsahového bloku stránky.",
    },
    {
      id: "predok",
      title: "Pozicovaný predok",
      css: `.obal { position: relative; }`,
      tw: { ".obal": "relative" },
      watch: { selector: ".obal", props: ["position"] },
      explain:
        "Predok s `position: relative` sa stane obsahovým blokom pre absolútne potomky. Štítok sa preto presunie do rohu `.obal`.",
    },
  ],
})

export const kviz = [
  {
    question: "Rodič obsahuje iba plávajúce prvky. Aká je jeho výška bez ďalších úprav?",
    options: ["Výška najvyššieho dieťaťa", "0 (iba padding a okraj)", "Súčet výšok detí"],
    answer: 1,
    explain: "Plávajúce prvky sú mimo bežného toku. Pomôže `display: flow-root` alebo clearfix.",
  },
  {
    question: "Čo ostane v toku po `position: absolute`?",
    options: ["Prázdne miesto v pôvodnej veľkosti", "Nič, ostatné prvky sa posunú", "Iba margin prvku"],
    answer: 1,
    explain: "Pôvodné miesto si necháva iba `position: relative` (a `sticky`).",
  },
  {
    question: "Prečo má inline-block medzi susedmi medzeru?",
    options: [
      "Má predvolený margin",
      "Biele znaky medzi značkami sa zobrazia ako medzera v riadku",
      "Padding sa pripočíta zvonka",
    ],
    answer: 1,
    explain: "Inline-block je súčasť riadka textu, preto sa medzera zo zdrojového HTML zobrazí.",
  },
  {
    question: "Ktorá technika rozmiestni hlavičku, bočný panel aj pätu v dvoch rozmeroch jedným pravidlom na rodičovi?",
    options: ["float", "flexbox", "grid"],
    answer: 2,
    explain: "Grid definuje riadky aj stĺpce naraz, flexbox rozmiestňuje v jednom smere.",
  },
]

export const tahak = `.obal { display: flow-root; }        /* obklopí floaty */
.pata { clear: both; }               /* pod floaty */
.odkaz { display: inline-block; }    /* v riadku, prijíma width */
.obal { position: relative; }        /* predok pre absolute */
.stitok { position: absolute; top: 0; right: 0; }`

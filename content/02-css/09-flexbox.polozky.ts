import { cssScenario } from "@/lib/scenario/css"

const reset = `*, ::before, ::after { box-sizing: border-box; }
  body { margin: 0; padding: 8px; color: #111827; font: 16px/24px system-ui, sans-serif; }`

const radBase = (extra = "") => `@layer base {
  ${reset}
  .lista { display: flex; gap: 8px; min-height: 90px; background-color: #f3f4f6; }
  .polozka { padding: 4px 8px; background-color: #bfdbfe; border: 1px solid #1d4ed8; }
  ${extra}
}`

/** Scéna B: zmenšovanie, zalamovanie a `margin-left: auto`. */
export const zalamovanie = cssScenario({
  html: `<div class="lista">
  <div class="polozka logo">Logo</div>
  <div class="polozka">Domov</div>
  <div class="polozka">Kurzy</div>
  <div class="polozka kontakt">Kontakt</div>
</div>`,
  base: radBase(),
  overlay: "flex",
  container: ".lista",
  viewport: { width: 400, min: 240, max: 700 },
  steps: [
    {
      id: "sirka",
      title: "width a shrink",
      css: `.polozka { width: 120px; }`,
      tw: { ".polozka": "w-[120px]" },
      width: 400,
      watch: { selector: ".polozka", props: ["width"] },
      predict: {
        question:
          "Kontajner má 384 px, štyri položky po 120 px a tri medzery po 8 px. Čo sa stane?",
        options: [
          "Pretečú von z kontajnera",
          "Zmenšia sa, aby sa zmestili",
          "Zalomia sa do druhého riadku",
        ],
        answer: 1,
      },
      math: "(384 − 3 × 8) / 4 = 90 px",
      explain:
        "Predvolený `flex-shrink: 1` položky zmenší, keď sa nezmestia. Rovnaké položky sa podelia o miesto po 90 px.",
    },
    {
      id: "shrink-0",
      title: "flex-shrink: 0",
      css: `.logo { flex-shrink: 0; }`,
      tw: { ".logo": "shrink-0" },
      width: 400,
      watch: { selector: ".polozka", props: ["width"] },
      math: "logo 120 px, zvyšok (384 − 120 − 24) / 3 = 80 px",
      explain:
        "`flex-shrink: 0` zakáže logu zmenšovanie, preto si nechá 120 px. Chýbajúce miesto si rozdelia ostatné tri položky.",
    },
    {
      id: "wrap",
      title: "flex-wrap",
      css: `.lista { flex-wrap: wrap; }`,
      tw: { ".lista": "flex-wrap" },
      width: 400,
      watch: { selector: ".polozka", props: ["width"] },
      explain:
        "`flex-wrap: wrap` presunie položku, ktorá sa nezmestí, do ďalšieho riadku. V riadku je miesto na tri položky po 120 px, preto sa už nezmenšujú.",
    },
    {
      id: "margin-auto",
      title: "margin-left: auto",
      css: `.kontakt { margin-left: auto; }`,
      tw: { ".kontakt": "ml-auto" },
      width: 600,
      watch: { selector: ".kontakt", props: ["margin-left"] },
      explain:
        "`margin-left: auto` pohltí všetko voľné miesto naľavo od položky. Kontakt sa preto odsunie k pravému okraju.",
    },
  ],
})

/** Scéna C: rozdelenie voľného miesta. */
export const rast = cssScenario({
  html: `<div class="lista">
  <div class="polozka a">A</div>
  <div class="polozka b">B</div>
  <div class="polozka c">C</div>
</div>`,
  // Bez vodorovného paddingu a okraja, aby sa šírky dali spočítať priamo.
  base: `@layer base {
  ${reset}
  .lista { display: flex; gap: 8px; min-height: 90px; background-color: #f3f4f6; }
  .polozka { padding: 4px 0; text-align: center; background-color: #bfdbfe; }
  .a { width: 60px; }
  .b { width: 100px; }
  .c { width: 140px; }
}`,
  overlay: "flex",
  container: ".lista",
  viewport: { width: 476, min: 340, max: 700 },
  steps: [
    {
      id: "grow",
      title: "flex-grow",
      css: `.polozka { flex-grow: 1; }`,
      tw: { ".polozka": "grow" },
      watch: { selector: ".polozka", props: ["width", "flex-grow"] },
      math: "voľné miesto 460 − 300 − 16 = 144; každá položka + 48 px",
      explain:
        "`flex-grow: 1` rozdelí voľné miesto rovnako a pripočíta ho k východiskovým šírkam 60, 100 a 140 px. Výsledné šírky ostávajú rozdielne.",
    },
    {
      id: "basis",
      title: "flex-basis: 0",
      css: `.polozka { flex-basis: 0; }`,
      tw: { ".polozka": "basis-0" },
      watch: { selector: ".polozka", props: ["width", "flex-basis"] },
      predict: {
        question:
          "Všetky tri majú `flex-grow: 1`. Aké budú šírky pri `flex-basis: 0`?",
        options: [
          "Nezmenia sa",
          "Všetky tri rovnaké",
          "Všetky sa zmenšia na šírku textu",
        ],
        answer: 1,
      },
      math: "(460 − 16) / 3 = 148 px",
      explain:
        "`flex-basis` nahradí `width` ako východiskovú veľkosť. Pri nule sa delí celé miesto, preto sú položky rovnaké; to isté zapíše skratka `flex: 1`.",
    },
    {
      id: "pomer",
      title: "Pomer 1 : 1 : 2",
      css: `.c { flex-grow: 2; }`,
      tw: { ".c": "grow-[2]" },
      watch: { selector: ".polozka", props: ["width", "flex-grow"] },
      math: "444 / 4 = 111; A = B = 111 px, C = 222 px",
      explain:
        "Pri nulovom `flex-basis` určuje `flex-grow` priamo pomer výsledných šírok. C dostane dva diely zo štyroch.",
    },
  ],
})

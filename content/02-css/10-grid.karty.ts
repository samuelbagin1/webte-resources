import { cssScenario } from "@/lib/scenario/css"

const reset = `*, ::before, ::after { box-sizing: border-box; }
  body { margin: 0; padding: 8px; color: #111827; font: 14px/20px system-ui, sans-serif; }
  h1, p { margin: 0; }`

/** Scéna B: kartičky bez media queries. */
export const karty = cssScenario({
  html: `<div class="karty">
  <div class="karta">Karta 1</div>
  <div class="karta">Karta 2</div>
  <div class="karta">Karta 3</div>
  <div class="karta">Karta 4</div>
  <div class="karta">Karta 5</div>
</div>`,
  base: `@layer base {
  ${reset}
  .karta { padding: 8px; border: 1px solid #1d4ed8; background-color: #dbeafe; }
}`,
  overlay: "grid",
  container: ".karty",
  viewport: { width: 360, min: 280, max: 900 },
  steps: [
    {
      id: "tri",
      title: "Tri stĺpce",
      css: `.karty { display: grid; grid-template-columns: repeat(3, 1fr); gap: 8px; }`,
      tw: { ".karty": "grid grid-cols-[repeat(3,1fr)] gap-2" },
      watch: { selector: ".karty", props: ["grid-template-columns"] },
      math: "(344 − 2 × 8) / 3 ≈ 109,3 px",
      explain:
        "`repeat(3, 1fr)` vytvorí vždy tri rovnaké stĺpce bez ohľadu na šírku. V úzkom okne sú preto kartičky stiesnené.",
    },
    {
      id: "auto-fit",
      title: "auto-fit",
      css: `.karty { grid-template-columns: repeat(auto-fit, minmax(150px, 1fr)); }`,
      tw: { ".karty": "grid-cols-[repeat(auto-fit,minmax(150px,1fr))]" },
      watch: { selector: ".karty", props: ["grid-template-columns"] },
      predict: {
        question: "Mriežka má 344 px a `gap` 8 px. Koľko stĺpcov po aspoň 150 px sa zmestí?",
        options: ["Jeden", "Dva", "Tri"],
        answer: 1,
      },
      math: "2 × 150 + 8 = 308 ≤ 344 < 3 × 150 + 16 = 466",
      explain:
        "`auto-fit` vytvorí toľko stĺpcov po aspoň 150 px, koľko sa zmestí, a zvyšok im rozdelí cez `1fr`. Posuň šírku náhľadu a počet sa zmení.",
    },
    {
      id: "cely-riadok",
      title: "Celý riadok",
      css: `.karta:first-child { grid-column: 1 / -1; }`,
      tw: { ".karty": "[&>:first-child]:[grid-column:1/-1]" },
      watch: { selector: ".karta", props: ["width"] },
      explain:
        "Čiara `-1` je posledná čiara mriežky. Prvá karta preto zaberie celý riadok pri ľubovoľnom počte stĺpcov.",
    },
    {
      id: "minimum",
      title: "Väčšie minimum",
      css: `.karty { grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); }`,
      tw: { ".karty": "grid-cols-[repeat(auto-fit,minmax(200px,1fr))]" },
      watch: { selector: ".karta", props: ["width"] },
      math: "2 × 200 + 8 = 408 > 344",
      explain:
        "Dva stĺpce po 200 px sa už do 344 px nezmestia, ostane jeden na celú šírku.",
    },
  ],
})

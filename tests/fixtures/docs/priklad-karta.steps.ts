import { cssScenario } from "@/lib/scenario/css"

export const karta = cssScenario({
  html: `<div class="karta">Položka 1</div>`,
  base: `@layer base {
  *, ::before, ::after { box-sizing: border-box; }
  body { margin: 0; padding: 16px; font: 16px/1.5 system-ui, sans-serif; }
}`,
  watch: {
    selector: ".karta",
    props: ["width", "padding", "border-width", "border-radius"],
  },
  steps: [
    {
      id: "sirka",
      title: "Šírka",
      css: `.karta { width: 240px; }`,
      tw: { ".karta": "w-[240px]" },
      explain:
        "`width` nastaví šírku boxu na 240 px, preto už box nevypĺňa celý riadok.",
    },
    {
      id: "padding",
      title: "Padding",
      css: `.karta { padding: 20px; }`,
      tw: { ".karta": "p-5" },
      math: "240 − 2 × 20 = 200 px na text",
      explain:
        "`padding` odsadí text o 20 px od každej strany. Pri `border-box` ostáva box široký 240 px.",
    },
    {
      id: "okraj",
      title: "Okraj",
      css: `.karta { border: 4px solid #71717b; }`,
      tw: { ".karta": "border-4 border-zinc-500" },
      predict: {
        question: "Aký široký bude box po pridaní okraja 4 px?",
        options: ["240 px", "244 px", "248 px"],
        answer: 0,
      },
      explain:
        "Pri `border-box` sa okraj počíta do `width`. Box ostane 240 px a na text ostane 192 px.",
    },
    {
      id: "zaoblenie",
      title: "Zaoblenie",
      css: `.karta { border-radius: 12px; }`,
      tw: { ".karta": "rounded-xl" },
      explain:
        "`border-radius` zaoblí rohy s polomerom 12 px. Rozmery boxu sa nezmenia.",
    },
  ],
})

export const kviz = [
  {
    question: "Čo sa započíta do width pri box-sizing: border-box?",
    options: ["Iba obsah", "Obsah, padding a okraj", "Aj margin"],
    answer: 1,
    explain: "Margin je mimo boxu, preto sa nezapočíta.",
  },
]

export const tahak = `.karta {
  width: 240px;
  padding: 20px;
  border: 4px solid #71717b;
  border-radius: 12px;
}`

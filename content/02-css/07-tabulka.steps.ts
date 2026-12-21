import { cssScenario } from "@/lib/scenario/css"

/** Dočasný scenár (overenie MDX → steps.ts); plná lekcia príde v ďalšej úlohe. */
export const tabulka = cssScenario({
  html: `<table class="tabulka">\n  <tr><th>Meno</th><th>Body</th></tr>\n  <tr><td>Anna</td><td>12</td></tr>\n</table>`,
  watch: { selector: ".tabulka", props: ["width", "border-collapse"] },
  steps: [
    {
      id: "sirka",
      title: "Šírka tabuľky",
      css: `.tabulka { width: 320px; }`,
      tw: { ".tabulka": "w-80" },
      explain: "Tabuľka dostane pevnú **šírku** `320px`.",
    },
    {
      id: "okraj",
      title: "Okraje buniek",
      css: `.tabulka { border-collapse: collapse; }\nth, td { border: 1px solid #6b7980; padding: 6px; }`,
      tw: {
        ".tabulka": "border-collapse",
        th: "border border-zinc-500 p-1.5",
        td: "border border-zinc-500 p-1.5",
      },
      watch: { selector: "td", props: ["padding", "border-width"] },
      explain: "`border-collapse` zlúči okraje susedných buniek do jedného.",
      predict: {
        question: "Čo sa stane s okrajmi buniek po border-collapse: collapse?",
        options: ["Zlúčia sa do jednej čiary", "Zmiznú", "Zdvojnásobia sa"],
        answer: 0,
      },
    },
  ],
})

import { cssScenario } from "@/lib/scenario/css"

/** Cieľová podoba zápisu z PLAN.md §14.1: dôkaz, že verejné API stačí. */
export const boxModel = cssScenario({
  html: `<div class="karta">Obsah</div>\n<div class="karta">Obsah</div>`,
  overlay: "box-model",
  watch: {
    selector: ".karta",
    props: [
      "width",
      "height",
      "padding",
      "border-width",
      "margin",
      "box-sizing",
    ],
  },
  steps: [
    {
      id: "obsah",
      title: "Len obsah",
      css: `.karta { width: 200px; background: #dbeafe; }`,
      tw: { ".karta": "w-[200px] bg-sky-100" },
      explain: "Šírka 200 px platí iba pre obsah prvku.",
    },
    {
      id: "padding",
      title: "Padding",
      css: `.karta { padding: 20px; }`,
      tw: { ".karta": "p-5" },
      explain:
        "Padding sa pripočíta k obsahu z oboch strán, takže prvok je široký **240 px**.",
      math: "200 + 20 + 20 = 240",
    },
    {
      id: "kolaps",
      title: "Kolaps marginov",
      css: `.karta { margin: 16px 0; }`,
      tw: { ".karta": "my-4" },
      explain:
        "Zvislé marginy susedných prvkov sa zlúčia: medzera je 16 px, nie 32 px.",
      predict: {
        question: "Aká bude medzera medzi prvkami?",
        options: ["16 px", "32 px", "0 px"],
        answer: 0,
      },
    },
  ],
})

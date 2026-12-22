// Šablóny súborov, ktoré vytvára `npm run new`. Musia prejsť content:check aj buildom.

/** Kostra lekcie: úvodná veta, scéna, zhrnutie, kvíz a ťahák. */
export function mdxTemplate(name, title) {
  return `---
title: ${JSON.stringify(title)}
description: "TODO: jedna veta, čo lekcia ukazuje."
# lecture: [2]
# slides: "P02 s. 1"
---

import { scena, kviz, tahak } from "./${name}.steps"

TODO: úvodná veta, ktorý kód a aký účinok lekcia ukazuje.

<Scene id="a" title={${JSON.stringify(title)}} scenario={scena} />

## Zhrnutie

- TODO: prvý bod.
- TODO: druhý bod.
- TODO: tretí bod.

<Quiz id="${name.replace(/^\d+-/, "")}" questions={kviz} />

<Cheatsheet>{tahak}</Cheatsheet>
`
}

/** Funkčný CSS scenár so štyrmi krokmi, predpoveďou a kvízom. */
export const STEPS_TEMPLATE = `import { cssScenario } from "@/lib/scenario/css"

export const scena = cssScenario({
  html: \`<div class="karta">Položka 1</div>\`,
  base: \`@layer base {
  *, ::before, ::after { box-sizing: border-box; }
  body { margin: 0; padding: 16px; font: 16px/1.5 system-ui, sans-serif; }
}\`,
  watch: {
    selector: ".karta",
    props: ["width", "padding", "border-width", "border-radius"],
  },
  steps: [
    {
      id: "sirka",
      title: "Šírka",
      css: \`.karta { width: 240px; }\`,
      tw: { ".karta": "w-[240px]" },
      explain: "\`width\` nastaví šírku boxu na 240 px.",
    },
    {
      id: "padding",
      title: "Padding",
      css: \`.karta { padding: 20px; }\`,
      tw: { ".karta": "p-5" },
      explain: "\`padding\` odsadí text o 20 px od každej strany.",
    },
    {
      id: "okraj",
      title: "Okraj",
      css: \`.karta { border: 4px solid #71717b; }\`,
      tw: { ".karta": "border-4 border-zinc-500" },
      predict: {
        question: "Aký široký bude box po pridaní okraja \`4px\`?",
        options: ["240 px", "248 px"],
        answer: 0,
      },
      explain: "Pri \`border-box\` sa okraj počíta do \`width\`, box ostane 240 px.",
    },
    {
      id: "zaoblenie",
      title: "Zaoblenie",
      css: \`.karta { border-radius: 12px; }\`,
      tw: { ".karta": "rounded-[12px]" },
      explain: "\`border-radius\` zaoblí rohy s polomerom 12 px.",
    },
  ],
})

export const kviz = [
  {
    question: "Čo sa započíta do \`width\` pri \`box-sizing: border-box\`?",
    options: ["Iba obsah", "Obsah, padding a okraj", "Aj margin"],
    answer: 1,
    explain: "\`margin\` je mimo boxu, preto sa nezapočíta.",
  },
  {
    question: "Ktorá vlastnosť odsadí text od okraja boxu?",
    options: ["\`margin\`", "\`padding\`"],
    answer: 1,
  },
  {
    question: "Čo robí \`border-radius\`?",
    options: ["Zaoblí rohy", "Zväčší okraj"],
    answer: 0,
  },
]

export const tahak = \`.karta {
  width: 240px;
  padding: 20px;
  border: 4px solid #71717b;
  border-radius: 12px;
}\`
`

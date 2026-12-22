import { traceScenario } from "@/lib/scenario/trace"
import { memoryView, ref, verifyMemory } from "@/lib/scenario/trace-memory"

const trace = (code: string, steps: Parameters<typeof traceScenario<typeof memoryView.empty>>[0]["steps"]) =>
  traceScenario({ view: memoryView, code, steps, verify: verifyMemory })

export const polia = trace(
  `const cisla = [1, 2, 3];
const dalsie = cisla;
dalsie.push(4);
console.log(cisla.length);
console.log(cisla === dalsie);`,
  [
    { id: "pole", title: "Vytvor pole", lines: [1],
      state: { vars: { cisla: ref(1) }, objects: { 1: [1, 2, 3] } },
      explain: "Pole je objekt. Premenná `cisla` drží odkaz naň." },
    { id: "priradenie", title: "Priraď pole", lines: [2],
      state: { vars: { cisla: ref(1), dalsie: ref(1) }, objects: { 1: [1, 2, 3] } },
      explain: "Priradenie poľa skopíruje iba odkaz." },
    { id: "push", title: "Pridaj prvok", lines: [3],
      state: { vars: { cisla: ref(1), dalsie: ref(1) }, objects: { 1: [1, 2, 3, 4] } },
      explain: "`push` mení existujúce pole `#1`, nevytvára nové." },
    { id: "dlzka", title: "Dĺžka cez cisla", lines: [4],
      predict: { question: "Aká je `cisla.length` po `dalsie.push(4)`?", options: ["3", "4"], answer: 1 },
      state: { vars: { cisla: ref(1), dalsie: ref(1) }, objects: { 1: [1, 2, 3, 4] } },
      log: [{ line: 4, text: "4" }],
      explain: "`cisla` aj `dalsie` čítajú to isté pole so štyrmi prvkami." },
    { id: "identita", title: "Porovnaj identitu", lines: [5],
      state: { vars: { cisla: ref(1), dalsie: ref(1) }, objects: { 1: [1, 2, 3, 4] } },
      log: [{ line: 5, text: "true" }],
      explain: "Obe premenné odkazujú na jedno pole." },
  ]
)

const prvky = [{ id: 1 }, { id: 2 }]
const zdielane = { povodne: ref(1), kopia: ref(4) }
const poZmene = {
  vars: zdielane,
  objects: { 1: [ref(2), ref(3)], 2: { id: 9 }, 3: prvky[1], 4: [ref(2), ref(3), ref(5)], 5: { id: 3 } },
}

export const spreadPola = trace(
  `const povodne = [{ id: 1 }, { id: 2 }];
const kopia = [...povodne];
kopia.push({ id: 3 });
kopia[0].id = 9;
console.log(povodne.length);
console.log(povodne[0].id);`,
  [
    { id: "pole", title: "Pole objektov", lines: [1],
      state: { vars: { povodne: ref(1) }, objects: { 1: [ref(2), ref(3)], 2: prvky[0], 3: prvky[1] } },
      explain: "Pole drží odkazy na dva objekty, nie ich obsah." },
    { id: "spread", title: "Spread poľa", lines: [2],
      state: { vars: zdielane, objects: { 1: [ref(2), ref(3)], 2: prvky[0], 3: prvky[1], 4: [ref(2), ref(3)] } },
      explain: "`[...povodne]` vytvorí nové pole a skopíruje do neho odkazy. Objekty sú spoločné." },
    { id: "push", title: "Pridaj do kópie", lines: [3],
      state: { vars: zdielane, objects: { 1: [ref(2), ref(3)], 2: prvky[0], 3: prvky[1], 4: [ref(2), ref(3), ref(5)], 5: { id: 3 } } },
      explain: "`push` mení iba pole `#4`. Pôvodné pole má stále dva prvky." },
    { id: "prvok", title: "Zmeň spoločný objekt", lines: [4],
      state: poZmene,
      explain: "`kopia[0]` je ten istý objekt ako `povodne[0]`, takže zmenu vidia obe polia." },
    { id: "dlzka", title: "Dĺžka originálu", lines: [5],
      state: poZmene,
      log: [{ line: 5, text: "2" }],
      explain: "Nový prvok pribudol iba do kópie." },
    { id: "id", title: "Prvok originálu", lines: [6],
      predict: { question: "Čo vypíše `povodne[0].id`?", options: ["1", "9"], answer: 1 },
      state: poZmene,
      log: [{ line: 6, text: "9" }],
      explain: "Plytká kópia nezduplikovala objekty v poli." },
  ]
)

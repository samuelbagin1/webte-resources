import { traceScenario } from "@/lib/scenario/trace"
import { memoryView, ref, verifyMemory, type MemoryState } from "@/lib/scenario/trace-memory"
import type { ScopeState } from "@/lib/scenario/trace-scope"

/** Stav pred spread kópiou. */
export const memoryBefore: MemoryState = {
  vars: { student: ref(1) },
  objects: { 1: { meno: "Anna", adresa: ref(2) }, 2: { mesto: "Nitra" } },
}

/** Po `{ ...student }`: dva odkazy na vnorený objekt. */
export const memoryAfter: MemoryState = {
  vars: { student: ref(1), kopia: ref(3) },
  objects: { ...memoryBefore.objects, 3: { meno: "Anna", adresa: ref(2) } },
}

/** Closure s hľadaním mena a premennou v TDZ. */
export const scopeFixture: ScopeState = {
  scopes: [
    { id: "g", label: "global", vars: { pozdrav: { fn: "anonymná", scope: "1" }, neskor: "TDZ" } },
    { id: "1", label: "vytvorPozdrav()", parent: "g", vars: { meno: '"Anna"' }, keptBy: "pozdrav" },
    { id: "2", label: "pozdrav()", parent: "1", vars: {} },
  ],
  lookup: { name: "meno", path: ["2", "1"] },
}

/** Krátka overená trace scéna pre katalóg a testy. */
export const traceFixture = traceScenario({
  view: memoryView,
  verify: verifyMemory,
  code: `const a = { x: 1 };
const b = a;
b.x = 2;
console.log(a.x);`,
  steps: [
    { id: "objekt", title: "Objekt", lines: [1], state: { vars: { a: ref(1) }, objects: { 1: { x: 1 } } }, explain: "`a` drží odkaz na objekt." },
    { id: "odkaz", title: "Druhý odkaz", lines: [2], state: { vars: { a: ref(1), b: ref(1) }, objects: { 1: { x: 1 } } }, explain: "Kopíruje sa odkaz." },
    { id: "zmena", title: "Zmena", lines: [3], state: { vars: { a: ref(1), b: ref(1) }, objects: { 1: { x: 2 } } }, explain: "Mení sa spoločný objekt." },
    {
      id: "vypis", title: "Výpis", lines: [4], state: { vars: { a: ref(1), b: ref(1) }, objects: { 1: { x: 2 } } },
      predict: { question: "Čo vypíše `a.x`?", options: ["1", "2"], answer: 1 },
      log: [{ line: 4, text: "2" }], explain: "`a` číta zmenený objekt.",
    },
  ],
})

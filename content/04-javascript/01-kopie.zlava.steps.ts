import { traceScenario } from "@/lib/scenario/trace"
import { memoryView, ref, verifyMemory } from "@/lib/scenario/trace-memory"

const stary = { total: 90 }
const sto = { total: 100 }

export const zlava = traceScenario({
  view: memoryView,
  verify: verifyMemory,
  code: `function applyDiscountMutating(cart) {
  cart.total = cart.total - 10;
  return cart;
}
function applyDiscount(cart) {
  const total = cart.total - 10;
  return { ...cart, total };
}
const a = { total: 100 };
const b = applyDiscountMutating(a);
console.log(a.total, a === b);
const c = { total: 100 };
const d = applyDiscount(c);
console.log(c.total, c === d);`,
  steps: [
    { id: "kosik", title: "Prvý košík", lines: [1, 2, 3, 4, 5, 6, 7, 8, 9],
      state: { vars: { a: ref(1) }, objects: { 1: sto } },
      explain: "Dve funkcie dávajú rovnakú zľavu. Líšia sa tým, do ktorého objektu zapisujú." },
    { id: "mutuje", title: "Mutujúca zľava", lines: [2, 3, 10],
      state: { vars: { a: ref(1), b: ref(1) }, objects: { 1: stary } },
      explain: "Parameter `cart` odkazuje na ten istý objekt ako `a`. Zápis preto zmení pôvodný košík a funkcia vráti ten istý odkaz." },
    { id: "mutuje-vypis", title: "Pôvodný košík", lines: [11],
      predict: { question: "Akú hodnotu má `a.total`?", options: ["100", "90"], answer: 1 },
      state: { vars: { a: ref(1), b: ref(1) }, objects: { 1: stary } },
      log: [{ line: 11, text: "90 true" }],
      explain: "Pôvodná hodnota `100` sa stratila. `a === b` je `true`." },
    { id: "druhy", title: "Druhý košík", lines: [12],
      state: { vars: { a: ref(1), b: ref(1), c: ref(2) }, objects: { 1: stary, 2: sto } },
      explain: "`c` je samostatný objekt s rovnakým obsahom ako mal prvý košík." },
    { id: "nemutuje", title: "Nemutujúca zľava", lines: [6, 7, 13],
      state: { vars: { a: ref(1), b: ref(1), c: ref(2), d: ref(3) }, objects: { 1: stary, 2: sto, 3: stary } },
      explain: "Spread vytvorí nový objekt a `total` zapíše do neho. Vstupný objekt `#2` ostane bez zmeny." },
    { id: "nemutuje-vypis", title: "Porovnaj odkazy", lines: [14],
      state: { vars: { a: ref(1), b: ref(1), c: ref(2), d: ref(3) }, objects: { 1: stary, 2: sto, 3: stary } },
      log: [{ line: 14, text: "100 false" }],
      explain: "Pôvodná hodnota ostala a odkazy sa líšia. Zmenu sa dá zistiť porovnaním `c === d`." },
  ],
})

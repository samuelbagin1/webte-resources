import { traceScenario } from "@/lib/scenario/trace"
import { memoryView, ref, verifyMemory } from "@/lib/scenario/trace-memory"

const trace = (code: string, steps: Parameters<typeof traceScenario<typeof memoryView.empty>>[0]["steps"]) =>
  traceScenario({ view: memoryView, code, steps, verify: verifyMemory })

const anna = { meno: "Anna" }
const peter = { meno: "Peter" }
const premenovany = { vars: { student: ref(1), inyStudent: ref(1) }, objects: { 1: peter } }

const objekty = trace(
  `const student = {
  meno: "Anna",
};
const inyStudent = student;
inyStudent.meno = "Peter";
console.log(student.meno);
console.log(student === inyStudent);`,
  [
    { id: "objekt", title: "Vytvor objekt", lines: [1, 2, 3],
      state: { vars: { student: ref(1) }, objects: { 1: anna } },
      explain: "Zápis `{ … }` vytvorí nový objekt. Premenná `student` drží odkaz naň." },
    { id: "priradenie", title: "Priraď do druhej premennej", lines: [4],
      state: { vars: { student: ref(1), inyStudent: ref(1) }, objects: { 1: anna } },
      explain: "Priradenie skopíruje odkaz, nie objekt. Obe premenné vedú na `#1`." },
    { id: "zmena", title: "Zmeň meno", lines: [5],
      state: premenovany,
      explain: "Zápis cez `inyStudent` zmení pole objektu `#1`. Ten istý objekt číta aj `student`." },
    { id: "vypis", title: "Prečítaj cez student", lines: [6],
      predict: { question: "Čo vypíše `console.log(student.meno)`?", options: ["Anna", "Peter", "undefined"], answer: 1 },
      state: premenovany,
      log: [{ line: 6, text: "Peter" }],
      explain: "`student` odkazuje na zmenený objekt, preto vypíše `Peter`." },
    { id: "identita", title: "Porovnaj identitu", lines: [7],
      state: premenovany,
      log: [{ line: 7, text: "true" }],
      explain: "`===` pri objektoch porovná, či ide o ten istý objekt." },
  ]
)

const povodny = { meno: "Anna", adresa: ref(2) }
const zmeneny = { meno: "Peter", adresa: ref(2) }

const plytka = trace(
  `const student = {
  meno: "Anna",
  adresa: { mesto: "Nitra" },
};
const kopia = { ...student };
kopia.meno = "Peter";
kopia.adresa.mesto = "Žilina";
console.log(student.meno);
console.log(student.adresa.mesto);`,
  [
    { id: "objekt", title: "Objekt s adresou", lines: [1, 2, 3, 4],
      state: { vars: { student: ref(1) }, objects: { 1: povodny, 2: { mesto: "Nitra" } } },
      explain: "`adresa` je vlastný objekt. Pole `#1.adresa` drží iba odkaz naň." },
    { id: "spread", title: "Skopíruj cez spread", lines: [5],
      state: { vars: { student: ref(1), kopia: ref(3) }, objects: { 1: povodny, 2: { mesto: "Nitra" }, 3: povodny } },
      explain: "`{ ...student }` vytvorí nový objekt a skopíruje hodnoty polí. Pri `adresa` je hodnotou odkaz, takže vnorený objekt je spoločný." },
    { id: "meno", title: "Zmeň meno kópie", lines: [6],
      state: { vars: { student: ref(1), kopia: ref(3) }, objects: { 1: povodny, 2: { mesto: "Nitra" }, 3: zmeneny } },
      explain: "`meno` patrí priamo objektu `#3`, preto sa `#1` nezmení." },
    { id: "mesto", title: "Zmeň mesto kópie", lines: [7],
      state: { vars: { student: ref(1), kopia: ref(3) }, objects: { 1: povodny, 2: { mesto: "Žilina" }, 3: zmeneny } },
      explain: "`kopia.adresa` vedie na zdieľaný objekt `#2`. Zmenu uvidí aj `student`." },
    { id: "vypis-meno", title: "Meno originálu", lines: [8],
      state: { vars: { student: ref(1), kopia: ref(3) }, objects: { 1: povodny, 2: { mesto: "Žilina" }, 3: zmeneny } },
      log: [{ line: 8, text: "Anna" }],
      explain: "Meno originálu ostalo, lebo kópia má vlastné pole `meno`." },
    { id: "vypis-mesto", title: "Mesto originálu", lines: [9],
      predict: { question: "Čo vypíše `student.adresa.mesto`?", options: ["Nitra", "Žilina"], answer: 1 },
      state: { vars: { student: ref(1), kopia: ref(3) }, objects: { 1: povodny, 2: { mesto: "Žilina" }, 3: zmeneny } },
      log: [{ line: 9, text: "Žilina" }],
      explain: "Spread je plytká kópia: vnorené objekty ostávajú zdieľané." },
  ]
)

const klon = { meno: "Anna", adresa: ref(4) }
const klonZmeneny = { meno: "Peter", adresa: ref(4) }
const nitra = { mesto: "Nitra" }

const hlboka = trace(
  `const student = {
  meno: "Anna",
  adresa: { mesto: "Nitra" },
};
const kopia = structuredClone(student);
kopia.meno = "Peter";
kopia.adresa.mesto = "Žilina";
console.log(student.adresa.mesto);
console.log(kopia.adresa.mesto);`,
  [
    { id: "objekt", title: "Objekt s adresou", lines: [1, 2, 3, 4],
      state: { vars: { student: ref(1) }, objects: { 1: povodny, 2: nitra } },
      explain: "Premenná `student` vedie na `#1` a ten na vnorený objekt `#2`." },
    { id: "clone", title: "Hlboká kópia", lines: [5],
      state: { vars: { student: ref(1), kopia: ref(3) }, objects: { 1: povodny, 2: nitra, 3: klon, 4: nitra } },
      explain: "`structuredClone` skopíruje aj vnorené objekty. Kópia s originálom nezdieľa nič." },
    { id: "meno", title: "Zmeň meno kópie", lines: [6],
      state: { vars: { student: ref(1), kopia: ref(3) }, objects: { 1: povodny, 2: nitra, 3: klonZmeneny, 4: nitra } },
      explain: "Zmena sa týka iba objektu `#3`." },
    { id: "mesto", title: "Zmeň mesto kópie", lines: [7],
      state: { vars: { student: ref(1), kopia: ref(3) }, objects: { 1: povodny, 2: nitra, 3: klonZmeneny, 4: { mesto: "Žilina" } } },
      explain: "`kopia.adresa` vedie na vlastný objekt `#4`. Objekt `#2` sa nezmení." },
    { id: "original", title: "Mesto originálu", lines: [8],
      predict: { question: "Čo vypíše `student.adresa.mesto`?", options: ["Nitra", "Žilina"], answer: 0 },
      state: { vars: { student: ref(1), kopia: ref(3) }, objects: { 1: povodny, 2: nitra, 3: klonZmeneny, 4: { mesto: "Žilina" } } },
      log: [{ line: 8, text: "Nitra" }],
      explain: "Originál má vlastný vnorený objekt, preto ostal `Nitra`." },
    { id: "kopia", title: "Mesto kópie", lines: [9],
      state: { vars: { student: ref(1), kopia: ref(3) }, objects: { 1: povodny, 2: nitra, 3: klonZmeneny, 4: { mesto: "Žilina" } } },
      log: [{ line: 9, text: "Žilina" }],
      explain: "Zmenu nesie iba kópia." },
  ]
)

const mutacia = trace(
  `const student = { meno: "Anna" };
student.meno = "Peter";
console.log(student.meno);
try {
  student = { meno: "Eva" };
} catch (chyba) {
  console.log(chyba.name);
}
console.log(student.meno);`,
  [
    { id: "const", title: "Deklaruj const", lines: [1],
      state: { vars: { student: ref(1) }, objects: { 1: anna } },
      explain: "`const` naviaže meno `student` na odkaz a tú väzbu už nedovolí zmeniť." },
    { id: "mutacia", title: "Zmeň pole objektu", lines: [2],
      state: { vars: { student: ref(1) }, objects: { 1: peter } },
      explain: "Mení sa objekt, nie väzba premennej. `const` to dovolí." },
    { id: "vypis", title: "Prečítaj meno", lines: [3],
      state: { vars: { student: ref(1) }, objects: { 1: peter } },
      log: [{ line: 3, text: "Peter" }],
      explain: "Objekt `#1` má nové meno." },
    { id: "priradenie", title: "Skús nové priradenie", lines: [4, 5, 6, 7, 8],
      predict: { question: "Čo sa stane pri `student = { meno: \"Eva\" }`?", options: ["`student` odkáže na nový objekt", "Vznikne `TypeError`"], answer: 1 },
      state: { vars: { student: ref(1) }, objects: { 1: peter } },
      log: [{ line: 7, text: "TypeError" }],
      note: ["student stále → #1 (const zakáže priradenie)"],
      explain: "Priradenie do `const` premennej vyhodí `TypeError`. Blok `catch` vypíše jeho názov a kód pokračuje." },
    { id: "po-chybe", title: "Stav po chybe", lines: [9],
      state: { vars: { student: ref(1) }, objects: { 1: peter } },
      log: [{ line: 9, text: "Peter" }],
      explain: "Premenná naďalej odkazuje na pôvodný objekt." },
  ]
)

const primitiva = trace(
  `let a = 10;
let b = a;
b = 20;
console.log(a);
console.log(b);`,
  [
    { id: "a", title: "Číslo v premennej", lines: [1],
      state: { vars: { a: 10 }, objects: {} },
      explain: "Číslo je primitívna hodnota. Model ju zapisuje priamo k premennej, bez šípky." },
    { id: "b", title: "Skopíruj hodnotu", lines: [2],
      state: { vars: { a: 10, b: 10 }, objects: {} },
      explain: "`b` dostane kópiu hodnoty `10`." },
    { id: "zmena", title: "Priraď do b", lines: [3],
      state: { vars: { a: 10, b: 20 }, objects: {} },
      explain: "Nové priradenie zmení iba `b`." },
    { id: "vypis-a", title: "Prečítaj a", lines: [4],
      predict: { question: "Čo vypíše `console.log(a)`?", options: ["10", "20"], answer: 0 },
      state: { vars: { a: 10, b: 20 }, objects: {} },
      log: [{ line: 4, text: "10" }],
      explain: "`a` a `b` sú od kopírovania nezávislé." },
    { id: "vypis-b", title: "Prečítaj b", lines: [5],
      state: { vars: { a: 10, b: 20 }, objects: {} },
      log: [{ line: 5, text: "20" }],
      explain: "`b` drží naposledy priradenú hodnotu." },
  ]
)

export const zaklad = [
  { id: "objekty", label: "Objekty", scenario: objekty },
  { id: "plytka", label: "Shallow copy", scenario: plytka },
  { id: "hlboka", label: "Deep copy", scenario: hlboka },
  { id: "const", label: "Mutácia const", scenario: mutacia },
  { id: "primitiva", label: "Primitívne", scenario: primitiva },
]

export const kviz = [
  { question: "Čo skopíruje `const b = a`, ak je `a` objekt?", options: ["Objekt aj všetky polia", "Odkaz na ten istý objekt"], answer: 1,
    explain: "Obe premenné potom vedú na jeden objekt." },
  { question: "Ktorý zápis skopíruje aj vnorené objekty?", options: ["`{ ...a }`", "`structuredClone(a)`", "`[...a]`"], answer: 1,
    explain: "Spread kopíruje iba prvú úroveň." },
  { question: "Čo zakazuje `const` pri objekte?", options: ["Nové priradenie premennej", "Zmenu polí objektu"], answer: 0,
    explain: "`const` chráni väzbu mena. Objekt sa dá meniť ďalej." },
  { question: "Čo vypíše `let x = 1; let y = x; y = 2; console.log(x)`?", options: ["1", "2"], answer: 0,
    explain: "Primitívna hodnota sa pri priradení skopíruje." },
]

export const tahak = `const b = a;               // ten istý objekt
const c = { ...a };        // plytká kópia objektu
const d = [...pole];       // plytká kópia poľa
const e = structuredClone(a); // hlboká kópia
const f = { ...a, total: 90 }; // zmena bez mutácie
a === b;                   // true: rovnaký objekt
a === c;                   // false: iný objekt`

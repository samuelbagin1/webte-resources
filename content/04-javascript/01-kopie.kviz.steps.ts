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

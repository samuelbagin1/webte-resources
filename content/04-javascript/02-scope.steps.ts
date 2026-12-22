import { traceScenario } from "@/lib/scenario/trace"
import { scopeView, type ScopeBox, type ScopeState } from "@/lib/scenario/trace-scope"
import { verifyConsole } from "@/lib/scenario/trace-verify"

const trace = (code: string, steps: Parameters<typeof traceScenario<ScopeState>>[0]["steps"]) =>
  traceScenario({ view: scopeView, code, steps, verify: verifyConsole })

const globalny = (vars: ScopeBox["vars"] = {}): ScopeBox => ({ id: "g", label: "global", vars })
const scope = (id: string, label: string, parent: string, vars: ScopeBox["vars"], keptBy?: string): ScopeBox => ({
  id, label, parent, vars, ...(keptBy && { keptBy }),
})

const g = globalny({ mesto: '"Nitra"', vypis: "ƒ" })
const vypis = scope("1", "vypis()", "g", { meno: '"Anna"' })
const blok = scope("2", "blok if", "1", { vek: "20" })

export const hladanie = trace(
  `const mesto = "Nitra";
function vypis() {
  const meno = "Anna";
  if (true) {
    const vek = 20;
    console.log(vek);
    console.log(meno);
    console.log(mesto);
  }
}
vypis();`,
  [
    { id: "global", title: "Globálny scope", lines: [1, 2, 10],
      state: { scopes: [g] },
      explain: "`mesto` a `vypis` patria do globálneho scope. Telo funkcie sa zatiaľ nevykonalo." },
    { id: "volanie", title: "Volanie funkcie", lines: [3, 11],
      state: { scopes: [g, vypis] },
      explain: "Volanie vytvorí nový scope. Vnorený je tam, kde je funkcia zapísaná, teda v globálnom." },
    { id: "blok", title: "Blok if", lines: [4, 5],
      state: { scopes: [g, vypis, blok] },
      explain: "`const` v bloku vytvorí premennú, ktorá existuje iba v `{ }`." },
    { id: "vek", title: "Nájdi vek", lines: [6],
      state: { scopes: [g, vypis, blok], lookup: { name: "vek", path: ["2"] } },
      log: [{ line: 6, text: "20" }],
      explain: "Hľadanie začína v scope, kde sa meno používa. `vek` je priamo v bloku." },
    { id: "meno", title: "Nájdi meno", lines: [7],
      predict: { question: "V ktorom scope sa nájde `meno`?", options: ["V bloku `if`", "Vo funkcii `vypis`", "V globálnom"], answer: 1 },
      state: { scopes: [g, vypis, blok], lookup: { name: "meno", path: ["2", "1"] } },
      log: [{ line: 7, text: "Anna" }],
      explain: "Blok `meno` nemá, preto sa hľadá o úroveň vyššie, vo funkcii." },
    { id: "mesto", title: "Nájdi mesto", lines: [8],
      state: { scopes: [g, vypis, blok], lookup: { name: "mesto", path: ["2", "1", "g"] } },
      log: [{ line: 8, text: "Nitra" }],
      explain: "Hľadanie ide zvnútra von až po globálny scope. Ak meno nie je ani tam, vznikne `ReferenceError`." },
  ]
)

const u = (vars: ScopeBox["vars"]) => scope("1", "ukazka()", "g", vars)
const gu = globalny({ ukazka: "ƒ" })
const blokIf = scope("2", "blok if", "1", { d: "4" })

export const tdz = trace(
  `function ukazka() {
  console.log(a);
  var a = 1;
  try {
    console.log(b);
  } catch (e) {
    console.log(e.name);
  }
  let b = 2;
  if (true) {
    var c = 3;
    let d = 4;
  }
  console.log(c);
  try {
    console.log(d);
  } catch (e) {
    console.log(e.name);
  }
}
ukazka();`,
  [
    { id: "vstup", title: "Vstup do funkcie", lines: [1, 21],
      state: { scopes: [gu, u({ a: "undefined", b: "TDZ", c: "undefined" })] },
      explain: "Pri vstupe už väzby `a`, `b` aj `c` existujú. `var` začína s `undefined`, `let` je do svojho riadku neinicializovaná (temporal dead zone)." },
    { id: "var", title: "Čítanie var pred zápisom", lines: [2],
      predict: { question: "Čo vypíše `console.log(a)` pred `var a = 1`?", options: ["1", "undefined", "ReferenceError"], answer: 1 },
      state: { scopes: [gu, u({ a: "undefined", b: "TDZ", c: "undefined" })], lookup: { name: "a", path: ["1"] } },
      log: [{ line: 2, text: "undefined" }],
      explain: "Väzba `a` existuje a má hodnotu `undefined`, kým sa nevykoná priradenie." },
    { id: "tdz", title: "Čítanie let v TDZ", lines: [3, 4, 5, 6, 7, 8],
      state: { scopes: [gu, u({ a: "1", b: "TDZ", c: "undefined" })], lookup: { name: "b", path: ["1"] } },
      log: [{ line: 7, text: "ReferenceError" }],
      explain: "Väzba `b` existuje, ale je neinicializovaná. Čítanie preto vyhodí `ReferenceError`." },
    { id: "let", title: "Inicializácia let", lines: [9],
      state: { scopes: [gu, u({ a: "1", b: "2", c: "undefined" })] },
      explain: "Riadok s `let` väzbu inicializuje a temporal dead zone sa končí." },
    { id: "blok", title: "Blok s var a let", lines: [10, 11, 12],
      state: { scopes: [gu, u({ a: "1", b: "2", c: "3" }), blokIf] },
      explain: "`var c` patrí celej funkcii. `let d` patrí iba bloku." },
    { id: "po-bloku", title: "c po bloku", lines: [13, 14],
      state: { scopes: [gu, u({ a: "1", b: "2", c: "3" })], lookup: { name: "c", path: ["1"] } },
      log: [{ line: 14, text: "3" }],
      explain: "Blok skončil, ale `c` je premenná funkcie, preto sa dá čítať." },
    { id: "d", title: "d po bloku", lines: [15, 16, 17, 18, 19],
      state: { scopes: [gu, u({ a: "1", b: "2", c: "3" })], lookup: { name: "d", path: ["1", "g"], missing: true } },
      log: [{ line: 18, text: "ReferenceError" }],
      explain: "`d` patrilo bloku. Vo funkcii ani v globálnom scope nie je, preto vznikne `ReferenceError`." },
  ]
)

const fnPozdrav = { fn: "anonymná", scope: "1" }
const vonkajsi = (keptBy?: string) => scope("1", "vytvorPozdrav()", "g", { meno: '"Anna"' }, keptBy)
const gp = (pozdrav?: typeof fnPozdrav) => globalny({ vytvorPozdrav: "ƒ", ...(pozdrav ? { pozdrav } : {}) })

export const closure = trace(
  `function vytvorPozdrav() {
  const meno = "Anna";
  return function () {
    console.log("Ahoj " + meno);
  };
}
const pozdrav = vytvorPozdrav();
pozdrav();`,
  [
    { id: "definicia", title: "Definícia funkcie", lines: [1, 6],
      state: { scopes: [gp()] },
      note: ["vytvorPozdrav: definovaná, ešte sa nevykonala"],
      explain: "Funkcia je zatiaľ iba definovaná. Jej premenné ešte neexistujú." },
    { id: "volanie", title: "Volanie vytvorPozdrav", lines: [2, 7],
      state: { scopes: [gp(), vonkajsi()] },
      explain: "Volanie vytvorí scope s premennou `meno`." },
    { id: "navrat", title: "Vráť vnútornú funkciu", lines: [3, 5, 7],
      predict: { question: "Čo sa stane so scope `vytvorPozdrav()` po návrate?", options: ["Zanikne aj s `meno`", "Ostane dostupný cez vrátenú funkciu"], answer: 1 },
      state: { scopes: [gp(fnPozdrav), vonkajsi("pozdrav")] },
      explain: "Vrátená funkcia drží väzbu na scope, v ktorom vznikla (v DevTools `[[Scopes]] → Closure`). Čo z neho engine naozaj uchová, je jeho optimalizácia." },
    { id: "neskor", title: "Zavolaj pozdrav", lines: [4, 8],
      state: { scopes: [gp(fnPozdrav), vonkajsi("pozdrav"), scope("2", "pozdrav()", "1", {})], lookup: { name: "meno", path: ["2", "1"] } },
      log: [{ line: 4, text: "Ahoj Anna" }],
      explain: "Scope volania `pozdrav()` je vnorený v scope, kde funkcia vznikla. Tam sa nájde `meno`." },
    { id: "koniec", title: "Volanie skončilo", lines: [8],
      state: { scopes: [gp(fnPozdrav), vonkajsi("pozdrav")] },
      explain: "Scope volania `pozdrav()` už nič nedrží. Scope s `meno` ostáva, kým existuje `pozdrav`." },
  ]
)

const fa = { fn: "šípková", scope: "1" }
const fb = { fn: "šípková", scope: "2" }
const gc = (vars: ScopeBox["vars"] = {}) => globalny({ vytvorPocitadlo: "ƒ", ...vars })
const pocitadloA = (count: string) => scope("1", "vytvorPocitadlo()", "g", { count }, "a")
const pocitadloB = (count: string) => scope("2", "vytvorPocitadlo()", "g", { count }, "b")

export const pocitadla = trace(
  `function vytvorPocitadlo() {
  let count = 0;
  return () => ++count;
}
const a = vytvorPocitadlo();
const b = vytvorPocitadlo();
console.log(a());
console.log(a());
console.log(b());`,
  [
    { id: "prve", title: "Prvé počítadlo", lines: [1, 2, 3, 4, 5],
      state: { scopes: [gc({ a: fa }), pocitadloA("0")] },
      explain: "Volanie vytvorí scope s `count`. Vrátená funkcia ho drží cez `a`." },
    { id: "druhe", title: "Druhé počítadlo", lines: [6],
      state: { scopes: [gc({ a: fa, b: fb }), pocitadloA("0"), pocitadloB("0")] },
      explain: "Každé volanie vytvorí vlastný scope s vlastným `count`." },
    { id: "a1", title: "a()", lines: [3, 7],
      state: { scopes: [gc({ a: fa, b: fb }), pocitadloA("1"), pocitadloB("0")], lookup: { name: "count", path: ["1"] } },
      log: [{ line: 7, text: "1" }],
      explain: "`a` zvýši `count` vo svojom scope." },
    { id: "a2", title: "a() znova", lines: [3, 8],
      state: { scopes: [gc({ a: fa, b: fb }), pocitadloA("2"), pocitadloB("0")], lookup: { name: "count", path: ["1"] } },
      log: [{ line: 8, text: "2" }],
      explain: "Hodnota medzi volaniami ostáva, lebo scope nezanikol." },
    { id: "b1", title: "b()", lines: [3, 9],
      predict: { question: "Čo vypíše `console.log(b())`?", options: ["1", "3"], answer: 0 },
      state: { scopes: [gc({ a: fa, b: fb }), pocitadloA("2"), pocitadloB("1")], lookup: { name: "count", path: ["2"] } },
      log: [{ line: 9, text: "1" }],
      explain: "`b` má svoj `count`, volania `a` ho nezmenili. Zvonka sa k nemu dá dostať iba cez funkciu." },
  ]
)

const gv = (i: string) => globalny({ i })
const iteracie = [0, 1, 2].map((j) => scope(String(j + 1), `iterácia ${j + 1}`, "g", { j: String(j) }, "čakajúci callback"))
const riadky = (line: number, values: number[]) => values.map((v) => ({ line, text: String(v) }))

export const cyklus = trace(
  `for (var i = 0; i < 3; i++) {
  setTimeout(() => console.log(i), 0);
}
for (let j = 0; j < 3; j++) {
  setTimeout(() => console.log(j), 0);
}`,
  [
    { id: "var", title: "Cyklus s var", lines: [1, 2, 3],
      state: { scopes: [gv("3")] },
      note: ["3 callbacky čakajú na vykonanie"],
      explain: "`var i` je jediná premenná pre celý cyklus. Callbacky sa spustia až po skripte, keď má `i` hodnotu 3." },
    { id: "let", title: "Cyklus s let", lines: [4, 5, 6],
      state: { scopes: [gv("3"), ...iteracie] },
      explain: "`let j` dostane v každej iterácii novú väzbu. Každý callback drží svoju." },
    { id: "var-vypis", title: "Callbacky cyklu var", lines: [2],
      predict: { question: "Čo vypíšu callbacky prvého cyklu?", options: ["0, 1, 2", "3, 3, 3"], answer: 1 },
      state: { scopes: [gv("3"), ...iteracie], lookup: { name: "i", path: ["g"] } },
      log: riadky(2, [3, 3, 3]),
      explain: "Všetky tri callbacky čítajú to isté `i`." },
    { id: "let-vypis", title: "Callbacky cyklu let", lines: [5],
      state: { scopes: [gv("3")] },
      log: riadky(5, [0, 1, 2]),
      explain: "Každý callback prečíta `j` zo svojej iterácie. Po vykonaní už scope iterácií nič nedrží." },
  ]
)

export const kviz = [
  { question: "Kde JavaScript začne hľadať premennú?", options: ["V globálnom scope", "V scope, kde sa meno používa"], answer: 1,
    explain: "Potom postupuje smerom von po lexikálne nadradených scope." },
  { question: "Čo vráti čítanie `var x` pred riadkom s priradením?", options: ["`undefined`", "`ReferenceError`"], answer: 0,
    explain: "`var` sa inicializuje hodnotou `undefined` už pri vstupe do funkcie." },
  { question: "Čo je temporal dead zone?", options: ["Úsek, kde väzba `let` alebo `const` existuje, ale nie je inicializovaná", "Úsek po skončení bloku"], answer: 0,
    explain: "Čítanie v tomto úseku vyhodí `ReferenceError`." },
  { question: "Prečo vnútorná funkcia vidí `meno` po skončení vonkajšej?", options: ["Skopíruje si hodnotu do globálneho scope", "Drží väzbu na scope, v ktorom vznikla"], answer: 1,
    explain: "Takej kombinácii funkcie a jej prostredia sa hovorí closure." },
]

export const tahak = `function vytvorPocitadlo() {
  let count = 0;          // súkromný stav
  return () => ++count;   // closure
}
var a;   // funkčný scope, pred zápisom undefined
let b;   // blokový scope, pred deklaráciou TDZ
const c = 1; // blokový scope, bez nového priradenia`

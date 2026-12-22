import { linkedCode } from "@/lib/scenario/linked-code"
import { traceScenario } from "@/lib/scenario/trace"
import { chainView, verifyChain, type ChainLink, type ChainState, type LinkStatus } from "@/lib/scenario/trace-chain"
import { laneState, lanesView, verifyLanes, type LaneItem } from "@/lib/scenario/trace-lanes"
import { verifyConsole } from "@/lib/scenario/trace-verify"

/* A · vnorené callbacky */

const uroven = (n: number, status: LinkStatus, input?: string): ChainLink => ({
  id: `u${n}`, label: `úroveň ${n} · if (e${n})`, depth: n - 1, status, ...(input && { input }),
})
const urovne = (...links: ChainLink[]): ChainState => ({ links })

export const callbacky = traceScenario({
  view: chainView,
  verify: verifyConsole,
  code: `function nacitaj(h, hotovo) {
  setTimeout(() => hotovo(null, h));
}
nacitaj("Anna", (e1, meno) => {
  if (e1) return console.log(e1);
  nacitaj(meno + " #7", (e2, obj) => {
    if (e2) return console.log(e2);
    nacitaj(obj + " kniha", (e3, d) => {
      if (e3) return console.log(e3);
      console.log(d);
    });
  });
});`,
  steps: [
    { id: "prve", title: "Prvé volanie", lines: [1, 2, 3, 4],
      state: urovne(uroven(1, "waiting")),
      explain: "`nacitaj` výsledok nevracia. Neskôr zavolá funkciu, ktorú dostal ako druhý argument." },
    { id: "druhe", title: "Druhá úroveň", lines: [5, 6],
      state: urovne(uroven(1, "done", '"Anna"'), uroven(2, "waiting")),
      explain: "Druhé načítanie potrebuje `meno`, preto musí byť zapísané vo vnútri prvého callbacku." },
    { id: "tretie", title: "Tretia úroveň", lines: [7, 8],
      state: urovne(uroven(1, "done", '"Anna"'), uroven(2, "done", '"Anna #7"'), uroven(3, "waiting")),
      explain: "Každý ďalší krok pridá ďalšie odsadenie a vlastnú kontrolu chyby." },
    { id: "vysledok", title: "Výsledok", lines: [9, 10],
      state: urovne(uroven(1, "done", '"Anna"'), uroven(2, "done", '"Anna #7"'), uroven(3, "done", '"Anna #7 kniha"')),
      log: [{ line: 10, text: "Anna #7 kniha" }],
      explain: "Konečnú hodnotu vidno iba v najhlbšom callbacku." },
    { id: "chyby", title: "Ošetrenie chýb", lines: [5, 7, 9, 11, 12, 13],
      state: urovne(uroven(1, "done", '"Anna"'), uroven(2, "done", '"Anna #7"'), uroven(3, "done", '"Anna #7 kniha"')),
      note: ["kontrola chyby if je v kóde 3×"],
      explain: "Chyba sa neprenesie vyššie sama. Ak `if` na niektorej úrovni chýba, chyba ostane nepovšimnutá." },
  ],
})

/* C · reťaz */

type Extra = Partial<Pick<ChainLink, "input" | "output">>
const CLANKY = [
  { id: "start", label: "Promise.resolve(2)" },
  { id: "krat", label: ".then(a * 10)", line: 2 },
  { id: "throw", label: ".then(throw)", line: 3 },
  { id: "c", label: ".then(c)", line: 6 },
  { id: "catch", label: ".catch(e.message)", line: 7 },
  { id: "d", label: ".then(d)", line: 8 },
  { id: "fin", label: ".finally()", line: 9 },
]
/** Prvých `states.length` článkov má daný stav, ostatné čakajú. */
const retaz = (...states: [LinkStatus, Extra?][]): ChainState => ({
  links: CLANKY.map((link, i) => ({ ...link, status: states[i]?.[0] ?? "waiting", ...states[i]?.[1] })),
})

const start: [LinkStatus, Extra] = ["done", { output: "2" }]
const krat: [LinkStatus, Extra] = ["done", { input: "2", output: "20" }]
const hod: [LinkStatus, Extra] = ["failed", { input: "20", output: 'Error("chyba 20")' }]
const skip: [LinkStatus] = ["skipped"]
const chyt: [LinkStatus, Extra] = ["done", { input: 'Error("chyba 20")', output: '"chyba 20"' }]
const dalej: [LinkStatus, Extra] = ["done", { input: '"chyba 20"' }]

export const retazenie = traceScenario({
  view: chainView,
  verify: verifyChain,
  code: `Promise.resolve(2)
  .then((a) => a * 10)
  .then((b) => {
    throw new Error("chyba " + b);
  })
  .then((c) => console.log("c", c))
  .catch((e) => e.message)
  .then((d) => console.log(d))
  .finally(() => console.log("fin"));`,
  steps: [
    { id: "zostavenie", title: "Zostavenie reťaze", lines: [1, 2, 3, 6, 7, 8, 9],
      state: retaz(start),
      explain: "Každé `then`, `catch` a `finally` vráti nový Promise. Callbacky ešte nebežali, ani pri splnenom Promise." },
    { id: "krat", title: "Hodnota ide ďalej", lines: [2],
      state: retaz(start, krat),
      explain: "Návratová hodnota callbacku je vstupom ďalšieho článku." },
    { id: "throw", title: "throw v strede", lines: [3, 4, 5],
      state: retaz(start, krat, hod),
      explain: "Vyhodená chyba zamietne Promise, ktorý tento `then` vrátil." },
    { id: "skip", title: "Preskočený then", lines: [6],
      predict: { question: "Spustí sa `.then(c)` po vyhodenej chybe?", options: ["Áno, s `undefined`", "Nie, preskočí sa"], answer: 1 },
      state: retaz(start, krat, hod, skip),
      explain: "Zamietnutie prejde cez `then` bez obsluhy chyby. Jeho callback sa nezavolá." },
    { id: "catch", title: "catch", lines: [7],
      state: retaz(start, krat, hod, skip, chyt),
      explain: "`catch` dostane chybu. Hodnota, ktorú vráti, reťaz opäť splní." },
    { id: "then-d", title: "Po catch", lines: [8],
      state: retaz(start, krat, hod, skip, chyt, dalej),
      log: [{ line: 8, text: "chyba 20" }],
      explain: "Po zotavení sa ďalšie `then` vykonávajú normálne." },
    { id: "finally", title: "finally", lines: [9],
      state: retaz(start, krat, hod, skip, chyt, dalej, ["done"]),
      log: [{ line: 9, text: "fin" }],
      explain: "`finally` sa spustí po splnení aj po zamietnutí a nedostane hodnotu." },
  ],
})

/* D · async/await */

export const prepis = linkedCode({
  left: {
    label: "Reťaz then",
    code: `Promise.resolve(2)
  .then((a) => a * 10)
  .then((b) => {
    throw new Error("chyba " + b);
  })
  .then((c) => console.log("c", c))
  .catch((e) => e.message)
  .then((d) => console.log(d))
  .finally(() => console.log("fin"));`,
  },
  right: {
    label: "async a await",
    code: `async function spusti() {
  try {
    const a = await Promise.resolve(2);
    const b = a * 10;
    const c = await Promise.reject(
      new Error("chyba " + b));
    console.log("c", c);
  } catch (e) {
    console.log(e.message);
  } finally {
    console.log("fin");
  }
}
spusti();`,
  },
  links: [
    { id: "hodnota", label: "hodnota", left: [1, 2], right: [3, 4],
      note: "`await` vráti hodnotu splneného Promise. Ďalší riadok nahrádza callback `then`." },
    { id: "chyba", label: "chyba", left: [3, 4, 5], right: [5, 6],
      note: "`await` na zamietnutom Promise vyhodí chybu na tomto riadku." },
    { id: "preskocene", label: "preskočené", left: [6], right: [7],
      note: "Riadok po chybe sa nevykoná, rovnako ako preskočený `then`." },
    { id: "catch", label: "catch", left: [7, 8], right: [8, 9],
      note: "`catch` v reťazi a blok `catch` zachytia tú istú chybu." },
    { id: "finally", label: "finally", left: [9], right: [10, 11],
      note: "`finally` sa vykoná v oboch prípadoch." },
  ],
})

const skript: LaneItem = { id: "skript", label: "skript (task)" }
const fn: LaneItem = { id: "fn", label: "pozdrav()" }
const ramec = (id: string, label: string): LaneItem => ({ id, label })

export const cakanie = traceScenario({
  view: lanesView,
  verify: verifyLanes,
  code: `const p = new Promise((resolve) => {
  console.log("executor");
  resolve("Anna");
});
async function pozdrav() {
  console.log("pred await");
  const meno = await p;
  console.log("po await", meno);
}
pozdrav();
console.log("za volaním");`,
  steps: [
    { id: "executor", title: "Executor", lines: [1, 2, 3, 4],
      state: laneState("script", { stack: [skript, ramec("executor", "executor")] }),
      log: [{ line: 2, text: "executor" }],
      explain: "Funkcia v `new Promise` sa vykoná hneď a synchrónne. `p` je po nej splnený." },
    { id: "volanie", title: "Volanie async funkcie", lines: [5, 6, 10],
      state: laneState("script", { stack: [skript, fn] }),
      log: [{ line: 6, text: "pred await" }],
      explain: "Telo `async` funkcie beží synchrónne až po prvé `await`." },
    { id: "await", title: "await", lines: [7],
      predict: { question: "`p` je už splnený. Vypíše sa `po await` hneď?", options: ["Áno", "Nie, až po skripte"], answer: 1 },
      state: laneState("script", { stack: [skript], micro: [fn] }),
      explain: "`await` vždy pokračuje v microtasku, aj pri splnenom Promise. Funkcia zatiaľ opustí stack." },
    { id: "za", title: "Kód za volaním", lines: [11],
      state: laneState("script", { stack: [skript, ramec("log", "console.log(…)")], micro: [fn] }),
      log: [{ line: 11, text: "za volaním" }],
      explain: "Volajúci kód pokračuje, lebo dostal Promise a nečaká." },
    { id: "koniec", title: "Skript skončil", lines: [11],
      state: laneState("idle", { micro: [fn] }),
      explain: "Call Stack je prázdny. V Microtask Queue čaká zvyšok funkcie." },
    { id: "navrat", title: "Funkcia pokračuje", lines: [8, 9],
      state: laneState("micro", { stack: [fn] }),
      log: [{ line: 8, text: "po await Anna" }],
      explain: "Funkcia sa vráti na stack a pokračuje za `await` s hodnotou v `meno`." },
  ],
})

export const kviz = [
  { question: "Čo sa stane pri druhom volaní `resolve` alebo `reject`?", options: ["Stav sa prepíše", "Nič, stav je už vyrovnaný", "Vznikne chyba"], answer: 1,
    explain: "Promise sa vyrovná iba raz." },
  { question: "Kedy sa spustí funkcia v `new Promise(…)`?", options: ["Hneď, synchrónne", "V microtasku", "Po zavolaní `then`"], answer: 0,
    explain: "Asynchrónne sú až callbacky `then`, `catch` a `finally`." },
  { question: "Ktorý článok sa spustí po `throw` v `then`?", options: ["Ďalší `then`", "Najbližší `catch`"], answer: 1,
    explain: "`then` bez obsluhy chyby zamietnutie iba prepustí ďalej." },
  { question: "Ako sa vyrovná `Promise.race`?", options: ["Podľa prvého vyrovnaného Promise, aj zamietnutého", "Podľa prvého splneného"], answer: 0,
    explain: "Prvé splnenie hľadá `Promise.any`." },
  { question: "Kedy pokračuje funkcia po `await` splneného Promise?", options: ["Hneď", "V microtasku po dokončení bežiaceho kódu"], answer: 1,
    explain: "`await` vždy uvoľní stack." },
]

export const tahak = `const p = new Promise((resolve, reject) => {});
p.then(a).catch(b).finally(c);

async function f() {
  try {
    const hodnota = await p;
  } catch (chyba) {}
}

Promise.all([p, q]);        // všetky, 1. chyba
Promise.race([p, q]);       // prvý vyrovnaný
Promise.allSettled([p, q]); // všetky výsledky
Promise.any([p, q]);        // prvý splnený`

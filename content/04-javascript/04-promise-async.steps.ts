import { linkedCode } from "@/lib/scenario/linked-code"
import { traceScenario } from "@/lib/scenario/trace"
import { callbacksView, type CallState } from "@/lib/scenario/trace-callbacks"
import { laneState, lanesView, verifyLanes, type LaneItem } from "@/lib/scenario/trace-lanes"
import { verifyConsole } from "@/lib/scenario/trace-verify"

/* A · vnorené callbacky */

const UROVNE = [
  { fn: "nacitaj", source: '"Anna"', arg: '"Anna"', params: ["e1", "meno"], values: ["null", '"Anna"'] },
  { fn: "nacitaj", source: 'meno + " #7"', arg: '"Anna #7"', params: ["e2", "obj"], values: ["null", '"Anna #7"'] },
  { fn: "nacitaj", source: 'obj + " kniha"', arg: '"Anna #7 kniha"', params: ["e3", "d"], values: ["null", '"Anna #7 kniha"'] },
] as const
/** Stav, v ktorom prebehlo `done` callbackov; nasledujúce volanie čaká. */
const volania = (done: number, extra: Pick<CallState, "errors"> = {}): CallState => ({
  levels: UROVNE.map((u, i) => ({ ...u, status: i < done ? "done" : i === done ? "waiting" : "planned" })),
  body: "setTimeout(() => hotovo(null, h))",
  last: { code: "console.log(d)", done: done === UROVNE.length },
  ...extra,
})

export const callbacky = traceScenario({
  view: callbacksView,
  verify: verifyConsole,
  code: `function nacitaj(h, hotovo) {
  // setTimeout: spustí funkciu neskôr
  // hotovo: callback, dostane h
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
    { id: "prve", title: "Prvé volanie", lines: [1, 2, 3, 4, 5, 6],
      state: volania(0),
      explain: "`nacitaj` výsledok nevracia, iba naplánuje šípkovú funkciu. Tá neskôr zavolá `hotovo`, teda callback 1." },
    { id: "druhe", title: "Druhá úroveň", lines: [7, 8],
      state: volania(1),
      explain: "Callback 1 dostal `meno`. Druhé volanie ho potrebuje, preto musí byť zapísané vo vnútri callbacku 1." },
    { id: "tretie", title: "Tretia úroveň", lines: [9, 10],
      state: volania(2),
      explain: "Callback 2 dostal `obj` a z neho vznikne tretie volanie. Každý ďalší krok pridá odsadenie a vlastnú kontrolu chyby." },
    { id: "vysledok", title: "Výsledok", lines: [11, 12],
      state: volania(3),
      log: [{ line: 12, text: "Anna #7 kniha" }],
      explain: "Konečná hodnota `d` existuje iba v najhlbšom callbacku. Kód mimo neho ju nevidí." },
    { id: "chyby", title: "Ošetrenie chýb", lines: [7, 9, 11, 13, 14, 15],
      state: volania(3, { errors: true }),
      note: ["kontrola chyby if je v kóde 3×"],
      explain: "Chyba sa neprenesie vyššie sama. Ak `if` na niektorej úrovni chýba, chyba ostane nepovšimnutá." },
  ],
})

/* C · async/await */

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
const casovac: LaneItem = { id: "casovac", label: "callback časovača", line: 3 }
const zvysok: LaneItem = { id: "zvysok", label: "zvyšok pozdrav()" }
const caka = { webapi: [{ ...casovac, detail: "časovač 1000 ms" }], paused: "pozdrav()" }

export const cakanie = traceScenario({
  view: lanesView,
  verify: verifyLanes,
  code: `const nacitaj = (h) =>
  new Promise((resolve) => {
    setTimeout(() => resolve(h), 1000);
  });

async function pozdrav() {
  console.log("pred await");
  const meno = await nacitaj("Anna");
  console.log("po await", meno);
}
pozdrav();
console.log("za volaním");`,
  steps: [
    { id: "volanie", title: "Volanie async funkcie", lines: [7, 11],
      state: laneState("script", { stack: [skript, { id: "fn", label: "pozdrav()" }] }),
      log: [{ line: 7, text: "pred await" }],
      explain: "Telo `async` funkcie beží po prvé `await` ako bežná funkcia." },
    { id: "await", title: "await", lines: [3, 8],
      state: laneState("script", { stack: [skript], ...caka }),
      explain: "Funkcia v `new Promise` sa vykoná hneď a spustí časovač. Promise je `pending`, preto `await` pozastaví `pozdrav` a tá opustí Call Stack." },
    { id: "za", title: "Kód za volaním", lines: [12],
      state: laneState("script", { stack: [skript, { id: "log", label: "console.log(…)" }], ...caka }),
      log: [{ line: 12, text: "za volaním" }],
      explain: "`pozdrav` pri `await` vrátila vlastný Promise. Kód za volaním preto pokračuje hneď." },
    { id: "volno", title: "Vlákno je voľné", lines: [3],
      state: laneState("idle", caka),
      explain: "Skript skončil, časovač ešte beží. Stránka medzitým reaguje na kliknutia." },
    { id: "vyprsal", title: "Časovač uplynul", lines: [3],
      state: laneState("idle", { task: [casovac], paused: "pozdrav()" }),
      explain: "Po sekunde zaradí prehliadač callback časovača do Task Queue." },
    { id: "resolve", title: "resolve", lines: [3],
      note: ["Promise: pending → fulfilled"],
      state: laneState("task", { stack: [casovac], micro: [zvysok] }),
      explain: "`resolve(h)` splní Promise hodnotou `\"Anna\"`. Zvyšok funkcie za `await` sa zaradí do Microtask Queue." },
    { id: "navrat", title: "Funkcia pokračuje", lines: [9],
      note: ['meno: "Anna"'],
      state: laneState("micro", { stack: [{ ...zvysok, detail: 'meno = "Anna"' }] }),
      log: [{ line: 9, text: "po await Anna" }],
      explain: "`await` vráti hodnotu Promise do `meno` a funkcia pokračuje ďalším riadkom." },
  ],
})

export const kviz = [
  { question: "Čo sa stane pri druhom volaní `resolve` alebo `reject`?", options: ["Stav sa prepíše", "Nič, stav je už vyrovnaný", "Vznikne chyba"], answer: 1,
    explain: "Promise sa vyrovná iba raz." },
  { question: "Kedy sa spustí funkcia v `new Promise(…)`?", options: ["Hneď, synchrónne", "V microtasku", "Po zavolaní `then`"], answer: 0,
    explain: "Asynchrónne sú až callbacky `then`, `catch` a `finally`." },
  { question: "Ktorý článok sa spustí po `throw` v `then`?", options: ["Ďalší `then`", "Najbližší `catch`"], answer: 1,
    explain: "`then` bez obsluhy chyby zamietnutie iba prepustí ďalej." },
  { question: "Kedy pokračuje funkcia po `await` splneného Promise?", options: ["Hneď", "V microtasku po dokončení bežiaceho kódu"], answer: 1,
    explain: "`await` vždy uvoľní stack." },
]

export const tahak = `const p = new Promise((resolve, reject) => {});
p.then(a).catch(b).finally(c);

async function f() {
  try {
    const hodnota = await p;
  } catch (chyba) {}
}`

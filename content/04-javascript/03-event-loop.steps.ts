import { orderQuestion } from "@/lib/scenario/order-question"
import { traceScenario } from "@/lib/scenario/trace"
import { laneState, lanesView, verifyLanes, type LaneItem, type LaneState } from "@/lib/scenario/trace-lanes"

const trace = (code: string, steps: Parameters<typeof traceScenario<LaneState>>[0]["steps"]) =>
  traceScenario({ view: lanesView, code, steps, verify: verifyLanes })

const script: LaneItem = { id: "skript", label: "skript (task)" }
const frame = (id: string, label: string): LaneItem => ({ id, label })
const callback = (name: string, line: number, detail?: string): LaneItem => ({
  id: `cb-${name.toLowerCase()}`, label: `callback ${name}`, line, ...(detail && { detail }),
})
const timer = (name: string, line: number) => callback(name, line, "časovač 0 ms")

const order = (values: string[], shuffled: string[], explain: string) =>
  orderQuestion({
    items: shuffled.map((value) => ({ id: `v-${value.toLowerCase()}`, label: `\`${value}\`` })),
    answer: values.map((value) => `v-${value.toLowerCase()}`),
    explain,
  })

const b1 = callback("B", 2)
const casovac = trace(
  `console.log("A");
setTimeout(() => {
  console.log("B");
}, 0);
console.log("C");`,
  [
    { id: "a", title: "Výpis A", lines: [1],
      state: laneState("script", { stack: [script, frame("log-a", 'console.log("A")')] }),
      log: [{ line: 1, text: "A" }],
      explain: "Aj samotný skript je task. Jeho príkazy sa vykonávajú na Call Stacku jeden po druhom." },
    { id: "casovac", title: "setTimeout", lines: [2, 3, 4],
      state: laneState("script", { stack: [script, frame("timeout", "setTimeout(…)")], webapi: [timer("B", 2)] }),
      explain: "`setTimeout` odovzdá callback časovaču prehliadača a hneď skončí. Callback sa zatiaľ nevykoná." },
    { id: "vyprsal", title: "Časovač uplynul", lines: [4],
      state: laneState("script", { stack: [script], task: [b1] }),
      explain: "Po uplynutí oneskorenia zaradí prehliadač callback do Task Queue. Skript ešte beží, preto callback čaká." },
    { id: "c", title: "Výpis C", lines: [5],
      state: laneState("script", { stack: [script, frame("log-c", 'console.log("C")')], task: [b1] }),
      log: [{ line: 5, text: "C" }],
      explain: "Skript pokračuje, hoci časovač s 0 ms už uplynul." },
    { id: "koniec", title: "Skript skončil", lines: [5],
      state: laneState("idle", { task: [b1] }),
      explain: "Task so skriptom skončil a Call Stack je prázdny. Až teraz môže event loop vybrať ďalší task." },
    { id: "task", title: "Ďalší task", lines: [3],
      state: laneState("task", { stack: [b1] }),
      log: [{ line: 3, text: "B" }],
      explain: "Event loop presunie najstarší task na Call Stack. Preto sa `B` vypíše po `C`." },
  ]
)

const b2 = callback("B", 2)
const c2 = callback("C", 5)
const mikrotask = trace(
  `console.log("A");
setTimeout(() => {
  console.log("B");
}, 0);
Promise.resolve().then(() => {
  console.log("C");
});
console.log("D");`,
  [
    { id: "a", title: "Výpis A", lines: [1],
      state: laneState("script", { stack: [script, frame("log-a", 'console.log("A")')] }),
      log: [{ line: 1, text: "A" }],
      explain: "Skript beží ako prvý task." },
    { id: "casovac", title: "setTimeout", lines: [2, 3, 4],
      state: laneState("script", { stack: [script, frame("timeout", "setTimeout(…)")], webapi: [timer("B", 2)] }),
      explain: "Callback `B` čaká v časovači prehliadača." },
    { id: "then", title: "Promise then", lines: [5, 6, 7],
      state: laneState("script", { stack: [script, frame("then", ".then(…)")], webapi: [timer("B", 2)], micro: [c2] }),
      explain: "Promise je už splnený, ale callback `then` sa nespustí hneď. Zaradí sa do Microtask Queue." },
    { id: "vyprsal", title: "Časovač uplynul", lines: [4],
      state: laneState("script", { stack: [script], micro: [c2], task: [b2] }),
      explain: "Callback `B` prejde z časovača do Task Queue." },
    { id: "d", title: "Výpis D", lines: [8],
      state: laneState("script", { stack: [script, frame("log-d", 'console.log("D")')], micro: [c2], task: [b2] }),
      log: [{ line: 8, text: "D" }],
      explain: "Synchrónny kód skriptu má prednosť pred všetkými čakajúcimi callbackmi." },
    { id: "koniec", title: "Skript skončil", lines: [8],
      state: laneState("idle", { micro: [c2], task: [b2] }),
      explain: "Call Stack je prázdny. V oboch frontoch čaká jeden callback." },
    { id: "micro", title: "Microtasky", lines: [6],
      predict: { question: "Ktorý callback sa spustí ako prvý?", options: ["`B` z Task Queue", "`C` z Microtask Queue"], answer: 1 },
      state: laneState("micro", { stack: [c2], task: [b2] }),
      log: [{ line: 6, text: "C" }],
      explain: "Po tasku sa najprv vyprázdni celá Microtask Queue." },
    { id: "task", title: "Ďalší task", lines: [3],
      state: laneState("task", { stack: [b2] }),
      log: [{ line: 3, text: "B" }],
      explain: "Keď je Microtask Queue prázdna, prehliadač môže vykresliť stránku a event loop vezme jeden task." },
  ]
)

const c2x = callback("2", 2)
const c3 = callback("3", 3)
const c4 = callback("4", 7)
const c5 = callback("5", 5)
const retazene = trace(
  `console.log(1);
setTimeout(() => console.log(2), 0);
Promise.resolve().then(() => {
  console.log(3);
  queueMicrotask(() => console.log(5));
});
queueMicrotask(() => console.log(4));
console.log(6);`,
  [
    { id: "jedna", title: "Výpis 1", lines: [1],
      state: laneState("script", { stack: [script, frame("log-1", "console.log(1)")] }),
      log: [{ line: 1, text: "1" }],
      explain: "Skript beží ako prvý task." },
    { id: "casovac", title: "setTimeout", lines: [2],
      state: laneState("script", { stack: [script, frame("timeout", "setTimeout(…)")], webapi: [timer("2", 2)] }),
      explain: "Callback `2` čaká v časovači prehliadača." },
    { id: "then", title: "Promise then", lines: [3, 4, 5, 6],
      state: laneState("script", { stack: [script, frame("then", ".then(…)")], micro: [c3], task: [c2x] }),
      explain: "Callback `then` ide do Microtask Queue. Časovač medzitým uplynul a callback `2` čaká v Task Queue." },
    { id: "qm", title: "queueMicrotask", lines: [7],
      state: laneState("script", { stack: [script, frame("qm", "queueMicrotask(…)")], micro: [c3, c4], task: [c2x] }),
      explain: "`queueMicrotask` zaradí callback na koniec tej istej Microtask Queue." },
    { id: "koniec", title: "Koniec skriptu", lines: [8],
      state: laneState("idle", { micro: [c3, c4], task: [c2x] }),
      log: [{ line: 8, text: "6" }],
      explain: "Po výpise `6` je Call Stack prázdny." },
    { id: "tri", title: "Prvý microtask", lines: [4, 5],
      predict: { question: "Callback `3` naplánuje ďalší microtask. Kedy sa spustí?", options: ["Až po tasku `2`", "Ešte pred taskom `2`"], answer: 1 },
      state: laneState("micro", { stack: [c3], micro: [c4, c5], task: [c2x] }),
      log: [{ line: 4, text: "3" }],
      explain: "Microtask pridaný počas vyprázdňovania sa zaradí na koniec frontu, teda za `4`." },
    { id: "styri", title: "Druhý microtask", lines: [7],
      state: laneState("micro", { stack: [c4], micro: [c5], task: [c2x] }),
      log: [{ line: 7, text: "4" }],
      explain: "Front sa vyberá od najstaršej položky." },
    { id: "pat", title: "Tretí microtask", lines: [5],
      state: laneState("micro", { stack: [c5], task: [c2x] }),
      log: [{ line: 5, text: "5" }],
      explain: "Event loop neprejde na task, kým Microtask Queue nie je prázdna." },
    { id: "task", title: "Ďalší task", lines: [2],
      state: laneState("task", { stack: [c2x] }),
      log: [{ line: 2, text: "2" }],
      explain: "Až po všetkých microtaskoch sa spustí callback časovača." },
  ]
)

export const uryvky = [
  { id: "casovac", label: "Code 1 · časovač", scenario: casovac,
    order: order(["A", "C", "B"], ["A", "B", "C"], "Callback časovača je task, spustí sa až po celom skripte.") },
  { id: "microtask", label: "Code 2 · Promise", scenario: mikrotask,
    order: order(["A", "D", "C", "B"], ["A", "B", "C", "D"], "Najprv skript, potom všetky microtasky, potom jeden task.") },
  { id: "front", label: "Code 3 · queueMicrotask", scenario: retazene,
    order: order(["1", "6", "3", "4", "5", "2"], ["1", "2", "3", "4", "5", "6"], "Aj microtask pridaný z microtasku sa spustí skôr ako task.") },
]

export const kviz = [
  { question: "Čo urobí event loop po dokončení tasku?", options: ["Vezme ďalší task", "Spustí všetky microtasky", "Spustí jeden microtask a potom task"], answer: 1,
    explain: "Microtask Queue sa vyprázdni celá, aj s položkami pridanými počas vyprázdňovania." },
  { question: "Kam ide callback po zavolaní `setTimeout(fn, 0)`?", options: ["Priamo na Call Stack", "Najprv do časovača prehliadača, potom do Task Queue", "Do Microtask Queue"], answer: 1,
    explain: "Aj nulové oneskorenie ide cez časovač a task." },
  { question: "Čo sa stane s kliknutím počas dlhého výpočtu na hlavnom vlákne?", options: ["Stratí sa", "Obsluha počká vo fronte a spustí sa potom", "Preruší výpočet"], answer: 1,
    explain: "Bežiaci JavaScript nič nepreruší, obsluha kliknutia je ďalší task." },
  { question: "Ktorá z týchto možností vykoná výpočet mimo hlavného vlákna?", options: ["`setTimeout`", "`Promise`", "Web Worker"], answer: 2,
    explain: "`setTimeout` a `Promise` iba menia poradie na tom istom vlákne." },
]

export const tahak = `// 1. skript (task)
// 2. všetky microtasky
// 3. prehliadač môže vykresliť
// 4. jeden task, potom znova 2.

setTimeout(() => {}, 0);           // task
Promise.resolve().then(() => {});  // microtask
queueMicrotask(() => {});          // microtask
new Worker("worker.js");           // iné vlákno`

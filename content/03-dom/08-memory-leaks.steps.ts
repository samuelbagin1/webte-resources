import { traceScenario } from "@/lib/scenario/trace"
import { ref } from "@/lib/scenario/trace-memory"
import { reachView, verifyReach, type ReachState } from "@/lib/scenario/trace-reach"

const places = {
  0: { name: "window", col: 1, row: 1 },
  1: { name: "app", col: 2, row: 1 },
  2: { name: "kosik", col: 3, row: 1 },
  3: { name: "user", col: 3, row: 2 },
  4: { name: "A", col: 2, row: 3 },
  5: { name: "B", col: 3, row: 3 },
}

const state = (
  vars: ReachState["vars"],
  objects: ReachState["objects"],
  phase?: ReachState["phase"]
): ReachState => ({ vars: { window: ref(0), ...vars }, objects, places, phase })

const win = { app: ref(1) }
const app = { kosik: ref(2), user: ref(3) }
const appBez = { kosik: ref(2), user: null }
const data = { 2: { ks: 1 }, 3: { meno: "Anna" } }
const start = { 0: win, 1: app, ...data }
const dvojica = { 4: { meno: "A" }, 5: { meno: "B" } }
const cyklus = { 4: { meno: "A", druhy: ref(5) }, 5: { meno: "B", druhy: ref(4) } }
const premenne = { a: ref(4), b: ref(5) }
const zrusene = { a: null, b: null }
const odpojene = { 0: win, 1: appBez, ...data, ...cyklus }

export const dosiahnutelnost = traceScenario({
  view: reachView,
  verify: verifyReach,
  code: `window.app = {
  kosik: { ks: 1 },
  user: { meno: "Anna" },
};
let a = { meno: "A" };
let b = { meno: "B" };
a.druhy = b;
b.druhy = a;
window.app.user = null;
a = null;
b = null;
// GC spúšťa engine, nie kód:
// mark: označí dosiahnuteľné
// sweep: uvoľní neoznačené`,
  steps: [
    { id: "objekty", title: "Objekty vo window", lines: [1, 2, 3, 4],
      state: state({}, start),
      explain: "`window.app` drží odkaz na objekt a ten na ďalšie dva. Ku všetkým vedie cesta od koreňa." },
    { id: "premenne", title: "Dve premenné", lines: [5, 6],
      state: state(premenne, { ...start, ...dvojica }),
      explain: "Premenné skriptu sú tiež korene. Objekty `A` a `B` sú dosiahnuteľné cez `a` a `b`." },
    { id: "cyklus", title: "Vzájomné odkazy", lines: [7, 8],
      state: state(premenne, { ...start, ...cyklus }),
      explain: "`A` a `B` teraz odkazujú aj na seba navzájom. Vznikol cyklus." },
    { id: "user", title: "Zruš odkaz na user", lines: [9],
      state: state(premenne, odpojene),
      explain: "Na objekt `user` už nič neodkazuje. Je nedosiahnuteľný, ale v pamäti ešte môže byť." },
    { id: "korene", title: "Zruš a aj b", lines: [10, 11],
      state: state(zrusene, odpojene),
      explain: "Cyklus ostal, ale od koreňa k nemu nevedie cesta. `A` aj `B` sú nedosiahnuteľné." },
    { id: "mark", title: "Mark: označ dosiahnuteľné", lines: [12, 13],
      predict: { question: "`A` a `B` odkazujú na seba. Označí ich mark?", options: ["Áno", "Nie"], answer: 1 },
      state: state(zrusene, odpojene, "mark"),
      explain: "Mark vychádza iba z koreňov. Vzájomné odkazy objekt nedosiahnuteľný od koreňa nezachránia." },
    { id: "sweep", title: "Sweep: uvoľni ostatné", lines: [14],
      state: state(zrusene, { 0: win, 1: appBez, 2: { ks: 1 } }, "sweep"),
      explain: "Sweep uvoľní neoznačené objekty. Čo je dosiahnuteľné, ostane, aj keď to aplikácia už nepotrebuje." },
  ],
})

export const kviz = [
  { question: "Kedy smie GC uvoľniť objekt?", options: ["Keď ho aplikácia prestane používať", "Keď k nemu nevedie cesta odkazov od koreňov", "Keď na neho neodkazuje žiadny iný objekt"], answer: 1,
    explain: "Rozhoduje dosiahnuteľnosť od koreňov, nie to, či objekt ešte potrebuješ, ani počet odkazov." },
  { question: "Dva objekty odkazujú iba na seba. Čo platí?", options: ["Ostanú v pamäti navždy", "GC ich môže uvoľniť"], answer: 1,
    explain: "Od koreňa k cyklu nevedie cesta, preto ho mark neoznačí." },
  { question: "Prvok odstránil `li.remove()` a je uložený v poli `zoznam`. Uvoľní sa?", options: ["Áno, už nie je na stránke", "Nie, kým ho drží `zoznam`"], answer: 1,
    explain: "Odstránenie zo stránky neruší odkazy z JavaScriptu." },
  { question: "Ktorý poslucháč drží svoju closure aj po zmiznutí prvku zo stránky?", options: ["Poslucháč na `window`", "Poslucháč na samotnom prvku, na ktorý už nič neodkazuje"], answer: 0,
    explain: "`window` ostáva dosiahnuteľné. Prvok aj s jeho poslucháčom sa stane nedosiahnuteľným." },
  { question: "Kedy je `WeakMap` oprava úniku v cache?", options: ["Keď je kľúčom samotný objekt, ktorého údaje cache drží", "Vždy, aj s reťazcovým kľúčom"], answer: 0,
    explain: "Kľúč `WeakMap` musí byť objekt alebo neregistrovaný `symbol`; reťazec ním byť nemôže." },
]

export const tahak = `const ac = new AbortController();
window.addEventListener("resize",
  obsluha, { signal: ac.signal });
ac.abort();            // zruší ho

const id = setInterval(krok, 1000);
clearInterval(id);

let data = [];         // nie: data = []

const udaje = new WeakMap();
udaje.set(prvok, info); // slabý kľúč`

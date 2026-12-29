/** Reťaz `then`, `catch` a `finally` pre testy `verifyChain` a `chainDiff`; lekcia ju už neobsahuje. */
import { traceScenario } from "@/lib/scenario/trace"
import { chainView, verifyChain, type ChainLink, type ChainState, type LinkStatus } from "@/lib/scenario/trace-chain"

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

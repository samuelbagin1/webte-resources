/** Texty štyroch únikov: názov, čo drží objekt a prečo. */

import type { LeakId, LeakVariant } from "./leak-sources"

/** Cesta odkazov od koreňa; `edges[i]` vedie z `nodes[i]` do `nodes[i + 1]`. */
export interface HolderPath {
  nodes: string[]
  edges: string[]
  /** Index šípky, ktorú oprava prerušila alebo ktorá nedrží (slabá). */
  broken?: number
  note: string
}

/** Opis jedného variantu. */
export interface LeakInfo {
  explain: string
  path: HolderPath
}

/** Poradie a názvy záložiek. */
export const LEAK_TABS: { id: LeakId; label: string; unit: string }[] = [
  { id: "listener", label: "Poslucháč", unit: "polia pole" },
  { id: "interval", label: "Interval", unit: "polia pole" },
  { id: "detached", label: "Odpojené prvky", unit: "prvky li" },
  { id: "global", label: "Globálna premenná", unit: "polia v data" },
]

/** Vysvetlenie a cesta odkazov pre každý variant. */
export const LEAK_INFO: Record<LeakId, Record<LeakVariant, LeakInfo>> = {
  listener: {
    unik: {
      explain: "`window` žije, kým žije stránka, a drží zaregistrovanú funkciu `obsluha`. Tá cez closure drží `pole`.",
      path: { nodes: ["window", "obsluha()", "pole"], edges: ["zoznam poslucháčov", "closure"], note: "Každé volanie pridá ďalšiu takúto cestu." },
    },
    oprava: {
      explain: "`ac.abort()` zruší registráciu. K `obsluha` ani `pole` už z `window` nevedie cesta.",
      path: { nodes: ["window", "obsluha()", "pole"], edges: ["zrušené cez abort()", "closure"], broken: 0, note: "obsluha a pole sú nedosiahnuteľné, GC ich môže uvoľniť." },
    },
  },
  interval: {
    unik: {
      explain: "Naplánovaný interval drží callback aj jeho closure. Kým ho nezruší `clearInterval`, `pole` sa neuvoľní.",
      path: { nodes: ["window", "callback", "pole"], edges: ["aktívny interval", "closure"], note: "Každé volanie pridá ďalší interval." },
    },
    oprava: {
      explain: "`clearInterval(id)` interval zruší, prehliadač už callback nedrží.",
      path: { nodes: ["window", "callback", "pole"], edges: ["zrušené cez clearInterval", "closure"], broken: 0, note: "callback a pole sú nedosiahnuteľné, GC ich môže uvoľniť." },
    },
  },
  detached: {
    unik: {
      explain: "`li.remove()` odoberie prvok zo stránky, nie z pamäte. Pole `odstranene` naň stále odkazuje.",
      path: { nodes: ["window", "odstranene", "odpojený li"], edges: ["premenná skriptu", "prvok poľa"], note: "Prvok nie je v dokumente, ale je dosiahnuteľný." },
    },
    oprava: {
      explain: "`WeakMap` drží kľúč slabo: údaje k prvku existujú iba dovtedy, kým prvok drží niekto iný. Funguje to, lebo kľúčom je samotný prvok.",
      path: { nodes: ["window", "udaje (WeakMap)", "odpojený li"], edges: ["premenná skriptu", "slabý kľúč, nedrží"], broken: 1, note: "li je nedosiahnuteľný, GC ho môže uvoľniť spolu s údajmi." },
    },
  },
  global: {
    unik: {
      explain: "Priradenie bez `let` vytvorí v neprísnom režime vlastnosť `window.data`. Drží posledné pole, kým žije stránka.",
      path: { nodes: ["window", "pole"], edges: ["vlastnosť data"], note: "Ďalšie volanie prepíše odkaz, držané je stále jedno pole." },
    },
    oprava: {
      explain: "`let` vytvorí lokálnu premennú, ktorá po návrate z funkcie pole nedrží. V prísnom režime a v moduloch zápis bez deklarácie vyhodí `ReferenceError`.",
      path: { nodes: ["window", "data (lokálna)", "pole"], edges: ["funkcia skončila", "premenná"], broken: 0, note: "pole je nedosiahnuteľné, GC ho môže uvoľniť." },
    },
  },
}

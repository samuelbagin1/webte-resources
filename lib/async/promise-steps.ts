/** Kroky ukážky Promise: kadiaľ cesta vedie, ktoré riadky kódu k nej patria a čo sa vypíše. */
import { PROMISE_END, type PromiseOutcome } from "./promise-source"

/** Uzol diagramu. */
export type PromiseNode = "call" | "pending" | "fulfilled" | "rejected" | ".then" | ".catch" | ".finally"

export type PromiseStep = {
  node: PromiseNode
  title: string
  explain: string
  /** Riadky zobrazeného zdroja, od 1. */
  lines: number[]
  /** Výpis do konzoly v tomto kroku. */
  output?: string
}

const START: PromiseStep[] = [
  { node: "call", title: "Volanie", lines: [8], explain: "`nacitaj` hneď vráti Promise. `.then`, `.catch` a `.finally` sa naň iba pripoja, zatiaľ nebežia." },
  { node: "pending", title: "Čakanie", lines: [3, 5], explain: "Promise je `pending`. O sekundu ho `setTimeout` vyrovná." },
]
const finallyStep = (after: string): PromiseStep => ({
  node: ".finally", title: "Hotovo", lines: [11], output: PROMISE_END,
  explain: `\`.finally\` beží po \`${after}\` a nedostane hodnotu. Až teraz prebehla celá cesta.`,
})

/** Cesta podľa výsledku načítania. */
export const PROMISE_STEPS: Record<PromiseOutcome, PromiseStep[]> = {
  ok: [
    ...START,
    { node: "fulfilled", title: "Splnenie", lines: [4], explain: "`resolve(h)` zmení stav na `fulfilled` a uloží hodnotu. Ešte sa nič nevypísalo." },
    { node: ".then", title: "Hodnota", lines: [9], output: "Anna", explain: "`.then` dostal hodnotu do `meno` a vypísal ju. `.catch` sa preskočí, lebo chyba nenastala." },
    finallyStep(".then"),
  ],
  fail: [
    ...START,
    { node: "rejected", title: "Zamietnutie", lines: [4], explain: "`reject(…)` zmení stav na `rejected` a uloží chybu. Ešte sa nič nevypísalo." },
    { node: ".catch", title: "Chyba", lines: [10], output: "chyba", explain: "`.then` sa preskočil. `.catch` dostal chybu do `e` a vypísal jej správu." },
    finallyStep(".catch"),
  ],
}

/** Uložená hodnota alebo chyba. */
export const PROMISE_VALUE: Record<PromiseOutcome, string> = { ok: '"Anna"', fail: "Error: chyba" }

/** `done` dostane prejdená cesta až po poslednom kroku. */
export type NodeMark = "waiting" | "active" | "passed" | "skipped" | "done"

const ALTERNATIVES: PromiseNode[] = ["fulfilled", "rejected", ".then", ".catch"]

/** Stav uzla po `count` krokoch. */
export function nodeMark(outcome: PromiseOutcome, count: number, node: PromiseNode): NodeMark {
  const steps = PROMISE_STEPS[outcome]
  const at = steps.findIndex((s) => s.node === node)
  if (at < 0) return count >= 3 && ALTERNATIVES.includes(node) ? "skipped" : "waiting"
  if (at >= count) return "waiting"
  if (count === steps.length) return "done"
  return at === count - 1 ? "active" : "passed"
}

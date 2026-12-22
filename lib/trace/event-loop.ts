/**
 * Virtuálne časovače a poradie behu ako v prehliadači: skript je prvý task, po
 * každom tasku sa vyprázdnia všetky microtasky (`microtaskMode: "afterEvaluate"`),
 * potom nasleduje časovač s najnižším časom, pri zhode skôr naplánovaný.
 */

import { createContext, runInContext } from "node:vm"

/** Najviac taskov jedného behu; viac znamená nekonečné plánovanie. */
export const MAX_TASKS = 1000
/** Časový limit jedného tasku vrátane jeho microtaskov v ms. */
const TASK_TIMEOUT = 1000

type Timer = { at: number; order: number; task: () => void }

/** Vytvorí kontext s vlastným frontom microtaskov a virtuálnymi časovačmi. */
export function eventLoop(globals: Record<string, unknown>) {
  const context = createContext(globals, { microtaskMode: "afterEvaluate" })
  const timers: Timer[] = []
  let now = 0
  let order = 0

  const run = (code: string, filename: string) =>
    runInContext(code, context, { filename, timeout: TASK_TIMEOUT })

  function timer(task: () => void, delay = 0): number {
    timers.push({ at: now + Math.max(0, Number(delay) || 0), order: ++order, task })
    return order
  }

  function drain(): void {
    for (let count = 0; timers.length; count++) {
      if (count === MAX_TASKS) throw new Error(`Viac ako ${MAX_TASKS} taskov, kód neskončí.`)
      timers.sort((a, b) => a.at - b.at || a.order - b.order)
      const next = timers.shift()!
      now = next.at
      context.__task = next.task
      run("__task()", "task.js")
    }
  }

  return { run, timer, drain }
}

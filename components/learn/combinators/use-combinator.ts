"use client"

import { useCallback, useEffect, useRef, useState } from "react"

import { TASKS, combinatorSource, type Combinator } from "@/lib/async/combinator-source"
import { runSource } from "@/lib/async/run-source"

/** Priebeh úloh a výsledok spoločného Promise. */
export type CombinatorRun = {
  elapsed: number
  /** Stav úlohy podľa poradia v `TASKS`; chýba, kým beží. */
  tasks: ("fulfilled" | "rejected" | undefined)[]
  result?: { line: string; at: number; running: string[] }
}

const START: CombinatorRun = { elapsed: 0, tasks: TASKS.map(() => undefined) }

/** Spúšťa zobrazený zdroj a sleduje jednotlivé úlohy aj spoločný výsledok. */
export function useCombinator() {
  const [run, setRun] = useState<CombinatorRun | null>(null)
  const timers = useRef<number[]>([])

  const stop = useCallback(() => {
    timers.current.forEach((id) => window.clearTimeout(id))
    timers.current = []
  }, [])
  useEffect(() => stop, [stop])

  function start(kind: Combinator, failing?: string) {
    stop()
    const began = performance.now()
    const states: CombinatorRun["tasks"] = [...START.tasks]
    let result: CombinatorRun["result"]
    const publish = () => setRun({ elapsed: performance.now() - began, tasks: [...states], result })
    const tick = () => {
      publish()
      if (states.some((s) => !s)) timers.current.push(window.setTimeout(tick, 60))
    }
    const log = (...args: unknown[]) => {
      const running = TASKS.filter((_, i) => !states[i]).map((t) => t.name)
      result = { line: args.map(String).join(" "), at: performance.now() - began, running }
      publish()
    }
    const later = (task: () => void, ms: number) => timers.current.push(window.setTimeout(task, ms))
    const tasks = runSource<Promise<unknown>[]>(
      combinatorSource(kind, failing),
      { console: { log }, setTimeout: later },
      "ulohy"
    )
    // Pozorovatelia sú pripojení po kombinátore, preto vidia úlohu až po ňom.
    tasks.forEach((task, i) => {
      const settle = (status: "fulfilled" | "rejected") => () => {
        states[i] = status
        publish()
      }
      task.then(settle("fulfilled"), settle("rejected"))
    })
    tick()
  }

  const clear = () => {
    stop()
    setRun(null)
  }
  return { run, start, clear }
}

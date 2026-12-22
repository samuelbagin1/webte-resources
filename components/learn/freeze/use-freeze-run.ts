"use client"

import { useEffect, useRef, useState } from "react"

import { FREEZE_SOURCE, WORKER_SOURCE, type FreezeMode } from "@/lib/async/freeze-source"
import { runSource } from "@/lib/async/run-source"

/** Jeden beh ukážky; `end` chýba, kým výpočet trvá. */
export type FreezeRun = { mode: FreezeMode; start: number; end?: number }

/** Časovače a workery behov; pri odchode zo stránky sa všetky ukončia. */
function createResources() {
  const timers = new Set<number>()
  const workers = new Set<Worker>()
  let url = ""
  return {
    setTimeout: (task: (...args: unknown[]) => void, delay?: number, ...args: unknown[]) => {
      const id = window.setTimeout(() => {
        timers.delete(id)
        task(...args)
      }, delay)
      timers.add(id)
      return id
    },
    /** Náhrada `new Worker("worker.js")`: vlákno so zobrazeným obsahom súboru. */
    Worker: function DemoWorker() {
      url ||= URL.createObjectURL(new Blob([WORKER_SOURCE], { type: "text/javascript" }))
      const worker = new window.Worker(url)
      workers.add(worker)
      return worker
    },
    dispose() {
      timers.forEach((id) => window.clearTimeout(id))
      workers.forEach((worker) => worker.terminate())
      if (url) URL.revokeObjectURL(url)
      url = ""
      timers.clear()
      workers.clear()
    },
  }
}

/** Spúšťa zdroj zvoleného spôsobu na tejto stránke a meria jeho trvanie. */
export function useFreezeRun() {
  const [run, setRun] = useState<FreezeRun | null>(null)
  const resources = useRef<ReturnType<typeof createResources> | null>(null)
  const pending = useRef(0)

  useEffect(
    () => () => {
      cancelAnimationFrame(pending.current)
      window.clearTimeout(pending.current)
      resources.current?.dispose()
    },
    []
  )

  function start(mode: FreezeMode) {
    resources.current?.dispose()
    const own = (resources.current = createResources())
    setRun({ mode, start: performance.now() })
    const execute = () => {
      const started = performance.now()
      setRun({ mode, start: started })
      const done = () => setRun({ mode, start: started, end: performance.now() })
      runSource(FREEZE_SOURCE[mode], {
        console: { log: done },
        setTimeout: own.setTimeout,
        Worker: own.Worker,
      })
    }
    // Stav „počíta sa“ sa musí vykresliť skôr, než výpočet obsadí vlákno.
    pending.current = requestAnimationFrame(() => {
      pending.current = window.setTimeout(execute, 0)
    })
  }

  return { run, running: !!run && run.end === undefined, start }
}

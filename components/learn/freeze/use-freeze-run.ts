"use client"

import { useEffect, useRef, useState } from "react"

import type { FreezeRun } from "@/lib/async/freeze-results"
import { DONE, FREEZE_SOURCE, WORKER_SOURCE, type FreezeMode } from "@/lib/async/freeze-source"
import { runSource } from "@/lib/async/run-source"

/** Časovače, workery a obsluha kliku behov; pri odchode zo stránky sa všetky ukončia. */
function createResources() {
  const timers = new Set<number>()
  const workers = new Set<Worker>()
  const clicks = new AbortController()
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
    /** Náhrada `document`: tlačidlo ukážky, ktorého obsluha sa dá po behu odpojiť. */
    document: {
      querySelector: (selector: string) => ({
        addEventListener: (type: string, listener: () => void) =>
          document.querySelector(selector)?.addEventListener(type, listener, { signal: clicks.signal }),
      }),
    },
    dispose() {
      timers.forEach((id) => window.clearTimeout(id))
      workers.forEach((worker) => worker.terminate())
      if (url) URL.revokeObjectURL(url)
      url = ""
      timers.clear()
      workers.clear()
      clicks.abort()
    },
  }
}

/** Spúšťa zdroj zvoleného spôsobu na tejto stránke a meria jeho trvanie. */
export function useFreezeRun() {
  const [run, setRun] = useState<FreezeRun | null>(null)
  const [log, setLog] = useState<string[]>([])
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

  /** Vyprázdni konzolu a odpojí obsluhu predošlého behu. */
  function clear() {
    resources.current?.dispose()
    setLog([])
  }

  function start(mode: FreezeMode) {
    clear()
    const own = (resources.current = createResources())
    setRun({ mode, start: performance.now() })
    const execute = () => {
      const started = performance.now()
      setRun({ mode, start: started })
      const print = (text: string) => {
        setLog((lines) => [...lines, text])
        if (text === DONE) setRun({ mode, start: started, end: performance.now() })
      }
      runSource(FREEZE_SOURCE[mode], {
        console: { log: print },
        document: own.document,
        setTimeout: own.setTimeout,
        Worker: own.Worker,
      })
    }
    // Stav „počíta sa“ sa musí vykresliť skôr, než výpočet obsadí vlákno. Druhá snímka
    // počká na `IntersectionObserver`, ktorý by inak meranie vynuloval až po výpočte.
    pending.current = requestAnimationFrame(() => {
      pending.current = requestAnimationFrame(() => {
        pending.current = window.setTimeout(execute, 0)
      })
    })
  }

  return { run, running: !!run && run.end === undefined, log, start, clear }
}

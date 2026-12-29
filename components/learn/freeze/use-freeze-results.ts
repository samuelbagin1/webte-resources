"use client"

import { useCallback, useRef, useState } from "react"

import { addClick, NO_RESULT, overlapsRun, type FreezeResults } from "@/lib/async/freeze-results"
import type { FreezeMode } from "@/lib/async/freeze-source"

import type { FrameListener } from "./use-frame-gaps"
import { useFreezeRun } from "./use-freeze-run"

/** Spúšťa výpočet a drží posledný výsledok každého spôsobu. */
export function useFreezeResults() {
  const { run, running, log, start, clear } = useFreezeRun()
  const [results, setResults] = useState<FreezeResults>({})
  /** Najdlhší rozostup snímok behu; `null`, keď sa nemeria. */
  const longest = useRef<number | null>(null)

  function launch(mode: FreezeMode) {
    longest.current = 0
    setResults((r) => ({ ...r, [mode]: NO_RESULT }))
    start(mode)
  }

  const click = (at: number) => {
    const handled = performance.now()
    setResults((r) => addClick(r, run, at, handled))
  }

  const measure = useCallback<FrameListener>(
    (now, gap) => {
      if (!run || longest.current === null) return
      if (overlapsRun(run, now, gap)) longest.current = Math.max(longest.current, gap)
      const { mode, start: from, end } = run
      if (end === undefined || now < end) return
      // Až prvá snímka po výpočte uzavrie čas, počas ktorého stránka stála.
      const done = { frozen: longest.current, duration: end - from }
      longest.current = null
      setResults((r) => ({ ...r, [mode]: { ...(r[mode] ?? NO_RESULT), ...done } }))
    },
    [run]
  )

  return { results, running, log, clear, launch, click, measure }
}

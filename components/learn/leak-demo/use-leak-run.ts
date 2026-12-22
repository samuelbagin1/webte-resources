"use client"

import { useEffect, useRef, useState, useSyncExternalStore } from "react"

import { createLeakRun, NO_COUNTS, type LeakCounts } from "@/lib/memory/leak-run"
import { LEAK_SOURCES, type LeakId, type LeakVariant } from "@/lib/memory/leak-sources"

/** Skrytý iframe so zdrojom; `dispose` zruší registrácie aj celé okno. */
function openFrame(leak: LeakId, variant: LeakVariant) {
  const frame = document.createElement("iframe")
  frame.hidden = true
  frame.title = "Izolované okno ukážky únikov"
  frame.dataset.leakFrame = `${leak}-${variant}`
  document.body.append(frame)
  const target = frame.contentWindow as Window & typeof globalThis
  const run = createLeakRun(target, leak, LEAK_SOURCES[leak][variant])
  return {
    step: run.step,
    dispose() {
      run.dispose()
      frame.remove()
    },
  }
}

const subscribe = () => () => {}

/** Beh jedného variantu úniku; pri odpojení komponentu sa všetko zruší. */
export function useLeakRun(leak: LeakId, variant: LeakVariant) {
  const frame = useRef<ReturnType<typeof openFrame> | null>(null)
  const [counts, setCounts] = useState<{ before: LeakCounts; after: LeakCounts }>({ before: NO_COUNTS, after: NO_COUNTS })
  // Pred hydratáciou sú tlačidlá neaktívne, klik by nemal obsluhu.
  const ready = useSyncExternalStore(subscribe, () => true, () => false)

  const dispose = () => {
    frame.current?.dispose()
    frame.current = null
  }
  useEffect(() => dispose, [])

  return {
    ...counts,
    ready,
    run() {
      frame.current ??= openFrame(leak, variant)
      const next = frame.current.step()
      setCounts((c) => ({ before: c.after, after: next }))
    },
    reset() {
      dispose()
      setCounts({ before: NO_COUNTS, after: NO_COUNTS })
    },
  }
}

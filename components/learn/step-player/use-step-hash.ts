"use client"

import { useEffect, useRef } from "react"

import { STEP_EVENT } from "@/lib/progress"
import { formatStepHash, parseStepHash } from "@/lib/step/hash"

/**
 * Synchronizuje index kroku s hashom `#krok-<scena>-<n>`. Pri načítaní a pri
 * zmene hashu zavolá `onIndex`, zmeny indexu zapisuje cez `history.replaceState`
 * (história prehliadača sa nezahlcuje). Hash sa nezapíše, kým používateľ nezmení krok.
 */
export function useStepHash(options: {
  scene: string
  count: number
  index: number
  onIndex: (index: number) => void
}) {
  const { scene, count, index, onIndex } = options
  // Porovnáva sa krok, nie prvé spustenie: Strict Mode spustí efekt po pripojení dvakrát.
  const shown = useRef(formatStepHash(scene, index))

  useEffect(() => {
    const read = () => parseStepHash(window.location.hash, scene, count)
    const initial = read()
    if (initial !== null) onIndex(initial)
    const onHashChange = () => {
      const next = read()
      if (next !== null) onIndex(next)
    }
    window.addEventListener("hashchange", onHashChange)
    return () => window.removeEventListener("hashchange", onHashChange)
  }, [scene, count, onIndex])

  useEffect(() => {
    const hash = formatStepHash(scene, index)
    if (shown.current === hash) return
    shown.current = hash
    if (window.location.hash !== hash) {
      window.history.replaceState(
        window.history.state,
        "",
        `${window.location.pathname}${window.location.search}${hash}`
      )
      // `replaceState` neposiela `hashchange`; postup si krok zapíše z tejto udalosti.
      window.dispatchEvent(new Event(STEP_EVENT))
    }
  }, [scene, index])
}

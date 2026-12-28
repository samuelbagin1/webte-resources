"use client"

import { useEffect, type RefObject } from "react"

/**
 * Udrží riadok `index` v posuvnej oblasti kódu, aj po odkrytí mobilnej záložky
 * alebo zmene výšky panela. Posúva iba túto oblasť, nikdy nie stránku.
 */
export function useFollowLines(
  root: RefObject<HTMLDivElement | null>,
  index: number | undefined
) {
  useEffect(() => {
    const viewport = root.current
    if (!viewport || index === undefined) return
    const line = viewport.querySelector<HTMLElement>(`[data-line="${index}"]`)
    if (!line) return
    const reveal = () => {
      if (!viewport.clientHeight) return
      const top = line.offsetTop
      const bottom = top + line.offsetHeight
      if (
        top < viewport.scrollTop ||
        bottom > viewport.scrollTop + viewport.clientHeight
      ) {
        viewport.scrollTo({ top: Math.max(0, top - viewport.clientHeight / 3) })
      }
    }
    reveal()
    const observer = new ResizeObserver(reveal)
    observer.observe(viewport)
    return () => observer.disconnect()
  }, [root, index])
}

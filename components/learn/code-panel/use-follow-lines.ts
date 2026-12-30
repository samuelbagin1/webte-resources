"use client"

import { useEffect, type RefObject } from "react"

/**
 * Udrží riadky `first` až `last` v posuvnej oblasti kódu, aj po odkrytí mobilnej
 * záložky alebo zmene výšky panela. Úsek vyšší než oblasť začne prvým riadkom.
 * Posúva iba túto oblasť, nikdy nie stránku.
 */
export function useFollowLines(
  root: RefObject<HTMLDivElement | null>,
  first: number | undefined,
  last = first
) {
  useEffect(() => {
    const viewport = root.current
    if (!viewport || first === undefined) return
    const lineAt = (index?: number) => viewport.querySelector<HTMLElement>(`[data-line="${index}"]`)
    const start = lineAt(first)
    const end = lineAt(last) ?? start
    if (!start || !end) return
    const reveal = () => {
      const height = viewport.clientHeight
      if (!height) return
      const top = start.offsetTop
      const bottom = end.offsetTop + end.offsetHeight
      if (top >= viewport.scrollTop && bottom <= viewport.scrollTop + height) return
      // Nad úsekom ostane tretina oblasti, ak sa zmestí celý.
      const target = bottom - top > height ? top : Math.max(top - height / 3, bottom - height)
      viewport.scrollTo({ top: Math.max(0, target) })
    }
    reveal()
    const observer = new ResizeObserver(reveal)
    observer.observe(viewport)
    return () => observer.disconnect()
  }, [root, first, last])
}

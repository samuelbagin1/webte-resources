"use client"

import { useCallback, useRef } from "react"

import type { CodeTabId } from "@/lib/code/tabs"

import { useReducedMotion } from "./use-reduced-motion"

/**
 * Krátko zablikne riadky kódu (`data-line` v CodePanel) a posunie prvý do
 * výhľadu. `tab` vyberie panel, keď sú vedľa seba dva; `place` povie, kde začínajú riadky CSS vložené do iného bloku. Beží cez Web Animations, takže CodePanel nepotrebuje ďalšie props.
 * Pri `prefers-reduced-motion` sa nebliká ani neposúva plynulo.
 */
export function useLineFlash(place?: { tab: CodeTabId; offset: number }) {
  const root = useRef<HTMLDivElement>(null)
  const reduced = useReducedMotion()
  const offset = place?.offset ?? 0
  const flash = useCallback(
    (lines: readonly number[], tab = place?.tab) => {
      const scope = tab ? `[data-code-tab="${tab}"] ` : ""
      const found = lines
        .map((i) =>
          root.current?.querySelector<HTMLElement>(`${scope}[data-line="${i + offset}"]`)
        )
        .filter((el): el is HTMLElement => !!el)
      found[0]?.scrollIntoView({
        block: "nearest",
        behavior: reduced ? "auto" : "smooth",
      })
      if (reduced) return
      for (const el of found)
        el.animate?.(
          [
            { backgroundColor: "var(--diff-changed)" },
            { backgroundColor: "transparent" },
          ],
          { duration: 900, easing: "ease-out" }
        )
    },
    [reduced, place?.tab, offset]
  )
  return { root, flash }
}

"use client"

import { useEffect, useState } from "react"

import {
  highlightToTokens,
  type HighlightLang,
  type HighlightLine,
} from "@/lib/highlight"

/**
 * Tokeny Shiki pre kód, alebo `null`, kým sa Shiki načítava. Tokeny platia
 * iba pre kód, z ktorého vznikli, takže pri zmene kódu sa nikdy neukáže cudzí text.
 */
export function useHighlightedLines(
  code: string,
  lang: HighlightLang
): HighlightLine[] | null {
  const [highlighted, setHighlighted] = useState<{
    code: string
    lines: HighlightLine[]
  } | null>(null)

  useEffect(() => {
    let cancelled = false
    highlightToTokens(code, lang).then((lines) => {
      if (!cancelled) setHighlighted({ code, lines })
    })
    return () => {
      cancelled = true
    }
  }, [code, lang])

  return highlighted?.code === code ? highlighted.lines : null
}

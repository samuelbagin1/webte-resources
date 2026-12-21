"use client"

import { useEffect, useState } from "react"

import {
  highlightToTokens,
  type HighlightLang,
  type HighlightLine,
} from "@/lib/highlight"

/**
 * Tokeny Shiki pre kód, alebo `null`, kým sa Shiki načítava. Po zmene kódu
 * (posuvné čísla) si riadok s rovnakým textom nechá tokeny, kým nie sú nové,
 * takže kód nebliká a nikdy sa neukáže cudzí text.
 */
export function useHighlightedLines(
  code: string,
  lang: HighlightLang
): (HighlightLine | undefined)[] | null {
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

  if (!highlighted || highlighted.code === code) {
    return highlighted?.lines ?? null
  }
  const before = highlighted.code.split("\n")
  return code
    .split("\n")
    .map((line, i) =>
      line === before[i] ? highlighted.lines[i] : undefined
    )
}

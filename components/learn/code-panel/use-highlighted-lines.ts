"use client"

import { useEffect, useState, type RefObject } from "react"

import {
  highlightToTokens,
  type HighlightLang,
  type HighlightLine,
} from "@/lib/highlight"

import { useNearViewport } from "./use-near-viewport"

/**
 * Tokeny Shiki pre kód, alebo `null`, kým sa Shiki načítava. Po zmene kódu
 * (posuvné čísla) si riadok s rovnakým textom nechá tokeny, kým nie sú nové,
 * takže kód nebliká a nikdy sa neukáže cudzí text. Zvýrazňuje sa až panel pri
 * obrazovke (`ref`): Shiki je veľký a beží v hlavnom vlákne.
 */
export function useHighlightedLines(
  code: string,
  lang: HighlightLang,
  ref: RefObject<Element | null>
): (HighlightLine | undefined)[] | null {
  const near = useNearViewport(ref)
  const [highlighted, setHighlighted] = useState<{
    code: string
    lines: HighlightLine[]
  } | null>(null)

  useEffect(() => {
    if (!near) return
    let cancelled = false
    highlightToTokens(code, lang).then((lines) => {
      if (!cancelled) setHighlighted({ code, lines })
    })
    return () => {
      cancelled = true
    }
  }, [code, lang, near])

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

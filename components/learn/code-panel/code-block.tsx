"use client"

import { useEffect, useState } from "react"

import {
  highlightToTokens,
  type HighlightLang,
  type HighlightLine,
} from "@/lib/highlight"

interface CodeBlockProps {
  code: string
  lang: HighlightLang
}

/**
 * Blok kódu: hneď zobrazí obyčajný text a po načítaní Shiki ho nahradí
 * zvýrazneným. Písmo, riadkovanie aj počet riadkov sú v oboch stavoch rovnaké,
 * takže sa stránka neposúva. Farby tokenov riadia CSS premenné podľa tmavého režimu.
 */
export function CodeBlock({ code, lang }: CodeBlockProps) {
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

  // Tokeny platia iba pre kód, z ktorého vznikli; inak ukážeme čistý text.
  const lines = highlighted?.code === code ? highlighted.lines : null

  return (
    <pre className="overflow-x-auto rounded-lg bg-muted p-4 font-mono text-sm leading-6 text-foreground">
      <code className="[&_span]:text-(--shiki-light) dark:[&_span]:text-(--shiki-dark)">
        {lines
          ? lines.map((line, i) => (
              <span key={i} className="block min-h-6 whitespace-pre">
                {line.map((token, j) => (
                  <span key={j} style={token.vars}>
                    {token.content}
                  </span>
                ))}
              </span>
            ))
          : code.split("\n").map((line, i) => (
              <span key={i} className="block min-h-6 whitespace-pre">
                {line}
              </span>
            ))}
      </code>
    </pre>
  )
}

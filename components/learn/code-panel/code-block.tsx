"use client"

import { useRef } from "react"

import type { HighlightLang, HighlightLine } from "@/lib/highlight"

import { useHighlightedLines } from "./use-highlighted-lines"

interface CodeBlockProps {
  code: string
  lang: HighlightLang
  /** Riadky aktuálneho kroku, od 1; majú pozadie a pruh vľavo. */
  marked?: readonly number[]
}

/** Obsah jedného riadku: zvýraznené tokeny, alebo obyčajný text, kým Shiki nie je pripravený. */
export function CodeLineContent({
  text,
  tokens,
}: {
  text: string
  tokens?: HighlightLine
}) {
  if (!tokens) return <>{text}</>
  return (
    <>
      {tokens.map((token, j) => (
        <span key={j} style={token.vars}>
          {token.content}
        </span>
      ))}
    </>
  )
}

/** Triedy, ktoré prepnú farby tokenov podľa tmavého režimu (CSS premenné Shiki). */
export const TOKEN_COLORS =
  "[&_span]:text-(--shiki-light) dark:[&_span]:text-(--shiki-dark)"

/**
 * Blok kódu: hneď zobrazí obyčajný text a po načítaní Shiki ho nahradí
 * zvýrazneným. Písmo, riadkovanie aj počet riadkov sú v oboch stavoch rovnaké,
 * takže sa stránka neposúva. Farby tokenov riadia CSS premenné podľa tmavého režimu.
 */
export function CodeBlock({ code, lang, marked }: CodeBlockProps) {
  const root = useRef<HTMLPreElement>(null)
  const lines = useHighlightedLines(code, lang, root)

  return (
    <pre ref={root} tabIndex={0} className="overflow-x-auto rounded-lg bg-muted p-4 font-mono text-sm leading-6 text-foreground">
      <code className={TOKEN_COLORS}>
        {code.split("\n").map((line, i) => (
          <span key={i} data-marked={marked?.includes(i + 1) || undefined} className="block min-h-6 whitespace-pre data-marked:bg-accent data-marked:shadow-[-0.25rem_0_0_var(--foreground)]">
            <CodeLineContent text={line} tokens={lines?.[i]} />
          </span>
        ))}
      </code>
    </pre>
  )
}

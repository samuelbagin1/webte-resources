"use client"

import { useRef } from "react"

import type { HighlightLang } from "@/lib/highlight"
import { cn } from "@/lib/utils"

import { CodeLineContent, TOKEN_COLORS } from "../code-panel/code-block"
import { CopyButton } from "../code-panel/copy-button"
import { useHighlightedLines } from "../code-panel/use-highlighted-lines"

/** Props bloku kódu s označenými riadkami. */
export type CodeSideProps = {
  side: { label: string; code: string }
  lang?: HighlightLang
  marked: number[]
  /** Skupina, do ktorej patrí riadok; `undefined`, ak do žiadnej. */
  linkOf: (line: number) => string | undefined
  onHover: (id: string) => void
  /** Kurzor opustil kód. */
  onLeave?: () => void
  /** Klik alebo ťuk na riadok so skupinou. */
  onSelect?: (id: string) => void
  className?: string
}

/** Blok kódu s nadpisom a kopírovaním, ktorého riadky sa dajú prepojiť s iným obsahom. */
export function CodeSide({ side, lang = "javascript", marked, linkOf, onHover, onLeave, onSelect, className }: CodeSideProps) {
  const root = useRef<HTMLPreElement>(null)
  const tokens = useHighlightedLines(side.code, lang, root)
  return (
    <section aria-label={side.label} className={cn("min-w-0 rounded-xl border bg-muted/40 p-2", className)}>
      <div className="flex items-center justify-between gap-2">
        <h3 className="text-sm font-medium">{side.label}</h3>
        <CopyButton text={side.code} />
      </div>
      <pre ref={root} tabIndex={0} onMouseLeave={onLeave} className="overflow-x-auto font-mono text-xs leading-5">
        <code className={TOKEN_COLORS}>
          {side.code.split("\n").map((line, i) => {
            const on = marked.includes(i + 1)
            const id = linkOf(i + 1)
            return (
              <span
                key={i}
                data-line={i + 1}
                data-linked={on}
                onMouseEnter={id ? () => onHover(id) : undefined}
                onClick={id && onSelect ? () => onSelect(id) : undefined}
                className={cn("block min-h-5 border-l-4 border-transparent pl-1 whitespace-pre forced-colors:border-[Canvas]", on && "border-foreground bg-diff-changed forced-colors:border-[Highlight]")}
              >
                <CodeLineContent text={line} tokens={tokens?.[i]} />
              </span>
            )
          })}
        </code>
      </pre>
    </section>
  )
}

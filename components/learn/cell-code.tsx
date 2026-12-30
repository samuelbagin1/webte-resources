"use client"

import { useRef } from "react"

import { markedLines } from "@/lib/code/marked-lines"
import type { HighlightLang } from "@/lib/highlight"

import { CodeLineContent, TOKEN_COLORS } from "./code-panel/code-block"
import { useHighlightedLines } from "./code-panel/use-highlighted-lines"

type CellCodeProps = {
  /** Popis nad kódom, napríklad „CSS“. */
  label: string
  /** Jazyk zvýraznenia. */
  lang: HighlightLang
  /** Riadky, na ktorých v ukážke záleží; zhoda na `… {` označí celý blok. */
  mark?: RegExp
  children: string
}

/** Krátky farebný kód s popisom, bez rámu a tlačidiel; patrí do tabuľky alebo karty. */
export function CellCode({ label, lang, mark, children }: CellCodeProps) {
  const root = useRef<HTMLPreElement>(null)
  const lines = useHighlightedLines(children, lang, root)
  const marked = markedLines(children, mark)
  return (
    <div>
      <div className="text-xs text-muted-foreground">{label}</div>
      <pre ref={root} className="font-mono text-xs leading-5">
        <code className={TOKEN_COLORS}>
          {children.split("\n").map((line, i) => (
            <span
              key={i}
              data-marked={marked[i] || undefined}
              className="block min-h-5 wrap-anywhere whitespace-pre-wrap data-marked:bg-accent data-marked:shadow-[-0.25rem_0_0_var(--foreground)]"
            >
              <CodeLineContent text={line} tokens={lines?.[i]} />
            </span>
          ))}
        </code>
      </pre>
    </div>
  )
}

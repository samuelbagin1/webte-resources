import type { ReactNode } from "react"

import { CodeBlock } from "./code-panel/code-block"
import { CopyButton } from "./code-panel/copy-button"
import type { HighlightLang } from "@/lib/highlight"

/** Props ťaháka. */
export type CheatsheetProps = {
  /** Kód na zobrazenie a kopírovanie. */
  children: string
  /** Jazyk zvýraznenia (predvolene `css`). */
  lang?: HighlightLang
  /** Nadpis karty (predvolene „Ťahák“). */
  title?: string
  /** Zvýraznené riadky, od 1. */
  marked?: readonly number[]
  /** Ovládače v hlavičke pred tlačidlom „Kopírovať“. */
  actions?: ReactNode
}

/** Karta s kódom na zapamätanie so zvýraznením a tlačidlom „Kopírovať“. */
export function Cheatsheet({
  children,
  lang = "css",
  title = "Ťahák",
  marked,
  actions,
}: CheatsheetProps) {
  const code = children.trim()
  return (
    <section
      aria-label={title}
      className="flex flex-col gap-2 rounded-xl border bg-card p-3"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="text-sm font-medium">{title}</h3>
        {actions}
        <CopyButton text={code} />
      </div>
      <CodeBlock code={code} lang={lang} marked={marked} />
    </section>
  )
}

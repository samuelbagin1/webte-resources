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
}

/** Karta s kódom na zapamätanie so zvýraznením a tlačidlom „Kopírovať“. */
export function Cheatsheet({
  children,
  lang = "css",
  title = "Ťahák",
}: CheatsheetProps) {
  const code = children.trim()
  return (
    <section
      aria-label={title}
      className="flex flex-col gap-2 rounded-xl border bg-card p-3"
    >
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-medium">{title}</h3>
        <CopyButton text={code} />
      </div>
      <CodeBlock code={code} lang={lang} />
    </section>
  )
}

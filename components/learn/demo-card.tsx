import { useId, type ReactNode } from "react"

import { cn } from "@/lib/utils"

import { CellCode } from "./cell-code"
import { InlineText } from "./inline-text"

export type DemoCardProps = {
  /** Názov vlastnosti alebo hodnoty, stojí veľkým písmom hore. */
  title: string
  /** Hlavná myšlienka jednou vetou. */
  gist: string
  explain: string
  css: string
  html: string
  tailwind: string
  /** Riadky kódu, ktoré sa majú zvýrazniť (bez príznaku `g`). */
  mark?: RegExp
  /** Ukážka na celú šírku karty, vysvetlenie a kód až pod ňou. */
  wide?: boolean
  /** Živá ukážka a jej ovládače. */
  children: ReactNode
}

/** Karta: výrazný nadpis, vľavo živá ukážka s ovládačmi, vpravo vysvetlenie a kód v CSS a v Tailwinde. */
export function DemoCard({
  title,
  gist,
  explain,
  css,
  html,
  tailwind,
  mark,
  wide,
  children,
}: DemoCardProps) {
  const heading = useId()
  return (
    <section
      data-demo-card={title}
      aria-labelledby={heading}
      className="@container overflow-hidden rounded-xl border bg-card"
    >
      <header className="flex flex-wrap items-baseline gap-x-4 gap-y-1 border-b bg-muted px-4 py-3">
        <h3 id={heading} className="font-mono text-xl font-semibold">
          {title}
        </h3>
        <p className="text-sm">{gist}</p>
      </header>
      <div
        className={cn(
          "grid grid-cols-1 gap-6 p-4",
          !wide && "@2xl:grid-cols-[18rem_minmax(0,1fr)]"
        )}
      >
        <div className={cn("flex min-w-0 flex-col gap-4", !wide && "max-w-72")}>
          {children}
        </div>
        <div className="flex min-w-0 flex-col gap-4">
          <div className="flex flex-col gap-1 text-sm leading-6">
            {explain.split("\n\n").map((text) => (
              <p key={text}>
                <InlineText text={text} />
              </p>
            ))}
          </div>
          <div className="grid grid-cols-1 gap-4 @4xl:grid-cols-2">
            <div className="flex flex-col gap-3">
              <CellCode label="CSS" lang="css" mark={mark}>
                {css}
              </CellCode>
              <CellCode label="HTML" lang="html" mark={mark}>
                {html}
              </CellCode>
            </div>
            <CellCode label="HTML s Tailwindom" lang="html" mark={mark}>
              {tailwind}
            </CellCode>
          </div>
        </div>
      </div>
    </section>
  )
}

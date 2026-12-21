"use client"

import { useState } from "react"

import { Input } from "@/components/ui/input"
import {
  specificityOf,
  specificityParts,
  specificityText,
  type Specificity,
} from "@/lib/css/specificity"
import { splitSelectorList } from "@/lib/css/selector"
import { cn } from "@/lib/utils"

/** Druh časti podľa stĺpca, do ktorého sa počíta. */
function kind([a, b, c]: Specificity) {
  if (a) return { name: "ID", style: "border-destructive" }
  if (b) return { name: "trieda", style: "border-css" }
  if (c) return { name: "prvok", style: "border-muted-foreground" }
  return { name: "0", style: "border-border border-dashed" }
}

/** `null` = jeden platný selektor, inak dôvod. */
function problem(selector: string): string | null {
  // Na serveri DOM nie je; predvyplnený selektor je platný.
  if (typeof document !== "undefined") {
    try {
      document.createDocumentFragment().querySelector(selector)
    } catch {
      return "Neplatný selektor. Skontroluj zátvorky, bodky a mriežky."
    }
  }
  return splitSelectorList(selector).length > 1
    ? "Zadaj jeden selektor bez čiarky."
    : null
}

/** Časti selektora s farbou aj popisom toho, do ktorého stĺpca patria. */
function Parts({ selector }: { selector: string }) {
  return (
    <ul aria-label="Časti selektora" className="flex flex-wrap items-start">
      {specificityParts(selector).map((part, i) => {
        const separator = /^[\s>+~]+$/.test(part.text)
        const { name, style } = kind(part.value)
        return separator ? (
          <li key={i} className="px-1.5 font-mono whitespace-pre">
            {part.text}
          </li>
        ) : (
          <li key={i} className="flex flex-col items-center px-0.5">
            <code className={cn("border-b-4 font-mono", style)}>
              {part.text}
            </code>
            <span className="text-xs text-muted-foreground">{name}</span>
          </li>
        )
      })}
    </ul>
  )
}

/**
 * Kalkulačka špecificity: napísaný selektor rozloží na časti (ID, trieda,
 * prvok) a ukáže vektor `(ID, trieda, prvok)`.
 */
export function SpecificityCalculator() {
  const [value, setValue] = useState("ul#menu li.aktivna a:hover")
  const selector = value.trim()
  const error = selector ? problem(selector) : "Napíš selektor."
  return (
    <section
      aria-label="Kalkulačka špecificity"
      className="my-4 flex flex-col gap-3 rounded-xl border bg-card p-3"
    >
      <Input
        aria-label="Selektor"
        aria-invalid={!!error && !!selector}
        value={value}
        onChange={(e) => setValue(e.target.value)}
        spellCheck={false}
        autoCapitalize="off"
        autoComplete="off"
        className="font-mono"
      />
      {!error && <Parts selector={selector} />}
      <p aria-live="polite" className="text-sm">
        {error ??
          `Špecificita: ${specificityText(specificityOf(selector))} (ID, trieda, prvok)`}
      </p>
    </section>
  )
}

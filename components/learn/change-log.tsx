import { ArrowRightIcon } from "lucide-react"
import type { ReactNode } from "react"

import { Badge } from "@/components/ui/badge"
import { displayChangeValues } from "@/lib/diff/display-values"
import type { ChangeRow } from "@/lib/diff/style-diff"

/** Props panelu „Čo sa zmenilo“. */
export type ChangeLogProps = {
  rows: readonly ChangeRow[]
  /** Počet ďalších zmien, ktoré sa nevošli (`toChangeRows().more`). */
  more?: number
  /** Krok nemá viditeľnú zmenu (zobrazí sa vysvetlenie namiesto zoznamu). */
  isEmpty?: boolean
  /** Výpočet kroku, napr. `200 + 20 + 20 = 240`. */
  math?: string
  /** Zmena sa ešte aplikuje: namiesto riadkov sa ukáže čakací text (`aria-busy`). */
  pending?: boolean
  /** Nadpis; predvolene „Čo sa zmenilo“. */
  title?: string
  /** Tlačidlo vpravo od nadpisu (obnovenie kroku). */
  action?: ReactNode
}

/** Text riadku pre čítače obrazovky a aria-live (`.karta šírka 200px → 240px`). */
export function rowText(row: ChangeRow): string {
  const [before, after] = displayChangeValues(row.before, row.after)
  const change = row.failure ? after : `${before} → ${after}`
  return row.summary ?? `${selectorText(row)} ${row.label} ${change}`
}

/**
 * Čoho sa zmena týka: pri zozname selektorov zmenené časti, pri časti prvkov
 * ich poradie `.karta č. 2` (pri mnohých počet `td (8 z 18)`), inak `td (4×)`.
 */
function selectorText(row: ChangeRow): string {
  const { selector, count, of, labels, positions } = row
  const times = count > 1 ? ` (${count}×)` : ""
  if (labels) return `${labels.join(", ")}${times}`
  if (of && count < of) {
    return positions && count <= 3
      ? `${selector} č. ${positions.join(", ")}`
      : `${selector} (${count} z ${of})`
  }
  return `${selector}${times}`
}

function Row({ row }: { row: ChangeRow }) {
  if (row.summary) return <li data-change={rowText(row)} className="min-w-0 font-mono text-xs leading-5 wrap-anywhere">{row.summary}</li>
  const [before, after] = displayChangeValues(row.before, row.after)
  const selector = selectorText(row)
  const value = "h-auto min-h-5 min-w-0 max-w-full justify-start text-left font-mono whitespace-normal wrap-anywhere"
  return (
    <li data-change={rowText(row)} className="flex min-w-0 flex-wrap items-center gap-x-2 gap-y-1 text-sm">
      {selector && (
        <span className="min-w-0 max-w-full font-mono text-xs wrap-anywhere text-muted-foreground">
          {selector}
        </span>
      )}
      <span className="min-w-0 max-w-full font-medium wrap-anywhere">{row.label}</span>
      {!row.failure && (
        <>
          <Badge variant="outline" className={`bg-diff-removed ${value}`}>
            {before}
          </Badge>
          <ArrowRightIcon aria-label="zmenilo sa na" className="size-3.5" />
        </>
      )}
      <Badge variant="outline" className={`${row.failure ? "bg-diff-removed" : "bg-diff-added"} ${value}`}>
        {after}
      </Badge>
    </li>
  )
}

function Rows({ rows, isEmpty, pending }: ChangeLogProps) {
  const note = pending
    ? "Aplikuje sa zmena…"
    : (isEmpty ?? rows.length === 0)
      ? "Bez viditeľnej zmeny"
      : null
  if (note) return <p className="text-sm text-muted-foreground">{note}</p>
  return (
    <ul className="flex flex-col gap-1.5">
      {rows.map((row) => (
        <Row key={`${row.selector}|${row.prop}|${row.before}|${row.after}`} row={row} />
      ))}
    </ul>
  )
}

/** Riadky zmien, počet ďalších a výpočet; spoločné pre panel aj časovú os krokov. */
export function ChangeBody(props: ChangeLogProps) {
  const { more = 0, math, pending = false } = props
  return (
    <>
      <Rows {...props} />
      {!pending && more > 0 && (
        <p className="text-xs text-muted-foreground">+{more} ďalšie</p>
      )}
      {!pending && math && (
        <p className="font-mono text-sm tabular-nums">{math}</p>
      )}
    </>
  )
}

/**
 * Panel „Čo sa zmenilo“: riadky `selektor vlastnosť pred → po`, „+N ďalšie“
 * a prázdny stav „Bez viditeľnej zmeny“ (v lekciách to býva poučné, napr.
 * `width` na inline prvku). Iba zobrazuje; zmeny počíta `toChangeRows`.
 */
export function ChangeLog(props: ChangeLogProps) {
  const { pending = false, action } = props
  const title = props.title ?? "Čo sa zmenilo"
  return (
    <section
      aria-label={title}
      aria-busy={pending}
      data-step-changes
      className="flex min-w-0 flex-col gap-2 border-t pt-2"
    >
      <div className="flex min-h-6 items-center justify-between gap-2">
        {/* Nie nadpis: úroveň by závisela od lekcie; panel je pomenovaná oblasť. */}
        <p className="text-xs font-medium text-muted-foreground">{title}</p>
        {action}
      </div>
      <ChangeBody {...props} />
    </section>
  )
}

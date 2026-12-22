import type { ReactNode } from "react"

import { Button } from "@/components/ui/button"
import type { DomLab, DomNode } from "@/lib/dom/types"
import { domStepRows } from "@/lib/diff/dom-step-rows"

import { ChangeLog, rowText } from "../change-log"
import { DomTree } from "../dom-tree/dom-tree"
import { EventObject } from "../event-path/event-object"
import { EventPath } from "../event-path/event-path"
import { LayerStack } from "../layer-stack/layer-stack"
import { Explain } from "../explain"
import { DomResults } from "./dom-results"
import type { useDomStep } from "./use-dom-step"

type Shown = NonNullable<ReturnType<typeof useDomStep>["shown"]>

/** Props panelu s výsledkom DOM scény. */
export type DomPanelProps = {
  shown?: Shown
  focus: readonly string[]
  navigator?: ReactNode
  skipRows: boolean
  onSelect: (node: DomNode) => void
  onReplay: () => void
  explain: string
  parser?: boolean
  initial?: boolean
  complete?: boolean
  stack?: string[]
  result?: string[]
  lab?: DomLab
}

function currentNode(shown: Shown, focus: readonly string[], navigation: boolean) {
  if (navigation && (shown.cursor.moves || shown.previousCursor)) return shown.cursor.id
  return focus.length === 1 ? focus[0] : null
}

function Reading({ shown, explain, onReplay, rows }: Pick<DomPanelProps, "explain" | "onReplay"> & {
  shown: Shown
  rows: ReturnType<typeof domStepRows>["rows"]
}) {
  const visible = rows.slice(0, 3)
  return (
    <div data-dom-reading className="min-w-0 space-y-2">
      <ChangeLog rows={visible} more={Math.max(rows.length - visible.length, 0)}
        action={shown.liveBefore && <Button size="sm" variant="outline" onClick={onReplay}>Obnoviť krok</Button>} />
      <p aria-live="polite" className="sr-only">{visible.map(rowText).join(". ")}</p>
      <Explain text={explain} />
    </div>
  )
}

function MainVisual({ lab, shown, focus, navigator, changed, onSelect }: Pick<DomPanelProps, "lab" | "focus" | "navigator" | "onSelect"> & {
  shown: Shown; changed: string[]
}) {
  const { snapshot } = shown
  if (snapshot.prototype) return <LayerStack {...snapshot.prototype} />
  if (lab === "events") return <EventPath event={snapshot.event} nodes={snapshot.nodes} />
  return <DomTree snapshot={snapshot} current={currentNode(shown, focus, !!navigator)}
    matches={focus} changed={changed} onSelect={onSelect} compact />
}

/** Hlavný výsledok drží strom, zmeny a vysvetlenie pred doplňujúcimi detailmi. */
export function DomPanel(props: DomPanelProps) {
  const { shown, navigator, skipRows, onReplay, explain, parser, initial, complete, stack, result } = props
  if (!shown) return skipRows ? null : <ChangeLog rows={[]} pending />
  const { rows, changed } = domStepRows(shown, { parser, initial, complete, result, liveStructure: props.lab === "console" })
  return (
    <>
      <MainVisual {...props} shown={shown} changed={changed} />
      {!skipRows && <Reading shown={shown} rows={rows} explain={explain} onReplay={onReplay} />}
      {navigator}
      {shown.snapshot.event && <EventObject event={shown.snapshot.event} />}
      <DomResults snapshot={shown.snapshot} />
      {stack && <p className="rounded-lg border p-2 text-sm">Otvorené prvky · model pred koncom vstupu<br /><code>{stack.map((tag) => `<${tag}>`).join(" → ") || "prázdny"}</code></p>}
    </>
  )
}

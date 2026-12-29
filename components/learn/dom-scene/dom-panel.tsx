import type { ReactNode } from "react"

import type { DomLab, DomNode } from "@/lib/dom/types"

import { DomTree } from "../dom-tree/dom-tree"
import { EventObject } from "../event-path/event-object"
import { EventPath } from "../event-path/event-path"
import { LayerStack } from "../layer-stack/layer-stack"
import { DomResults } from "./dom-results"
import type { useDomStep } from "./use-dom-step"

type Shown = NonNullable<ReturnType<typeof useDomStep>["shown"]>

/** Props panelu s výsledkom DOM scény. */
export type DomPanelProps = {
  shown: Shown
  focus: readonly string[]
  /** Uzly zmenené krokom. */
  changed: string[]
  navigator?: ReactNode
  onSelect: (node: DomNode) => void
  stack?: string[]
  lab?: DomLab
}

function currentNode(shown: Shown, focus: readonly string[], navigation: boolean) {
  if (navigation && (shown.cursor.moves || shown.previousCursor)) return shown.cursor.id
  return focus.length === 1 ? focus[0] : null
}

function MainVisual({ lab, shown, focus, navigator, changed, onSelect }: DomPanelProps) {
  const { snapshot } = shown
  if (snapshot.prototype) return <LayerStack {...snapshot.prototype} />
  if (lab === "events") return <EventPath event={snapshot.event} nodes={snapshot.nodes} />
  return <DomTree snapshot={snapshot} current={currentNode(shown, focus, !!navigator)}
    matches={focus} changed={changed} onSelect={onSelect} compact />
}

/** Hlavný výsledok drží strom pred doplňujúcimi detailmi. */
export function DomPanel(props: DomPanelProps) {
  const { shown, navigator, stack } = props
  return (
    <>
      <MainVisual {...props} />
      {navigator}
      {shown.snapshot.event && <EventObject event={shown.snapshot.event} />}
      <DomResults snapshot={shown.snapshot} />
      {stack && <p className="rounded-lg border p-2 text-sm">Otvorené prvky · model pred koncom vstupu<br /><code>{stack.map((tag) => `<${tag}>`).join(" → ") || "prázdny"}</code></p>}
    </>
  )
}

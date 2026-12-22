import type { ReactNode } from "react"

import { Button } from "@/components/ui/button"
import type { DomNode } from "@/lib/dom/types"
import { domStepRows } from "@/lib/diff/dom-step-rows"

import { ChangeLog, rowText } from "../change-log"
import { DomTree } from "../dom-tree/dom-tree"
import { Explain } from "../explain"
import { DomResults } from "./dom-results"
import type { useDomStep } from "./use-dom-step"

type Shown = NonNullable<ReturnType<typeof useDomStep>["shown"]>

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
    <div data-dom-reading className="min-w-0 space-y-2 @min-[28rem]:col-span-full">
      <ChangeLog rows={visible} more={Math.max(rows.length - visible.length, 0)}
        action={shown.liveBefore && <Button size="sm" variant="outline" onClick={onReplay}>Obnoviť krok</Button>} />
      <p aria-live="polite" className="sr-only">{visible.map(rowText).join(". ")}</p>
      <Explain text={explain} />
    </div>
  )
}

/** Hlavný výsledok drží strom, zmeny a vysvetlenie pred doplňujúcimi detailmi. */
export function DomPanel(props: DomPanelProps) {
  const { shown, focus, navigator, skipRows, onSelect, onReplay, explain, parser, initial, complete, stack } = props
  if (!shown) return skipRows ? null : <ChangeLog rows={[]} pending />
  const { rows, changed } = domStepRows(shown, { parser, initial, complete })
  return (
    <>
      <div className={navigator
        ? "grid min-w-0 items-start gap-2 @min-[28rem]:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)]"
        : "grid min-w-0 gap-2"}>
        <DomTree snapshot={shown.snapshot} current={currentNode(shown, focus, !!navigator)}
          matches={focus} changed={changed} onSelect={onSelect} compact />
        {!skipRows && <Reading shown={shown} rows={rows} explain={explain} onReplay={onReplay} />}
        {navigator && <div className="min-w-0 @min-[28rem]:col-start-2 @min-[28rem]:row-start-1">{navigator}</div>}
      </div>
      <DomResults snapshot={shown.snapshot} />
      {stack && <p className="rounded-lg border p-2 text-sm">Otvorené prvky · model pred koncom vstupu<br /><code>{stack.map((tag) => `<${tag}>`).join(" → ") || "prázdny"}</code></p>}
    </>
  )
}

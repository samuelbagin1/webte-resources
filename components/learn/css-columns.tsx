"use client"

import type { RefObject } from "react"

import type { ColumnBlock, CssAttach, CssColumns } from "@/lib/scenario/css-columns"
import { cn } from "@/lib/utils"

import { AttachSwitch } from "./attach-switch"
import { CodePanel } from "./code-panel/code-panel"

/** Props stĺpcov kódu CSS scény. */
export type CssColumnsViewProps = {
  /** Názov scény do prístupného názvu panelov. */
  title: string
  columns: CssColumns
  attach: CssAttach
  onAttach: (attach: CssAttach) => void
  root: RefObject<HTMLDivElement | null>
  /** Selektor prvkov, ku ktorým patrí riadok pod kurzorom. */
  onHover: (selector: string | null) => void
}

/** Dva stĺpce kódu: vľavo HTML s CSS (externé CSS má vlastný blok nad HTML), vpravo HTML s Tailwindom. Bez tried `tw` je iba ľavý. */
export function CssColumnsView({ title, columns, attach, onAttach, root, onHover }: CssColumnsViewProps) {
  const panel = ({ id, label, code, selectors }: ColumnBlock, first = false) => (
    <CodePanel
      label={`Kód ${label}: ${title}`}
      tabs={[{ id, label, code, followFocus: true }]}
      onLineHover={(line) => onHover(line === null ? null : selectors[line])}
      actions={first && <AttachSwitch attach={attach} onAttach={onAttach} />}
    />
  )
  return (
    <div ref={root} data-code-pair className="@container h-full overflow-y-auto">
      <div className={cn("grid min-w-0 gap-2 @lg:h-full @lg:gap-0 @lg:divide-x", columns.tailwind && "@lg:grid-cols-2")}>
        <div className="grid min-h-0 min-w-0 gap-2 @lg:auto-rows-fr @lg:gap-0 @lg:divide-y">
          {columns[attach].map((block, i) => (
            // Prvý blok ostáva pripojený, aby prepínač po stlačení nestratil fokus.
            <div key={i} className="min-h-0 min-w-0">
              {panel(block, i === 0)}
            </div>
          ))}
        </div>
        {columns.tailwind && <div className="min-h-0 min-w-0">{panel(columns.tailwind)}</div>}
      </div>
    </div>
  )
}

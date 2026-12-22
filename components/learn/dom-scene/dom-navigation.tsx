"use client"

import { useState } from "react"

import { Button } from "@/components/ui/button"
import type { DomCursor, DomNode, DomProperty } from "@/lib/dom/types"

type Props = {
  cursor: DomCursor
  node?: DomNode
  goal: string
  move: (property: DomProperty | "reset", index?: number) => void
}

const nodeProperties = ["parentNode", "firstChild", "lastChild", "nextSibling", "previousSibling", "childNodes"] as const
const elementProperties = ["parentNode", "firstElementChild", "lastElementChild", "nextElementSibling", "previousElementSibling", "children"] as const

/** Ovládanie natívnej navigácie a čítanie aktuálnych vlastností uzla. */
export function DomNavigation({ cursor, node, goal, move }: Props) {
  const [elements, setElements] = useState(false)
  const [index, setIndex] = useState(0)
  return (
    <section aria-label="Navigátor DOM" className="flex max-h-52 min-w-0 flex-col gap-1.5 overflow-auto rounded-xl border p-2 @min-[28rem]:max-h-[11.75rem]">
      <h3 className="text-sm font-medium">Navigátor DOM</h3>
      <p className="text-xs">Cieľ · „{goal}“</p>
      <div aria-live="polite" className="space-y-1 break-all">
        <code className="text-xs">{cursor.expression}</code>
        <p className="font-mono text-xs">
          {node ? `nodeName: ${node.nodeName} · nodeType: ${node.nodeType} · nodeValue: ${JSON.stringify(node.nodeValue)}` : "null"}
        </p>
        <p className="text-sm">{cursor.reached && "Cieľ dosiahnutý. "}Kroky: {cursor.moves}</p>
      </div>
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
      <label className="flex w-fit items-center gap-2 text-xs">
        <input type="checkbox" checked={elements} onChange={(e) => setElements(e.target.checked)} />
        Vlastnosti pre prvky
      </label>
      <label className="flex w-fit items-center gap-2 text-xs">
        Index
        <input type="number" min={0} step={1} value={index} onChange={(e) => setIndex(Math.max(0, Math.trunc(Number(e.target.value))))}
          className="w-12 rounded border border-input bg-background px-2 py-1" />
      </label>
      </div>
      <div className="flex flex-wrap gap-1">
        {(elements ? elementProperties : nodeProperties).map((property) => {
          const indexed = property === "childNodes" || property === "children"
          return <Button key={property} size="sm" variant="outline" disabled={!cursor.actions.includes(property)}
            onClick={() => move(property, index)} className="h-auto min-h-7 min-w-0 max-w-full px-2 py-1 font-mono text-xs whitespace-normal wrap-anywhere">
            {indexed ? `${property}[${index}]` : property}
          </Button>
        })}
      </div>
      <Button size="sm" variant="outline" className="w-fit" onClick={() => move("reset")}>Späť na document</Button>
    </section>
  )
}

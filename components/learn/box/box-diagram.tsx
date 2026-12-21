import type { ReactNode } from "react"

import { round, type BoxMetrics, type BoxSides } from "@/lib/css/box-model"
import { cn } from "@/lib/utils"

const value = (n: number) => (n === 0 ? "–" : String(round(n)))

/** Jeden obdĺžnik diagramu: názov vrstvy, štyri strany a vnútro. */
function Ring({
  name,
  sides,
  className,
  children,
}: {
  name: string
  sides: BoxSides
  className: string
  children: ReactNode
}) {
  return (
    <div className={cn("rounded border border-black/40 p-1", className)}>
      <div className="grid grid-cols-[1fr_auto_1fr] items-center">
        <span className="text-[10px]">{name}</span>
        <span>{value(sides.top)}</span>
        <span />
      </div>
      <div className="flex items-center gap-1">
        <span className="min-w-5 text-center">{value(sides.left)}</span>
        <div className="min-w-0 flex-1">{children}</div>
        <span className="min-w-5 text-center">{value(sides.right)}</span>
      </div>
      <div className="text-center">{value(sides.bottom)}</div>
    </div>
  )
}

/** Diagram box modelu ako v DevTools: margin > border > padding > obsah. */
export function BoxDiagram({ box, label }: { box: BoxMetrics; label: string }) {
  const list = (name: string, s: BoxSides) =>
    `${name} ${[s.top, s.right, s.bottom, s.left].map(round).join(" ")}`
  return (
    <div
      role="img"
      aria-label={`Box model ${label}: obsah ${round(box.content.w)} × ${round(box.content.h)} px, ${list("padding", box.padding)}, ${list("border", box.border)}, ${list("margin", box.margin)} px (hore, vpravo, dole, vľavo).`}
      className="mx-auto w-full max-w-80 text-center font-mono text-xs text-(--box-text) tabular-nums"
    >
      <Ring name="margin" sides={box.margin} className="bg-(--box-margin)">
        <Ring name="border" sides={box.border} className="bg-(--box-border)">
          <Ring
            name="padding"
            sides={box.padding}
            className="bg-(--box-padding)"
          >
            <div className="rounded border border-black/40 bg-(--box-content) py-1">
              <span className="block text-[10px]">obsah</span>
              {round(box.content.w)} × {round(box.content.h)}
            </div>
          </Ring>
        </Ring>
      </Ring>
    </div>
  )
}

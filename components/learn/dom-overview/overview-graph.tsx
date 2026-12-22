import type { CSSProperties } from "react"

import type { OverviewLayout } from "@/lib/dom/overview-layout"
import type { OverviewNode } from "@/lib/scenario/dom-overview"

import { OverviewEdges } from "./overview-edges"
import { OverviewBranch, type NodeState } from "./overview-node"

/** Cesta od koreňa k uzlu vrátane neho. */
function pathTo(nodes: readonly OverviewNode[], id: string | null): string[] {
  const node = nodes.find((n) => n.id === id)
  return node ? [...pathTo(nodes, node.parent), node.id] : []
}

/** Plocha grafu: podfarbený strom dokumentu, čiary a uzly. */
export function OverviewGraph({ nodes, layout, ...state }: NodeState & {
  nodes: readonly OverviewNode[]
  layout: OverviewLayout
}) {
  const { region, width, height } = layout
  const percent = (value: number) => `${(value / width) * 100}%`
  return (
    <div className="@container min-w-0">
      <div
        data-overview-graph
        style={{ "--graph-height": `${height}px`, maxWidth: width * 1.4 } as CSSProperties}
        className="relative mx-auto @min-[32rem]:h-(--graph-height)"
      >
        <div
          aria-hidden="true"
          style={{ left: percent(region.x), width: percent(region.width), top: region.y, height: region.height }}
          className="absolute hidden rounded-xl border border-dashed border-dom/50 bg-inset @min-[32rem]:block"
        >
          <span className="absolute top-2 left-2.5 text-xs text-muted-foreground">strom dokumentu</span>
        </div>
        <OverviewEdges nodes={nodes} layout={layout} path={pathTo(nodes, state.active)} />
        <ul role="list">
          <OverviewBranch {...state} node={nodes[0]} nodes={nodes} layout={layout} />
        </ul>
      </div>
    </div>
  )
}

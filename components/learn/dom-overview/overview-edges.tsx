import { NODE_HEIGHT, ROW, type OverviewLayout } from "@/lib/dom/overview-layout"
import type { OverviewNode } from "@/lib/scenario/dom-overview"
import { cn } from "@/lib/utils"

/** Lomená čiara od rodiča k dieťaťu v troch úsekoch. */
function Edge({ node, layout, on }: { node: OverviewNode; layout: OverviewLayout; on: boolean }) {
  const from = layout.positions.get(node.parent!)!
  const to = layout.positions.get(node.id)!
  const x = (value: number) => `${(value / layout.width) * 100}%`
  const bottom = from.y + NODE_HEIGHT
  const middle = bottom + (ROW - NODE_HEIGHT) / 2
  return (
    <g
      className={cn(on ? "stroke-foreground forced-colors:stroke-[Highlight]" : "stroke-[color-mix(in_oklab,var(--input)_60%,var(--raised))] forced-colors:stroke-[CanvasText]")}
      strokeWidth={on ? 1.5 : 1}
      strokeDasharray={node.parent === "window" ? "3 3" : undefined}
    >
      <line x1={x(from.x)} y1={bottom} x2={x(from.x)} y2={middle} />
      <line x1={x(from.x)} y1={middle} x2={x(to.x)} y2={middle} />
      <line x1={x(to.x)} y1={middle} x2={x(to.x)} y2={to.y} />
    </g>
  )
}

/**
 * Čiary širokého grafu. Čiarkované vedú od `window` k jeho vlastnostiam, plné od
 * rodiča k dieťaťu; cesta od koreňa k vybranému uzlu je zvýraznená.
 */
export function OverviewEdges({ nodes, layout, path }: {
  nodes: readonly OverviewNode[]
  layout: OverviewLayout
  path: readonly string[]
}) {
  const children = nodes.filter((n) => n.parent)
  const ordered = [...children.filter((n) => !path.includes(n.id)), ...children.filter((n) => path.includes(n.id))]
  return (
    <svg aria-hidden="true" width="100%" height={layout.height} shapeRendering="crispEdges" className="absolute inset-0 hidden @min-[32rem]:block">
      {ordered.map((node) => <Edge key={node.id} node={node} layout={layout} on={path.includes(node.id)} />)}
    </svg>
  )
}

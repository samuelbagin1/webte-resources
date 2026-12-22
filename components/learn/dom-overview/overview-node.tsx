import type { CSSProperties, KeyboardEvent } from "react"

import { NODE_HEIGHT, type OverviewLayout } from "@/lib/dom/overview-layout"
import { KIND_NAMES } from "@/lib/dom/overview-facts"
import type { OverviewKind, OverviewNode } from "@/lib/scenario/dom-overview"
import { cn } from "@/lib/utils"

/** Tvar a farba podľa druhu; legenda používa tie isté triedy. */
export const KIND_STYLES: Record<OverviewKind, string> = {
  object: "rounded-full border-transparent bg-muted text-muted-foreground forced-colors:border-dotted",
  document: "rounded-md border-2 border-dom bg-raised font-semibold",
  element: "rounded-md border-node-element bg-raised",
  text: "rounded-full border-node-text bg-raised",
  comment: "rounded-md border-dashed border-node-comment bg-raised text-muted-foreground",
}

/** Stav uzlov grafu a obsluha udalostí. */
export type NodeState = {
  active: string | null
  /** Uzly na tom istom riadku ako vybraný. */
  related: readonly string[]
  tabStop: string
  factsId: string
  onHover: (id: string | null) => void
  onSelect: (id: string) => void
  onKey: (event: KeyboardEvent<HTMLButtonElement>, id: string) => void
}

type BranchProps = NodeState & { node: OverviewNode; nodes: readonly OverviewNode[]; layout: OverviewLayout }

/**
 * Uzol a jeho deti ako vnorený zoznam. V širokom zobrazení sú tlačidlá
 * umiestnené absolútne podľa rozloženia, v úzkom tvoria odsadený strom.
 */
export function OverviewBranch(props: BranchProps) {
  const { node, nodes, layout, active, related, tabStop, factsId, onHover, onSelect, onKey } = props
  const at = layout.positions.get(node.id)!
  const on = active === node.id
  return (
    <li className={cn(
      "relative @min-[32rem]:static",
      node.parent && "pl-4 before:absolute before:top-0 before:left-0 before:h-4 before:w-3 before:border-b before:border-l before:border-input/60 after:absolute after:top-4 after:bottom-0 after:left-0 after:border-l after:border-input/60 last:after:hidden @min-[32rem]:pl-0 @min-[32rem]:before:hidden @min-[32rem]:after:hidden",
      node.parent === "window" && "before:border-dashed after:border-dashed",
      // V úzkom zobrazení odlišuje strom dokumentu podfarbenie; v širokom plocha grafu.
      node.id === "document" && "rounded-lg bg-inset @min-[32rem]:bg-transparent"
    )}>
      <div className="flex py-0.5 @min-[32rem]:contents">
        <button
          type="button"
          data-overview-node={node.id}
          data-kind={node.kind}
          aria-label={`${KIND_NAMES[node.kind]} ${node.label}`}
          aria-current={on || undefined}
          aria-describedby={on ? factsId : undefined}
          tabIndex={tabStop === node.id ? 0 : -1}
          onMouseEnter={() => onHover(node.id)}
          onMouseLeave={() => onHover(null)}
          onFocus={() => onSelect(node.id)}
          onClick={() => onSelect(node.id)}
          onKeyDown={(event) => onKey(event, node.id)}
          style={{ "--x": `${(at.x / layout.width) * 100}%`, "--y": `${at.y}px`, height: NODE_HEIGHT } as CSSProperties}
          className={cn(
            "relative z-10 inline-flex max-w-full items-center justify-center rounded-md border px-1.5 font-mono text-xs whitespace-nowrap [font-variant-ligatures:none] scroll-mb-24 transition-[background-color,scale] duration-150 outline-none hover:bg-accent focus-visible:ring-3 focus-visible:ring-ring active:scale-97 motion-reduce:transition-none @min-[32rem]:absolute @min-[32rem]:top-(--y) @min-[32rem]:left-(--x) @min-[32rem]:-translate-x-1/2",
            KIND_STYLES[node.kind],
            related.includes(node.id) && "bg-diff-changed/60",
            on && "bg-diff-changed text-foreground outline-2 outline-offset-2 outline-foreground outline-solid hover:bg-diff-changed forced-colors:outline-[Highlight]"
          )}
        >
          {node.label}
        </button>
      </div>
      {node.children.length > 0 && (
        <ul role="list" className="ml-2 @min-[32rem]:ml-0">
          {node.children.map((id) => (
            <OverviewBranch key={id} {...props} node={nodes.find((n) => n.id === id)!} />
          ))}
        </ul>
      )}
    </li>
  )
}

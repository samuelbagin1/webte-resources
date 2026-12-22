"use client"

import { useId, useMemo } from "react"

import { layoutOverview } from "@/lib/dom/overview-layout"
import { nodeFacts } from "@/lib/dom/overview-facts"
import type { DomOverviewData, OverviewNode } from "@/lib/scenario/dom-overview"
import { cn } from "@/lib/utils"

import { InlineText } from "../inline-text"
import { CodeSide } from "../linked-code/code-side"
import { SceneFrame } from "../scene-frame"
import { OverviewGraph } from "./overview-graph"
import { OverviewLegend } from "./overview-legend"
import { useOverviewSelection } from "./use-overview-selection"

const HINT = "Vyber uzol v grafe alebo riadok v zdroji."

/** Riadky zdroja od prvého po posledný riadok uzla. */
function linesOf(node?: OverviewNode): number[] {
  if (!node?.lines) return []
  const [from, to] = node.lines
  return Array.from({ length: to - from + 1 }, (_, i) => from + i)
}

/** Uzly, ktoré sa začínajú na tom istom riadku ako `node` (prvok a jeho text). */
function sameLine(nodes: readonly OverviewNode[], node?: OverviewNode): string[] {
  if (!node?.lines || node.kind === "document") return []
  return nodes.filter((n) => n.kind !== "document" && n.lines?.[0] === node.lines![0]).map((n) => n.id)
}

/**
 * Zdroj HTML a graf uzlov, ktoré z neho vzniknú, spolu s objektmi prehliadača.
 * Uzol označí svoje riadky a riadok označí svoj uzol.
 */
export function DomOverview({ data }: { data: DomOverviewData }) {
  const { nodes, source } = data
  const layout = useMemo(() => layoutOverview(nodes), [nodes])
  const { root, active, tabStop, select, hover, onKey } = useOverviewSelection(nodes)
  const node = nodes.find((n) => n.id === active)
  const factsId = useId()
  // Na riadku s viacerými uzlami vyberá riadok prvý z nich, teda prvok.
  const nodeAt = (line: number) => nodes.find((n) => n.kind !== "document" && n.lines?.[0] === line)?.id
    ?? nodes.findLast((n) => n.kind === "element" && linesOf(n).includes(line))?.id
  return (
    <section ref={root} aria-label="Strom DOM dokumentu" className="@container my-4 min-w-0">
      <p className="sr-only">
        Graf je vnorený zoznam. Šípka hore vyberie rodiča, šípka dole prvé dieťa, šípky vľavo a vpravo súrodencov, Escape výber zruší.
      </p>
      <SceneFrame>
        <div className="grid min-w-0 @min-[48rem]:grid-cols-[14rem_minmax(0,1fr)]">
          <CodeSide
            side={{ label: "HTML", code: source }}
            lang="html"
            marked={linesOf(node)}
            linkOf={nodeAt}
            onHover={hover}
            onLeave={() => hover(null)}
            onSelect={select}
            className="rounded-none border-0 border-b bg-transparent @min-[48rem]:border-r @min-[48rem]:border-b-0"
          />
          <div className="flex min-w-0 flex-col justify-center gap-3 px-2 py-3">
            <OverviewGraph
              nodes={nodes}
              layout={layout}
              active={active}
              related={sameLine(nodes, node)}
              tabStop={tabStop}
              factsId={factsId}
              onHover={hover}
              onSelect={select}
              onKey={onKey}
            />
            <OverviewLegend />
          </div>
        </div>
        <p id={factsId} data-overview-facts className={cn("z-20 flex min-h-16 items-center rounded-b-xl border-t bg-raised px-3 py-2 text-sm leading-5 sm:min-h-14", node && "sticky bottom-0")}>
          <span className={node ? undefined : "text-muted-foreground"}>
            <InlineText text={node ? nodeFacts(node, nodes) : HINT} />
          </span>
        </p>
      </SceneFrame>
    </section>
  )
}

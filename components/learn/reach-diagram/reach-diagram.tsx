"use client"

import { useRef } from "react"

import { Badge } from "@/components/ui/badge"
import { reachName } from "@/lib/diff/reach-diff"
import { reachableIds } from "@/lib/memory/reachability"
import type { ReachState } from "@/lib/scenario/trace-reach"

import { ArrowLayer } from "../memory-diagram/arrow-layer"
import { useArrows } from "../memory-diagram/use-arrows"
import { describeReach } from "./describe"
import { ReachCard, ReachValue, type ReachStatus } from "./reach-card"
import { reachRoute } from "./route"

/** Props grafu dosiahnuteľnosti. */
export type ReachDiagramProps = {
  state: ReachState
  /** Stav pred krokom, voči nemu sa zvýraznia zmeny. */
  previous: ReachState
}

function statusOf(id: string, alive: Set<string>, phase: ReachState["phase"]): ReachStatus {
  if (id === "0") return "root"
  if (phase === "mark") return alive.has(id) ? "marked" : "unmarked"
  return alive.has(id) ? "reachable" : "unreachable"
}

/** Premenné skriptu ako ďalšie korene v ľavom stĺpci. */
function Roots({ state, previous, row }: ReachDiagramProps & { row: number }) {
  const names = Object.keys(state.vars).filter((name) => name !== "window")
  if (!names.length) return null
  return (
    <ul style={{ gridColumn: 1, gridRow: row }} className="flex flex-col gap-1 self-start">
      {names.map((name) => {
        const changed = JSON.stringify(previous.vars[name]) !== JSON.stringify(state.vars[name])
        return (
          <li key={name} data-var={name} className="flex items-center justify-between gap-1 rounded-lg border px-1">
            <span>{name}</span>
            <ReachValue name={name} value={state.vars[name]} fresh={changed} dashed={false} />
          </li>
        )
      })}
    </ul>
  )
}

function Graph({ state, previous }: ReachDiagramProps) {
  const root = useRef<HTMLDivElement>(null)
  const arrows = useArrows(root, state, reachRoute)
  const alive = reachableIds(state)
  // Premenné stoja v riadku najspodnejších kariet, na ktoré ukazujú.
  const bottom = Math.max(...Object.values(state.places).map((place) => place.row))
  return (
    <div ref={root} aria-hidden className="relative grid grid-cols-[minmax(4.5rem,auto)_minmax(0,1fr)_minmax(0,1fr)] gap-x-4 gap-y-2 pb-6 font-mono text-xs leading-5 @md:gap-x-10">
      {Object.entries(state.objects).map(([id, object]) => {
        const { name, col, row } = state.places[id]
        return (
          <ReachCard
            key={id}
            id={id}
            name={name}
            object={object}
            previous={previous.objects[Number(id)]}
            status={statusOf(id, alive, state.phase)}
            style={{ gridColumn: col, gridRow: row }}
          />
        )
      })}
      <Roots state={state} previous={previous} row={bottom} />
      <ArrowLayer arrows={arrows} />
    </div>
  )
}

/** Fáza zberu a uvoľnené objekty ako text nad grafom. */
function caption({ state, previous }: ReachDiagramProps): string {
  if (state.phase === "mark") return "Fáza mark: prechod po šípkach od koreňov."
  if (state.phase !== "sweep") return "Korene: window a premenné skriptu."
  const gone = Object.keys(previous.objects).filter((id) => !(id in state.objects))
  return `Fáza sweep: uvoľnené ${gone.map((id) => reachName(previous, id)).join(", ")}.`
}

/** Model grafu od koreňov: dosiahnuteľné, nedosiahnuteľné a fázy zberu. */
export function ReachDiagram(props: ReachDiagramProps) {
  return (
    <section aria-label="Graf dosiahnuteľnosti" className="@container flex min-w-0 flex-col gap-2 rounded-xl border bg-muted/30 p-2">
      <p className="flex flex-wrap items-center gap-2">
        <Badge variant="outline">model</Badge>
        <span className="min-w-0 text-xs">{caption(props)}</span>
      </p>
      <Graph {...props} />
      <ul className="sr-only">
        {describeReach(props.state).map((line) => (
          <li key={line}>{line}</li>
        ))}
      </ul>
    </section>
  )
}

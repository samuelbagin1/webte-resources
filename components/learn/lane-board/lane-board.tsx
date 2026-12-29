"use client"

import { useRef } from "react"

import { Badge } from "@/components/ui/badge"
import type { TraceOutput } from "@/lib/scenario/trace"
import { LANES, LANE_NAMES, describeLanes, type LaneId, type LaneItem, type LaneState, type LoopPhase } from "@/lib/scenario/trace-lanes"
import { cn } from "@/lib/utils"

import { useFlip } from "./use-flip"

/** Props diagramu event loopu. */
export type LaneBoardProps = {
  state: LaneState
  /** Stav pred krokom, voči nemu sa označia nové a presunuté karty. */
  previous: LaneState
  /** Všetky výpisy po kroku. */
  log: readonly TraceOutput[]
  /** Koľko posledných výpisov pribudlo. */
  added: number
}

const BORDER: Record<LaneId, string> = {
  stack: "border-solid",
  webapi: "border-dashed",
  micro: "border-double border-4",
  task: "border-solid border-l-4",
}

const PHASES: { id: string; label: string; active: LoopPhase[] }[] = [
  { id: "task", label: "1 task", active: ["script", "task"] },
  { id: "micro", label: "všetky microtasky", active: ["micro"] },
  { id: "render", label: "vykreslenie (ak treba)", active: [] },
]

function Phase({ phase }: { phase: LoopPhase }) {
  return (
    <p className="flex flex-wrap items-center gap-1 text-xs" data-phase={phase}>
      <span className="font-medium">Event loop:</span>
      {PHASES.map(({ id, label, active }, i) => {
        const on = active.includes(phase)
        return (
          <span key={id} className="flex items-center gap-1">
            {i > 0 && <span aria-hidden>→</span>}
            <span className={cn("rounded-full border px-2 py-0.5", on && "border-foreground bg-primary font-semibold text-primary-foreground")}>
              {on && <span aria-hidden>▶ </span>}
              {label}
            </span>
          </span>
        )
      })}
    </p>
  )
}

/** Značka karty: `+` nová, `→` presunutá z iného pruhu. */
function markOf(item: LaneItem, lane: LaneId, previous: LaneState) {
  const from = LANES.find((l) => previous[l].some((i) => i.id === item.id))
  if (!from) return "+"
  return from === lane ? "" : "→"
}

function Card({ item, mark }: { item: LaneItem; mark: string }) {
  return (
    <li
      data-flip={item.id}
      data-mark={mark}
      className={cn(
        "relative z-10 max-w-full rounded-md border bg-card px-1.5 py-0.5 font-mono wrap-anywhere",
        item.line && "border-input",
        mark === "+" && "bg-diff-added",
        mark === "→" && "border-2 border-foreground bg-diff-changed"
      )}
    >
      {mark && <span aria-hidden>{mark} </span>}
      {item.label}
      {item.detail && <span className="block font-sans text-muted-foreground">{item.detail}</span>}
    </li>
  )
}

function Lane({ lane, state, previous }: { lane: LaneId; state: LaneState; previous: LaneState }) {
  // Vrch zásobníka je hore, vo fronte je hore najstaršia položka.
  const items = lane === "stack" ? [...state[lane]].reverse() : state[lane]
  return (
    <div data-lane={lane} className={cn("flex min-h-18 min-w-0 flex-col gap-1 rounded-lg border bg-background p-1.5", BORDER[lane])}>
      <p className="font-semibold">{LANE_NAMES[lane]}</p>
      {items.length === 0 && <p className="text-muted-foreground">prázdne</p>}
      <ul className="flex flex-col items-start gap-1">
        {items.map((item) => (
          <Card key={item.id} item={item} mark={markOf(item, lane, previous)} />
        ))}
      </ul>
    </div>
  )
}

function ConsoleLane({ log, added }: Pick<LaneBoardProps, "log" | "added">) {
  return (
    <div data-lane="console" className="col-span-2 flex flex-wrap items-center gap-1 rounded-lg border bg-background p-1.5">
      <p className="mr-1 font-semibold">Console</p>
      {log.length === 0 && <p className="text-muted-foreground">zatiaľ bez výpisu</p>}
      <ol aria-label="Výpisy v konzole" className="flex min-w-0 flex-wrap gap-1">
        {log.map((out, i) => {
          const isNew = i >= log.length - added
          return (
            <li key={i} className={cn("rounded-md border px-2 py-0.5 font-mono text-sm wrap-anywhere", isNew && "border-2 border-foreground bg-diff-added")}>
              {isNew && <span aria-hidden>+ </span>}
              {out.text}
              <span className="sr-only"> (riadok {out.line})</span>
            </li>
          )
        })}
      </ol>
    </div>
  )
}

/** Pruhy event loopu; karta s rovnakým `id` sa medzi pruhmi viditeľne presunie. */
export function LaneBoard({ state, previous, log, added }: LaneBoardProps) {
  const root = useRef<HTMLDivElement>(null)
  useFlip(root, state)
  return (
    <section aria-label="Model event loopu" className="flex min-w-0 flex-col gap-1.5 rounded-xl border bg-muted/30 p-2">
      <div className="flex flex-wrap items-center gap-2">
        <Badge variant="outline">model</Badge>
        <Phase phase={state.phase} />
      </div>
      <div ref={root} className="relative grid grid-cols-2 gap-1.5 text-xs leading-5">
        {LANES.map((lane) => (
          <Lane key={lane} lane={lane} state={state} previous={previous} />
        ))}
        <ConsoleLane log={log} added={added} />
        {state.paused && (
          <p data-lane="paused" className="col-span-2 rounded-lg border border-dashed bg-background p-1.5">
            <span className="mr-1 font-semibold">Pozastavené</span>
            <code>{state.paused}</code> čaká na Promise
          </p>
        )}
      </div>
      <p className="text-xs text-muted-foreground">Task Queue je zjednodušenie: prehliadač má viac front taskov.</p>
      <ul className="sr-only">
        {describeLanes(state).map((line) => (
          <li key={line}>{line}</li>
        ))}
      </ul>
    </section>
  )
}

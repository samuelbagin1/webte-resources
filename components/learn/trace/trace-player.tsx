"use client"

import type { TraceData } from "@/lib/scenario/trace"
import { linesInStep } from "@/lib/step/line-time"

import { ShortcutsHelp } from "../shortcuts-help"
import { StepPlayer } from "../step-player/step-player"
import { TraceBody } from "./trace-body"

/** Props prehrávača trace scény. */
export type TracePlayerProps = { id: string; title: string; scenario: TraceData }

/** StepPlayer s telom trace scény. */
export function TracePlayer({ id, title, scenario }: TracePlayerProps) {
  return (
    <div data-scene="trace">
      <StepPlayer scene={id} steps={scenario.steps} linesAt={(i) => linesInStep(scenario.code, i)} label={title} tools={<ShortcutsHelp codeToggle={false} />}>
        <TraceBody scenario={scenario} title={title} />
      </StepPlayer>
    </div>
  )
}

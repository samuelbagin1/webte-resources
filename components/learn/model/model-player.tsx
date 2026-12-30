"use client"

import type { ModelData } from "@/lib/scenario/model"
import { linesInStep } from "@/lib/step/line-time"

import { ShortcutsHelp } from "../shortcuts-help"
import { StepPlayer } from "../step-player/step-player"
import { ModelBody } from "./model-body"

/** Props prehrávača scény nad modelom. */
export type ModelPlayerProps = { id: string; title: string; scenario: ModelData }

/** Riadky kroku; kódy vedľa seba bežia naraz, preto rozhoduje dlhší. */
const linesAt = ({ code, panes }: ModelData, step: number) =>
  Math.max(...(panes ?? [{ code }]).map((pane) => linesInStep(pane.code, step)))

/** StepPlayer s telom scény nad modelom. */
export function ModelPlayer({ id, title, scenario }: ModelPlayerProps) {
  return (
    <div className="my-6 [[role=tabpanel]_&]:my-0" data-scene="model">
      <StepPlayer scene={id} steps={scenario.steps} linesAt={(i) => linesAt(scenario, i)} label={title} tools={<ShortcutsHelp codeToggle={false} />}>
        <ModelBody scenario={scenario} title={title} />
      </StepPlayer>
    </div>
  )
}

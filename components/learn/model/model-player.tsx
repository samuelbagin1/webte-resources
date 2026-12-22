"use client"

import type { ModelData } from "@/lib/scenario/model"

import { ShortcutsHelp } from "../shortcuts-help"
import { StepPlayer } from "../step-player/step-player"
import { ModelBody } from "./model-body"

/** Props prehrávača scény nad modelom. */
export type ModelPlayerProps = { id: string; title: string; scenario: ModelData }

/** StepPlayer s telom scény nad modelom. */
export function ModelPlayer({ id, title, scenario }: ModelPlayerProps) {
  return (
    <div className="my-6 [[role=tabpanel]_&]:my-0" data-scene="model">
      <StepPlayer scene={id} steps={scenario.steps} label={title} tools={<ShortcutsHelp codeToggle={false} />}>
        <ModelBody scenario={scenario} title={title} />
      </StepPlayer>
    </div>
  )
}

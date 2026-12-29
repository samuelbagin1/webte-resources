"use client"

import type { CanvasScenario } from "@/lib/scenario/canvas"

import { ShortcutsHelp } from "../shortcuts-help"
import { StepPlayer } from "../step-player/step-player"
import { CanvasBody } from "./canvas-body"

/** Props canvas scény. */
export type CanvasSceneProps = {
  /** Id scény, tvorí hash `#krok-<id>-<n>`. */
  id: string
  /** Prístupný názov scény. */
  title: string
  /** Scenár z `canvasScenario`. */
  scenario: CanvasScenario
}

/** Krokované kreslenie na plátno. */
export function CanvasScene({ id, title, scenario }: CanvasSceneProps) {
  return (
    <div className="my-6" data-scene="canvas">
      <StepPlayer scene={id} steps={scenario.steps} linesAt={(i) => scenario.steps[i].lines.length} label={title} tools={<ShortcutsHelp codeToggle={false} />}>
        <CanvasBody scenario={scenario} title={title} />
      </StepPlayer>
    </div>
  )
}

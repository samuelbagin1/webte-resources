"use client"

import { useState } from "react"

import type { CssScenario, StepMeta } from "@/lib/scenario/types"

import type { WidthChoice } from "./viewport-controls"

/**
 * Šírka náhľadu: voľba používateľa, inak šírka kroku, inak predvolená šírka
 * scenára; `width` bez hodnoty znamená šírku panela. Voľba ostáva aj v ďalších
 * krokoch, kým ju používateľ neobnoví.
 */
export function useViewport(scenario: CssScenario, step: StepMeta) {
  const [choice, choose] = useState<WidthChoice | null>(null)
  return {
    options: scenario.viewport,
    width: choice?.width ?? step.width ?? scenario.viewport?.width,
    screen: choice?.screen,
    userWidth: choice?.width,
    choose,
  }
}

/** Výsledok `useViewport`. */
export type Viewport = ReturnType<typeof useViewport>

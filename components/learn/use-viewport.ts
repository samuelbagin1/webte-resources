"use client"

import { useState } from "react"

import type { CssScenario, StepMeta } from "@/lib/scenario/types"

import type { WidthChoice } from "./viewport-controls"

/**
 * Šírka náhľadu: voľba používateľa, inak šírka kroku, inak predvolená šírka
 * scenára; `width` bez hodnoty znamená šírku panela. Voľba platí pre jeden krok.
 */
export function useViewport(
  scenario: CssScenario,
  step: StepMeta,
  index: number
) {
  const [state, setState] = useState<{ index: number; choice: WidthChoice | null }>(
    { index, choice: null }
  )
  if (state.index !== index) setState({ index, choice: null })
  const choice = state.index === index ? state.choice : null
  return {
    options: scenario.viewport,
    width: choice?.width ?? step.width ?? scenario.viewport?.width,
    screen: choice?.screen,
    userWidth: choice?.width,
    choose: (next: WidthChoice | null) => setState({ index, choice: next }),
  }
}

/** Výsledok `useViewport`. */
export type Viewport = ReturnType<typeof useViewport>

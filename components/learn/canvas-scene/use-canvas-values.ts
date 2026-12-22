import { useState } from "react"

import { defaultsOf, type CanvasValues } from "@/lib/canvas/template"
import type { CanvasScenario } from "@/lib/scenario/canvas"

/** Hodnoty ovládačov a úchytov; platia pre celú scénu, kým ich používateľ neobnoví. */
export function useCanvasValues(scenario: CanvasScenario) {
  const [edits, setEdits] = useState<CanvasValues>({})
  return {
    values: { ...defaultsOf(scenario.params), ...edits },
    edited: Object.keys(edits).length > 0,
    set: (next: CanvasValues) => setEdits((old) => ({ ...old, ...next })),
    reset: () => setEdits({}),
  }
}

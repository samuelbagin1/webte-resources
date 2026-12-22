/** Spustenie zobrazeného kódu nad záznamovým plátnom. */

import { createRecorder } from "./context"
import type { CanvasSize, CanvasState } from "./types"

/** Výsledok behu: stav plátna a zoznam volaní. */
export interface CanvasRun {
  state: CanvasState
  calls: string[]
}

/**
 * Vykoná kód od prázdneho plátna. Kód získa plátno cez
 * `document.querySelector("canvas")`, takže rovnaký text beží aj po skopírovaní.
 * Kód je dôveryhodný: pochádza z repozitára a z čísel ovládačov.
 */
export function runCanvas(
  code: string,
  size: CanvasSize,
  target?: CanvasRenderingContext2D
): CanvasRun {
  const { recording, canvas } = createRecorder(size, target)
  const document = { querySelector: () => canvas }
  new Function("document", code)(document)
  return { state: recording.state, calls: recording.calls }
}

/**
 * Záznamový 2D kontext: každé volanie zapíše do modelu a, ak dostane skutočný
 * kontext, pošle ho aj jemu. Kód lekcie tak beží nezmenený.
 */

import { pathMethods } from "./context-path"
import { paintMethods } from "./context-paint"
import { styleProperties } from "./context-style"
import { transformMethods } from "./context-transform"
import { initialState } from "./state"
import type { CanvasSize, CanvasState } from "./types"

/** Spoločné pre skupiny metód. */
export interface Recording {
  state: CanvasState
  /** Skutočný kontext; bez neho sa iba počíta model (build, testy). */
  target?: CanvasRenderingContext2D
  /** Názvy volaní a priradení v poradí. */
  calls: string[]
}

/** Kontext, ktorý model pozná. Volanie mimo neho skončí `TypeError`. */
export function recordingContext(recording: Recording) {
  const context = {
    ...pathMethods(recording),
    ...paintMethods(recording),
    ...transformMethods(recording),
  }
  Object.defineProperties(context, styleProperties(recording))
  return context
}

/** Nové plátno so záznamom; `canvas` je to, čo kód dostane z `querySelector`. */
export function createRecorder(size: CanvasSize, target?: CanvasRenderingContext2D) {
  const recording: Recording = { state: initialState(size), target, calls: [] }
  const context = recordingContext(recording)
  const canvas = {
    width: size.width,
    height: size.height,
    getContext(type: string) {
      if (type !== "2d") return null
      recording.state.hasContext = true
      recording.calls.push("getContext")
      return context
    },
  }
  return { recording, canvas }
}

/** Metódy záznamového kontextu, ktoré kreslia pixely alebo vytvárajú gradient. */

import type { Recording } from "./context"
import { paintPath, paintRect, paintText } from "./paint"
import type { Gradient } from "./types"

/** Gradient, ktorý kód priradí do `fillStyle`. */
export interface RecordedGradient {
  id: string
  /** Skutočný gradient, ak sa kreslí. */
  real?: CanvasGradient
  addColorStop(offset: number, color: string): void
}

function gradient(
  { state, calls }: Recording,
  type: Gradient["type"],
  args: number[],
  real?: CanvasGradient
): RecordedGradient {
  const index = state.gradients.push({ type, args, stops: [] }) - 1
  calls.push(type === "linear" ? "createLinearGradient" : "createRadialGradient")
  return {
    id: `gradient:${index}`,
    real,
    addColorStop(offset, color) {
      real?.addColorStop(offset, color)
      state.gradients[index].stops.push({ offset, color })
      calls.push("addColorStop")
    },
  }
}

/** `stroke`, `fill`, obdĺžniky, text a gradienty. */
export function paintMethods(recording: Recording) {
  const { state, target, calls } = recording
  return {
    stroke() {
      paintPath(state, "stroke")
      target?.stroke()
      calls.push("stroke")
    },
    fill() {
      paintPath(state, "fill")
      target?.fill()
      calls.push("fill")
    },
    fillRect(x: number, y: number, w: number, h: number) {
      paintRect(state, "fillRect", x, y, w, h)
      target?.fillRect(x, y, w, h)
      calls.push("fillRect")
    },
    clearRect(x: number, y: number, w: number, h: number) {
      paintRect(state, "clearRect", x, y, w, h)
      target?.clearRect(x, y, w, h)
      calls.push("clearRect")
    },
    fillText(text: string, x: number, y: number) {
      paintText(state, text, x, y)
      target?.fillText(text, x, y)
      calls.push("fillText")
    },
    createLinearGradient(x0: number, y0: number, x1: number, y1: number) {
      const real = target?.createLinearGradient(x0, y0, x1, y1)
      return gradient(recording, "linear", [x0, y0, x1, y1], real)
    },
    createRadialGradient(x0: number, y0: number, r0: number, x1: number, y1: number, r1: number) {
      const real = target?.createRadialGradient(x0, y0, r0, x1, y1, r1)
      return gradient(recording, "radial", [x0, y0, r0, x1, y1, r1], real)
    },
  }
}

/** Metódy cesty záznamového kontextu. */

import type { Recording } from "./context"
import * as path from "./path"

/** `beginPath`, `moveTo`, `lineTo`, `arc` a `closePath`. */
export function pathMethods({ state, target, calls }: Recording) {
  return {
    beginPath() {
      path.beginPath(state)
      target?.beginPath()
      calls.push("beginPath")
    },
    moveTo(x: number, y: number) {
      path.moveTo(state, x, y)
      target?.moveTo(x, y)
      calls.push("moveTo")
    },
    lineTo(x: number, y: number) {
      path.lineTo(state, x, y)
      target?.lineTo(x, y)
      calls.push("lineTo")
    },
    arc(x: number, y: number, radius: number, start: number, end: number, anticlockwise = false) {
      path.arc(state, x, y, radius, start, end, anticlockwise)
      target?.arc(x, y, radius, start, end, anticlockwise)
      calls.push("arc")
    },
    closePath() {
      path.closePath(state)
      target?.closePath()
      calls.push("closePath")
    },
  }
}

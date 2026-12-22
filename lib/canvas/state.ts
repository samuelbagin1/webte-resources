/** Východiskový stav plátna podľa špecifikácie. */

import { IDENTITY } from "./geometry"
import type { CanvasSize, CanvasState, Style } from "./types"

/** Predvolené štýly nového kontextu. */
export const DEFAULT_STYLE: Style = {
  fillStyle: "#000000",
  strokeStyle: "#000000",
  lineWidth: 1,
  font: "10px sans-serif",
  textAlign: "start",
  textBaseline: "alphabetic",
}

/** Prázdne plátno bez kontextu. */
export function initialState(size: CanvasSize): CanvasState {
  return {
    size,
    hasContext: false,
    pen: null,
    path: [],
    painted: [],
    matrix: IDENTITY,
    style: { ...DEFAULT_STYLE },
    stack: [],
    gradients: [],
  }
}

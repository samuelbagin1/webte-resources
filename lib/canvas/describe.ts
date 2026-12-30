/** Textová alternatíva plátna pre čítače obrazovky. */

import { formatPoint } from "./format"
import { segmentsOf } from "./path"
import { segmentsText } from "./segments-text"
import type { CanvasState } from "./types"

/** Čo je na plátne nakreslené, čo čaká v ceste a kde je pero. */
export function describeCanvas(state: CanvasState): string {
  const { width, height } = state.size
  const unpainted = segmentsOf(state).filter((s) => !s.painted)
  const painted = state.painted.map((p) => (p.kind === "clearRect" ? `zmazaný ${p.label}` : p.label)).join("; ")
  return [
    `Plátno ${width} × ${height}.`,
    painted ? `Nakreslené: ${painted}.` : "Nič nie je nakreslené.",
    unpainted.length ? `Nenakreslená cesta: ${segmentsText(unpainted)}.` : "",
    state.pen ? `Pero: ${formatPoint(state.pen)}.` : "",
  ]
    .filter(Boolean)
    .join(" ")
}

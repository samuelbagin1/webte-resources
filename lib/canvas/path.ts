/**
 * Aktuálna cesta: `beginPath`, `moveTo`, `lineTo`, `arc` a `closePath` menia iba
 * stav cesty, pixely nie. Body sa transformujú v čase volania.
 */

import { apply, arcPoints, arcSweep } from "./geometry"
import type { CanvasState, Point, Segment, Subpath } from "./types"

const last = (state: CanvasState): Subpath | undefined => state.path[state.path.length - 1]

function open(state: CanvasState, at: Point) {
  state.path.push({ start: at, segments: [] })
  state.pen = at
}

function extend(state: CanvasState, kind: Segment["kind"], points: Point[]) {
  last(state)!.segments.push({ kind, points, painted: false })
  state.pen = points[points.length - 1]
}

/** Zahodí cestu aj pero; nakreslené pixely ostávajú. */
export function beginPath(state: CanvasState) {
  state.path = []
  state.pen = null
  state.arc = undefined
}

/** Začne novú podcestu bez kreslenia. */
export function moveTo(state: CanvasState, x: number, y: number) {
  open(state, apply(state.matrix, x, y))
}

/** Úsečka od pera; bez podcesty iba nastaví pero. */
export function lineTo(state: CanvasState, x: number, y: number) {
  const to = apply(state.matrix, x, y)
  if (!state.pen) open(state, to)
  else extend(state, "line", [state.pen, to])
}

/** Oblúk; ak je pero inde ako jeho začiatok, pridá k nemu úsečku. */
export function arc(
  state: CanvasState,
  x: number,
  y: number,
  radius: number,
  start: number,
  end: number,
  anticlockwise = false
) {
  if (radius < 0) throw new RangeError("arc: polomer nesmie byť záporný")
  const points = arcPoints([x, y], radius, start, arcSweep(start, end, anticlockwise)).map((p) =>
    apply(state.matrix, p[0], p[1])
  )
  const from = state.pen
  if (!from) open(state, points[0])
  else if (Math.hypot(from[0] - points[0][0], from[1] - points[0][1]) > 1e-6) {
    extend(state, "connect", [from, points[0]])
  }
  extend(state, "arc", points)
  state.arc = { x, y, radius, start, end, anticlockwise, matrix: state.matrix }
}

/** Úsečka späť na začiatok podcesty; ďalšia podcesta začína v tom istom bode. */
export function closePath(state: CanvasState) {
  const subpath = last(state)
  if (!subpath || !state.pen) return
  extend(state, "close", [state.pen, subpath.start])
  open(state, subpath.start)
}

/** Úseky cesty v poradí, v akom vznikli. */
export function segmentsOf(state: CanvasState): Segment[] {
  return state.path.flatMap((subpath) => subpath.segments)
}

/** `stroke` a `fill` cestu nezmažú, iba ju označia za nakreslenú. */
export function markPainted(state: CanvasState) {
  for (const segment of segmentsOf(state)) segment.painted = true
}

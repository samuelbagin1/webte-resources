/** Volania, ktoré menia pixely. Model si drží iba ich slovný záznam. */

import { formatNumber, formatPoint } from "./format"
import { IDENTITY } from "./geometry"
import { markPainted, segmentsOf } from "./path"
import { segmentsText } from "./segments-text"
import type { CanvasState } from "./types"

/** Ako sa volá farba v texte: gradient podľa typu, inak zápis farby. */
export function styleText(state: CanvasState, value: string): string {
  const match = /^gradient:(\d+)$/.exec(value)
  if (!match) return value
  return state.gradients[Number(match[1])].type === "linear" ? "lineárny prechod" : "radiálny prechod"
}

const transformed = (state: CanvasState) =>
  state.matrix.some((v, i) => v !== IDENTITY[i]) ? " v transformovanej sústave" : ""

/** `stroke()` a `fill()` nakreslia aktuálnu cestu a ponechajú ju. */
export function paintPath(state: CanvasState, kind: "stroke" | "fill") {
  const segments = segmentsOf(state)
  if (!segments.length) return
  markPainted(state)
  const stroke = kind === "stroke"
  const color = styleText(state, stroke ? state.style.strokeStyle : state.style.fillStyle)
  const what = stroke ? "obrys cesty" : "výplň cesty"
  state.painted.push({ kind, label: `${what} (${segmentsText(segments)}), ${color}` })
}

/** `fillRect` a `clearRect` kreslia priamo a cestu nemenia. */
export function paintRect(
  state: CanvasState,
  kind: "fillRect" | "clearRect",
  x: number,
  y: number,
  width: number,
  height: number
) {
  const where = `${formatPoint([x, y])} ${formatNumber(width)} × ${formatNumber(height)}${transformed(state)}`
  const label =
    kind === "clearRect"
      ? `zmazaný obdĺžnik ${where}`
      : `obdĺžnik ${where}, ${styleText(state, state.style.fillStyle)}`
  state.painted.push({ kind, label })
}

/** `fillText` nakreslí text a zapamätá si kotviaci bod pre vodiace čiary. */
export function paintText(state: CanvasState, text: string, x: number, y: number) {
  const { textAlign: align, textBaseline: baseline, fillStyle } = state.style
  state.anchor = { x, y, align, baseline, matrix: state.matrix }
  const label = `text „${text}“ v bode ${formatPoint([x, y])}${transformed(state)}, ${styleText(state, fillStyle)}`
  state.painted.push({ kind: "fillText", label })
}

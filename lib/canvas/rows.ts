/** Riadky panelu „Čo sa zmenilo“: rozdiel stavu plátna pred krokom a po ňom. */

import { formatAngle, formatNumber, formatPoint } from "./format"
import { decompose } from "./geometry"
import { styleText } from "./paint"
import { segmentsOf } from "./path"
import type { CanvasRun } from "./run"
import { segmentsText } from "./segments-text"
import type { CanvasState, Gradient, Segment } from "./types"

/** Stav pred krokom, beh po ňom a volania, ktoré krok pridal. */
type Diff = { before: CanvasState; after: CanvasState; calls: string[] }

const paintedRows = ({ before, after }: Diff) =>
  after.painted.slice(before.painted.length).map((p) => `nakreslené: ${p.label}`)

function penRows({ before, after }: Diff): string[] {
  const { pen } = after
  if (!pen) return before.pen ? ["pero: bez polohy"] : []
  const same = before.pen && formatPoint(before.pen) === formatPoint(pen)
  return same ? [] : [`pero → ${formatPoint(pen)}`]
}

function segmentRow(segment: Segment, after: CanvasState): string {
  const end = formatPoint(segment.points[segment.points.length - 1])
  if (segment.kind === "connect") return `cesta: + úsečka k začiatku oblúka ${end}`
  if (segment.kind === "close") return `cesta: + úsečka späť na začiatok ${end}`
  const { start, end: stop, anticlockwise } = after.arc!
  const direction = anticlockwise ? "proti smeru ručičiek" : "v smere ručičiek"
  return `cesta: + oblúk ${formatAngle(start)} → ${formatAngle(stop)}, ${direction}`
}

/** Nové úseky; po `beginPath` sú nové všetky. */
function pathRows({ before, after, calls }: Diff): string[] {
  const old = segmentsOf(before)
  const cleared = calls.includes("beginPath")
  const added = segmentsOf(after).slice(cleared ? 0 : old.length)
  const rows = cleared && old.length ? [`cesta: zahodená (${segmentsText(old)})`] : []
  const lines = added.filter((s) => s.kind === "line")
  if (lines.length) rows.push(`cesta: + ${segmentsText(lines)}`)
  rows.push(...added.filter((s) => s.kind !== "line").map((s) => segmentRow(s, after)))
  const painting = calls.includes("stroke") || calls.includes("fill")
  if (painting) rows.push(`cesta: ostáva (${segmentsText(segmentsOf(after))})`)
  return rows
}

function gradientText({ type, args }: Gradient): string {
  const [a, b, c, d, e, f] = args
  if (type === "linear") return `lineárny ${formatPoint([a, b])} → ${formatPoint([c, d])}`
  return `radiálny ${formatPoint([a, b])} r ${formatNumber(c)} → ${formatPoint([d, e])} r ${formatNumber(f)}`
}

function gradientRows({ before, after }: Diff): string[] {
  const created = after.gradients.slice(before.gradients.length).map((g) => `prechod: ${gradientText(g)}`)
  const stops = after.gradients.flatMap((gradient, i) =>
    gradient.stops
      .slice(before.gradients[i]?.stops.length ?? 0)
      .map((s) => `zarážka ${formatNumber(s.offset)}: ${s.color}`)
  )
  return [...created, ...stops]
}

function styleRows({ before, after }: Diff): string[] {
  return (Object.keys(after.style) as (keyof CanvasState["style"])[]).flatMap((name) => {
    const [from, to] = [before.style[name], after.style[name]]
    if (from === to) return []
    const text = (state: CanvasState, value: string | number) =>
      typeof value === "number" ? formatNumber(value) : styleText(state, value)
    return [`${name}: ${text(before, from)} → ${text(after, to)}`]
  })
}

/** Posun, otočenie a mierka, ktoré sa zmenili: meno, hodnota pred a po. */
function axisChanges({ before, after }: Diff) {
  const [from, to] = [decompose(before.matrix), decompose(after.matrix)]
  return (
    [
      ["počiatok", formatPoint(from.origin), formatPoint(to.origin)],
      ["otočenie", formatAngle(from.angle), formatAngle(to.angle)],
      ["mierka", formatNumber(from.scale), formatNumber(to.scale)],
    ] as const
  ).filter(([, old, next]) => old !== next)
}

/** `restore` vracia viac vecí naraz, preto sú v jednom riadku iba nové hodnoty. */
function transformRows(diff: Diff): string[] {
  const changed = axisChanges(diff)
  if (diff.calls.includes("restore")) {
    const back = changed.map(([name, , next]) => `${name} ${next}`).join(", ")
    return [`restore(): ${back || "uložený stav obnovený"}`]
  }
  const saved = diff.calls.includes("save") ? ["save(): transformácia a štýly uložené"] : []
  return [...saved, ...changed.map(([name, old, next]) => `${name}: ${old} → ${next}`)]
}

/** Zmeny kroku v poradí: pixely, pero, cesta, prechod, štýly, sústava. */
export function canvasRows(before: CanvasRun, after: CanvasRun, size = "300 × 200"): string[] {
  const diff = {
    before: before.state,
    after: after.state,
    calls: after.calls.slice(before.calls.length),
  }
  const context = !before.state.hasContext && after.state.hasContext
  const painted = paintedRows(diff)
  return [
    ...(context ? [`ctx: 2D kontext plátna ${size}`] : []),
    ...painted,
    ...penRows(diff),
    ...pathRows(diff),
    ...gradientRows(diff),
    ...styleRows(diff),
    ...transformRows(diff),
    ...(painted.length ? [] : ["pixely: bez zmeny"]),
  ]
}

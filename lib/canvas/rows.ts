/** Riadky panelu „Čo sa zmenilo“: rozdiel stavu plátna pred krokom a po ňom. */

import { formatAngle, formatNumber, formatPoint } from "./format"
import { decompose } from "./geometry"
import { styleText } from "./paint"
import { segmentsOf } from "./path"
import type { CanvasRun } from "./run"
import { segmentsText } from "./segments-text"
import type { CanvasState, Gradient, Paint, Segment } from "./types"

/** Stav pred krokom, beh po ňom a volania, ktoré krok pridal. */
type Diff = { before: CanvasState; after: CanvasState; calls: string[] }

const PAINTED: Record<Paint["kind"], string> = {
  stroke: "nakreslený",
  fill: "nakreslená",
  fillRect: "nakreslený",
  fillText: "nakreslený",
  clearRect: "zmazaný",
}

function paintedRows({ before, after }: Diff): string[] {
  const added = after.painted.slice(before.painted.length)
  if (!added.length) return ["plátno: nič sa nenakreslilo"]
  return added.map((p) => `plátno: ${PAINTED[p.kind]} ${p.label}`)
}

function penRows({ before, after }: Diff): string[] {
  const [from, to] = [before.pen, after.pen].map((pen) => (pen ? formatPoint(pen) : "bez polohy"))
  return from === to ? [] : [`pero: ${from} → ${to}`]
}

function segmentRow(segment: Segment, after: CanvasState): string {
  const end = formatPoint(segment.points[segment.points.length - 1])
  if (segment.kind === "connect") return `cesta: pribudla úsečka k začiatku oblúka ${end}`
  if (segment.kind === "close") return `cesta: pribudla úsečka späť na začiatok ${end}`
  const { start, end: stop, anticlockwise } = after.arc!
  const direction = anticlockwise ? "proti smeru hodinových ručičiek" : "v smere hodinových ručičiek"
  return `cesta: pribudol oblúk ${formatAngle(start)} → ${formatAngle(stop)} ${direction}`
}

/** `pribudla 1 úsečka`, `pribudli 2 úsečky`, `pribudlo 5 úsečiek`. */
const addedText = (lines: Segment[]) =>
  `${lines.length === 1 ? "pribudla" : lines.length <= 4 ? "pribudli" : "pribudlo"} ${segmentsText(lines)}`

/** Nové úseky; po `beginPath` sú nové všetky. */
function pathRows({ before, after, calls }: Diff): string[] {
  const old = segmentsOf(before)
  const cleared = calls.includes("beginPath")
  const added = segmentsOf(after).slice(cleared ? 0 : old.length)
  const dropped = old.length ? `stará zahodená (${segmentsText(old)}), ` : ""
  const rows = cleared ? [`cesta: ${dropped}začala sa nová`] : []
  const lines = added.filter((s) => s.kind === "line")
  if (lines.length) rows.push(`cesta: ${addedText(lines)}`)
  rows.push(...added.filter((s) => s.kind !== "line").map((s) => segmentRow(s, after)))
  return rows
}

/** Kreslenie cestu nezmaže; riadok patrí až za to, čo sa nakreslilo. */
const keptRows = ({ after, calls }: Diff) =>
  calls.includes("stroke") || calls.includes("fill") ? [`cesta: nezmazaná (${segmentsText(segmentsOf(after))})`] : []

function gradientText({ type, args }: Gradient): string {
  const [a, b, c, d, e, f] = args
  if (type === "linear") return `lineárny ${formatPoint([a, b])} → ${formatPoint([c, d])}`
  return `radiálny ${formatPoint([a, b])} r ${formatNumber(c)} → ${formatPoint([d, e])} r ${formatNumber(f)}`
}

const stopPlace = (offset: number) =>
  offset === 0 ? "na začiatku (0)" : offset === 1 ? "na konci (1)" : `v bode ${formatNumber(offset)}`

function gradientRows({ before, after }: Diff): string[] {
  const created = after.gradients.slice(before.gradients.length).map((g) => `prechod: vznikol ${gradientText(g)}`)
  const stops = after.gradients.flatMap((gradient, i) =>
    gradient.stops
      .slice(before.gradients[i]?.stops.length ?? 0)
      .map((s) => `prechod: ${stopPlace(s.offset)} je ${s.color}`)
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

/** `15° (π/12)`; nula je iba `0°`. */
function rotationText(radians: number): string {
  const degrees = `${formatNumber((radians * 180) / Math.PI)}°`
  return degrees === "0°" ? degrees : `${degrees} (${formatAngle(radians)})`
}

/** Posun, otočenie a mierka, ktoré sa zmenili: meno, hodnota pred a po. */
function axisChanges({ before, after }: Diff) {
  const [from, to] = [decompose(before.matrix), decompose(after.matrix)]
  return (
    [
      ["počiatok", formatPoint(from.origin), formatPoint(to.origin)],
      ["otočenie", rotationText(from.angle), rotationText(to.angle)],
      ["mierka", formatNumber(from.scale), formatNumber(to.scale)],
    ] as const
  ).filter(([, old, next]) => old !== next)
}

/** `restore` vracia viac vecí naraz, preto sú v jednom riadku iba nové hodnoty. */
function transformRows(diff: Diff): string[] {
  const changed = axisChanges(diff)
  if (diff.calls.includes("restore")) {
    const back = changed.map(([name, , next]) => `${name} ${next}`).join(", ")
    return [`restore(): ${back ? `sústava späť, ${back}` : "uložený stav obnovený"}`]
  }
  const saved = diff.calls.includes("save") ? ["save(): sústava a štýly uložené"] : []
  return [...saved, ...changed.map(([name, old, next]) => `${name}: ${old} → ${next}`)]
}

/** Zmeny kroku v poradí, v akom ich píše kód: sústava, cesta, pero, prechod, štýly a až potom kreslenie. */
export function canvasRows(before: CanvasRun, after: CanvasRun, size = "300 × 200"): string[] {
  const diff = {
    before: before.state,
    after: after.state,
    calls: after.calls.slice(before.calls.length),
  }
  const context = !before.state.hasContext && after.state.hasContext
  return [
    ...(context ? [`ctx: 2D kontext plátna ${size}`] : []),
    ...transformRows(diff),
    ...pathRows(diff),
    ...penRows(diff),
    ...gradientRows(diff),
    ...styleRows(diff),
    ...paintedRows(diff),
    ...keptRows(diff),
  ]
}

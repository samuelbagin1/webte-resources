/**
 * Výpočty pre `AxisOverlay` z nameraných obdĺžnikov a vypočítaných štýlov:
 * osi, riadky, poradie a voľné miesto flexboxu; stopy, čiary a oblasti gridu.
 */

import { round, type BoxMetrics, type BoxRect } from "./box-model"

/** Prvok s vypočítanými štýlmi z `measure`. */
export type StyledBox = BoxMetrics & { styles?: Record<string, string> }

/** Štýly kontajnera a položiek, ktoré si prekrytie pýta od iframe. */
export const LAYOUT_PROPS = [
  "display",
  "flex-direction",
  "flex-wrap",
  "justify-content",
  "align-items",
  "row-gap",
  "column-gap",
  "grid-template-columns",
  "grid-template-rows",
  "grid-template-areas",
  "flex-grow",
  "flex-shrink",
  "flex-basis",
  "order",
  "position",
] as const

const px = (value?: string) => parseFloat(value ?? "") || 0

/** Vnútro kontajnera (content box) v súradniciach náhľadu. */
export function contentRect(box: BoxMetrics): BoxRect {
  return {
    x: box.rect.x + box.border.left + box.padding.left,
    y: box.rect.y + box.border.top + box.padding.top,
    // V skrytej záložke má iframe nulový rozmer a obsah by vyšiel záporný.
    w: Math.max(0, box.content.w),
    h: Math.max(0, box.content.h),
  }
}

/** Smer hlavnej osi: vodorovne alebo zvisle, prípadne opačne. */
export function mainAxis(direction: string) {
  return {
    horizontal: !direction.startsWith("column"),
    reverse: direction.endsWith("reverse"),
  }
}

/** Jeden flex riadok (pri `column` stĺpec). */
export interface FlexLine {
  /** Indexy položiek (od 0, poradie v HTML) v poradí na obrazovke. */
  items: number[]
  /** Miesto, ktoré neobsadili položky, ich marginy ani `gap`. */
  free: number
}

/** Výsledok `flexFacts`. */
export interface FlexFacts {
  horizontal: boolean
  reverse: boolean
  gap: number
  lines: FlexLine[]
}

const start = (r: BoxRect, horizontal: boolean) => (horizontal ? r.x : r.y)
const size = (r: BoxRect, horizontal: boolean) => (horizontal ? r.w : r.h)

/** Margin box položky: s ním sa počíta riadok aj voľné miesto. */
function outer(box: BoxMetrics): BoxRect {
  const { rect, margin } = box
  return {
    x: rect.x - margin.left,
    y: rect.y - margin.top,
    w: rect.w + margin.left + margin.right,
    h: rect.h + margin.top + margin.bottom,
  }
}

const orderOf = (box: StyledBox) => px(box.styles?.order)

/**
 * Rozdelí položky do riadkov v poradí rozmiestňovania (`order`): nový riadok
 * začína položka, ktorá sa na priečnej osi neprekrýva s doterajším riadkom.
 */
function splitLines(items: readonly StyledBox[], horizontal: boolean) {
  const flow = items
    .map((box, i) => ({ box, i }))
    .sort((a, b) => orderOf(a.box) - orderOf(b.box) || a.i - b.i)
  const lines: { i: number; rect: BoxRect }[][] = []
  let end = 0
  for (const { box, i } of flow) {
    const rect = outer(box)
    const from = start(rect, !horizontal)
    if (!lines.length || from >= end - 0.5) lines.push([])
    lines.at(-1)!.push({ i, rect })
    end = Math.max(end, from + size(rect, !horizontal))
  }
  return lines
}

/** Osi, riadky, poradie na obrazovke a voľné miesto flex kontajnera. */
export function flexFacts(
  container: StyledBox,
  items: readonly StyledBox[]
): FlexFacts {
  const styles = container.styles ?? {}
  const { horizontal, reverse } = mainAxis(styles["flex-direction"] ?? "row")
  const gap = px(styles[horizontal ? "column-gap" : "row-gap"])
  const space = size(contentRect(container), horizontal)
  const lines = splitLines(items, horizontal).map((line) => {
    const used = line.reduce((sum, p) => sum + size(p.rect, horizontal), 0)
    const sorted = [...line].sort(
      (a, b) => start(a.rect, horizontal) - start(b.rect, horizontal)
    )
    return {
      items: sorted.map((p) => p.i),
      free: round(Math.max(0, space - used - gap * (line.length - 1))),
    }
  })
  return { horizontal, reverse, gap, lines }
}

/** Šírky stôp z vypočítanej hodnoty `200px 320px` (mená čiar sa zahodia). */
export function trackSizes(value?: string): number[] {
  return (value ?? "")
    .replace(/\[[^\]]*\]/g, " ")
    .split(/\s+/)
    .filter((v) => /^-?[\d.]+px$/.test(v))
    .map(px)
}

/** Polohy stôp od začiatku obsahu s medzerami. */
function tracks(from: number, sizes: readonly number[], gap: number) {
  let at = from
  return sizes.map((length) => {
    const track = { start: at, size: length }
    at += length + gap
    return track
  })
}

/** Posun stôp, keď ich `justify-content` centruje alebo dá na koniec. */
function offset(free: number, justify = ""): number {
  if (justify === "center") return free / 2
  return justify === "end" || justify === "flex-end" ? free : 0
}

/** Pomenovaná oblasť mriežky. */
export interface GridArea {
  name: string
  rect: BoxRect
}

/** Mapa oblastí `"a a" "b c"` na obdĺžniky buniek (od 0, vrátane). */
export function areaCells(value = "") {
  const rows = [...value.matchAll(/"([^"]*)"|'([^']*)'/g)].map((m) =>
    (m[1] ?? m[2]).trim().split(/\s+/)
  )
  const areas = new Map<
    string,
    { row: [number, number]; col: [number, number] }
  >()
  rows.forEach((cells, r) =>
    cells.forEach((name, c) => {
      if (name.startsWith(".")) return
      const area = areas.get(name)
      if (!area) return void areas.set(name, { row: [r, r], col: [c, c] })
      area.row[1] = Math.max(area.row[1], r)
      area.col[1] = Math.max(area.col[1], c)
    })
  )
  return areas
}

/** Výsledok `gridFacts`. */
export interface GridFacts {
  columns: number[]
  rows: number[]
  /** Polohy čiar 1…n+1 (začiatky stôp a koniec poslednej). */
  columnLines: number[]
  rowLines: number[]
  cells: BoxRect[]
  areas: GridArea[]
}

type Track = { start: number; size: number }

function linePositions(list: readonly Track[]): number[] {
  const last = list.at(-1)
  return last ? [...list.map((t) => t.start), last.start + last.size] : []
}

function span(
  list: readonly Track[],
  [from, to]: readonly [number, number]
): [number, number] | null {
  const a = list[from]
  const b = list[to]
  return a && b ? [a.start, b.start + b.size - a.start] : null
}

/** Stopy, čiary, bunky a pomenované oblasti grid kontajnera. */
export function gridFacts(container: StyledBox): GridFacts {
  const styles = container.styles ?? {}
  const box = contentRect(container)
  const columns = trackSizes(styles["grid-template-columns"])
  const rows = trackSizes(styles["grid-template-rows"])
  const gap = px(styles["column-gap"])
  const used =
    columns.reduce((a, b) => a + b, 0) + gap * Math.max(0, columns.length - 1)
  const cols = tracks(
    box.x + offset(box.w - used, styles["justify-content"]),
    columns,
    gap
  )
  const lines = tracks(box.y, rows, px(styles["row-gap"]))
  const areas = [...areaCells(styles["grid-template-areas"])].flatMap(
    ([name, area]) => {
      const x = span(cols, area.col)
      const y = span(lines, area.row)
      return x && y
        ? [{ name, rect: { x: x[0], y: y[0], w: x[1], h: y[1] } }]
        : []
    }
  )
  return {
    columns: columns.map(round),
    rows: rows.map(round),
    columnLines: linePositions(cols),
    rowLines: linePositions(lines),
    cells: lines.flatMap((r) =>
      cols.map((c) => ({ x: c.start, y: r.start, w: c.size, h: r.size }))
    ),
    areas,
  }
}

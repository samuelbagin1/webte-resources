/** Výpočty box modelu z metrík, ktoré vrátil iframe (`measure`). */

/** Štyri strany v px. */
export interface BoxSides {
  top: number
  right: number
  bottom: number
  left: number
}

/** Obdĺžnik v px vo viewporte náhľadu. */
export interface BoxRect {
  x: number
  y: number
  w: number
  h: number
}

/** Metriky jedného prvku; `rect` je border-box. */
export interface BoxMetrics {
  content: { w: number; h: number }
  padding: BoxSides
  border: BoxSides
  margin: BoxSides
  rect: BoxRect
  sizing: string
}

/** Vrstvy od vonkajšej po vnútornú. */
export const BOX_LAYERS = ["margin", "border", "padding", "content"] as const

/** Jedna vrstva box modelu. */
export type BoxLayer = (typeof BOX_LAYERS)[number]

/** Zaokrúhli na 1 desatinné miesto. */
export const round = (n: number) => Math.round(n * 10) / 10

function grow(r: BoxRect, s: BoxSides, sign: 1 | -1): BoxRect {
  return {
    x: r.x - sign * s.left,
    y: r.y - sign * s.top,
    w: Math.max(0, r.w + sign * (s.left + s.right)),
    h: Math.max(0, r.h + sign * (s.top + s.bottom)),
  }
}

const positive = (s: BoxSides): BoxSides => ({
  top: Math.max(0, s.top),
  right: Math.max(0, s.right),
  bottom: Math.max(0, s.bottom),
  left: Math.max(0, s.left),
})

/** Vonkajší obdĺžnik každej vrstvy (záporný margin sa nekreslí). */
export function layerRects(box: BoxMetrics): Record<BoxLayer, BoxRect> {
  const padding = grow(box.rect, box.border, -1)
  return {
    margin: grow(box.rect, positive(box.margin), 1),
    border: box.rect,
    padding,
    content: grow(padding, box.padding, -1),
  }
}

/** Vodorovný alebo zvislý súčet `border + padding + obsah + padding + border`. */
export function totalSize(box: BoxMetrics, axis: "w" | "h") {
  const [a, b] =
    axis === "w" ? (["left", "right"] as const) : (["top", "bottom"] as const)
  const parts = [
    box.border[a],
    box.padding[a],
    box.content[axis],
    box.padding[b],
    box.border[b],
  ].map(round)
  return { parts, total: round(box.rect[axis]) }
}

/** Výsledok zadanej šírky `width` v oboch režimoch `box-sizing`. */
export interface SizingResult {
  sizing: "content-box" | "border-box"
  /** Šírka na obrazovke (border-box). */
  total: number
  /** Šírka obsahu. */
  content: number
  /** Režim, ktorý prvok práve má. */
  active: boolean
}

/** Porovnanie: rovnaké `width`, padding a border pri `content-box` a `border-box`. */
export function compareSizing(box: BoxMetrics) {
  const borderBox = box.sizing === "border-box"
  const width = round(borderBox ? box.rect.w : box.content.w)
  const extra = round(
    box.padding.left + box.padding.right + box.border.left + box.border.right
  )
  const rows: SizingResult[] = [
    {
      sizing: "content-box",
      total: round(width + extra),
      content: width,
      active: !borderBox,
    },
    {
      sizing: "border-box",
      total: round(Math.max(width, extra)),
      content: round(Math.max(0, width - extra)),
      active: borderBox,
    },
  ]
  return { width, extra, rows }
}

/** Zvislá medzera medzi dvoma prvkami pod sebou. */
export interface VerticalGap {
  /** Index horného prvku (od 0). */
  from: number
  gap: number
  bottom: number
  top: number
  /** Marginy sa zlúčili: medzera je väčší z nich, nie súčet. */
  collapsed: boolean
}

const near = (a: number, b: number) => Math.abs(a - b) < 0.6

/** Medzery medzi po sebe idúcimi prvkami, ktoré sú pod sebou a majú margin. */
export function verticalGaps(boxes: readonly BoxMetrics[]): VerticalGap[] {
  return boxes.slice(1).flatMap((next, i) => {
    const prev = boxes[i]
    const gap = round(next.rect.y - (prev.rect.y + prev.rect.h))
    const bottom = round(prev.margin.bottom)
    const top = round(next.margin.top)
    if (gap < 0 || bottom + top <= 0) return []
    const collapsed = bottom > 0 && top > 0 && near(gap, Math.max(bottom, top))
    return [{ from: i, gap, bottom, top, collapsed }]
  })
}

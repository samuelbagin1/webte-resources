/** Typy modelu plátna: čo sa dá odvodiť zo zaznamenaných volaní 2D kontextu. */

/** Bod v súradniciach plátna (po transformácii). */
export type Point = readonly [x: number, y: number]

/** Matica transformácie v poradí `setTransform(a, b, c, d, e, f)`. */
export type Matrix = readonly [a: number, b: number, c: number, d: number, e: number, f: number]

/** Rozmery plátna v jeho vlastných pixeloch (atribúty `width` a `height`). */
export interface CanvasSize {
  width: number
  height: number
}

/**
 * Úsek cesty: `line` z `lineTo`, `connect` je úsečka k začiatku oblúka,
 * `arc` samotný oblúk a `close` úsečka z `closePath`.
 */
export interface Segment {
  kind: "line" | "connect" | "arc" | "close"
  /** Body úseku v súradniciach plátna; oblúk je lomená čiara. */
  points: Point[]
  /** Úsek už nakreslil `stroke` alebo vyplnil `fill`. */
  painted: boolean
}

/** Podcesta: začína `moveTo`, prvým oblúkom alebo po `closePath`. */
export interface Subpath {
  start: Point
  segments: Segment[]
}

/** Gradient a jeho zarážky; súradnice sú v sústave kódu. */
export interface Gradient {
  type: "linear" | "radial"
  /** Lineárny: `x0, y0, x1, y1`. Radiálny: `x0, y0, r0, x1, y1, r1`. */
  args: number[]
  stops: { offset: number; color: string }[]
}

/** Štýly, ktoré ukladá `save()`. */
export interface Style {
  /** Farba, alebo `gradient:N` (poradie gradientu). */
  fillStyle: string
  strokeStyle: string
  lineWidth: number
  font: string
  textAlign: string
  textBaseline: string
}

/** Jeden zásah do pixelov. */
export interface Paint {
  kind: "stroke" | "fill" | "fillRect" | "clearRect" | "fillText"
  label: string
}

/** Posledný oblúk, pre uhlomer. */
export interface Arc {
  x: number
  y: number
  radius: number
  start: number
  end: number
  anticlockwise: boolean
  matrix: Matrix
}

/** Posledný text, pre vodiace čiary zarovnania. */
export interface Anchor {
  x: number
  y: number
  align: string
  baseline: string
  matrix: Matrix
}

/** Stav plátna po vykonaní kódu. */
export interface CanvasState {
  size: CanvasSize
  hasContext: boolean
  pen: Point | null
  path: Subpath[]
  painted: Paint[]
  matrix: Matrix
  style: Style
  stack: { style: Style; matrix: Matrix }[]
  gradients: Gradient[]
  arc?: Arc
  anchor?: Anchor
}

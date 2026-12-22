/**
 * Rozmery okolo plátna pre osi a popisky, v jednotkách plátna. S plátnom
 * 300 × 200 dajú plochu 350 × 230, ktorá má pri šírke 385 px celočíselné
 * rozmery, takže sa bitmapa nerozostrí.
 */

import type { CanvasSize } from "@/lib/canvas/types"

/** Okraje okolo plátna pre popisy mriežky, v px. */
export const MARGIN = { left: 30, top: 20, right: 20, bottom: 10 }

/** Farby prekrytia; „papier“ je v oboch témach biely, preto sa nemenia. */
export const INK = {
  grid: "#d5dde0",
  axis: "#374a51",
  path: "#a21caf",
  guide: "#1d4ed8",
}

/** `viewBox` celej plochy vrátane okrajov. */
export function viewBoxOf({ width, height }: CanvasSize) {
  return {
    x: -MARGIN.left,
    y: -MARGIN.top,
    width: width + MARGIN.left + MARGIN.right,
    height: height + MARGIN.top + MARGIN.bottom,
  }
}

/** Poloha bodu plátna v percentách plochy (pre HTML prvky nad SVG). */
export function percentOf(size: CanvasSize, x: number, y: number) {
  const box = viewBoxOf(size)
  return {
    left: `${((x - box.x) / box.width) * 100}%`,
    top: `${((y - box.y) / box.height) * 100}%`,
  }
}

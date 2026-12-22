/** Zápis čísel, bodov a uhlov pre panel zmien a popisky. */

import type { Point } from "./types"

/** Číslo na najviac 2 desatinné miesta so slovenskou desatinnou čiarkou. */
export function formatNumber(value: number): string {
  const rounded = Math.round(value * 100) / 100
  return String(rounded === 0 ? 0 : rounded).replace(".", ",")
}

/** `(125, 100)`; desatinné body oddelí bodkočiarka, aby sa čiarky nemiešali. */
export function formatPoint([x, y]: Point): string {
  const [a, b] = [formatNumber(x), formatNumber(y)]
  return `(${a}${a.includes(",") || b.includes(",") ? ";" : ","} ${b})`
}

/** Uhol v radiánoch ako násobok π (`π/2`, `3π/2`); iné uhly ako `0,35π`. */
export function formatAngle(radians: number): string {
  const part = radians / Math.PI
  if (Math.abs(part) < 1e-9) return "0"
  for (const d of [1, 2, 3, 4, 6, 12]) {
    const n = Math.round(part * d)
    if (n === 0 || Math.abs(part * d - n) > 1e-9) continue
    const sign = n < 0 ? "−" : ""
    const top = Math.abs(n) === 1 ? "π" : `${Math.abs(n)}π`
    return d === 1 ? `${sign}${top}` : `${sign}${top}/${d}`
  }
  return `${formatNumber(part)}π`
}

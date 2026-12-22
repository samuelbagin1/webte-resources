/** Matice a oblúky podľa špecifikácie canvas. */

import type { Matrix, Point } from "./types"

/** Jednotková matica. */
export const IDENTITY: Matrix = [1, 0, 0, 1, 0, 0]

const FULL = Math.PI * 2

/** Zloženie `m` a `n` (najprv sa aplikuje `n`), ako pri ďalšom volaní transformácie. */
export function multiply(m: Matrix, n: Matrix): Matrix {
  return [
    m[0] * n[0] + m[2] * n[1],
    m[1] * n[0] + m[3] * n[1],
    m[0] * n[2] + m[2] * n[3],
    m[1] * n[2] + m[3] * n[3],
    m[0] * n[4] + m[2] * n[5] + m[4],
    m[1] * n[4] + m[3] * n[5] + m[5],
  ]
}

/** Bod zo sústavy kódu v súradniciach plátna. */
export function apply(m: Matrix, x: number, y: number): Point {
  return [m[0] * x + m[2] * y + m[4], m[1] * x + m[3] * y + m[5]]
}

/**
 * Orientovaný uhol, ktorý `arc` prejde: kladný v smere rastúceho uhla (na
 * obrazovke v smere hodinových ručičiek), záporný proti nemu. Rozdiel aspoň 2π
 * v smere kreslenia dá celú kružnicu.
 */
export function arcSweep(start: number, end: number, anticlockwise: boolean): number {
  const delta = anticlockwise ? start - end : end - start
  const length = delta >= FULL ? FULL : ((delta % FULL) + FULL) % FULL
  return anticlockwise ? -length : length
}

/** Body oblúka (vrátane oboch koncov) v sústave kódu. */
export function arcPoints(
  center: Point,
  radius: number,
  start: number,
  sweep: number
): Point[] {
  const count = Math.max(1, Math.ceil(Math.abs(sweep) / (Math.PI / 24)))
  return Array.from({ length: count + 1 }, (_, i) => {
    const angle = start + (sweep * i) / count
    return [center[0] + radius * Math.cos(angle), center[1] + radius * Math.sin(angle)] as const
  })
}

/** Poloha počiatku, natočenie (radiány) a mierka osi x danej matice. */
export function decompose(m: Matrix) {
  return { origin: [m[4], m[5]] as Point, angle: Math.atan2(m[1], m[0]), scale: Math.hypot(m[0], m[1]) }
}

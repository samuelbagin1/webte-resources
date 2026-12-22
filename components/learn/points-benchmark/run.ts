/** Meracia slučka: prekresľuje po snímkach, najviac `RUN_MS`. */

import { RUN_MS } from "@/lib/perf/points"

/** Snímka dlhšia než toto meranie ukončí, aby stránka neostala zaneprázdnená. */
const STALL_MS = 1500

/**
 * Spustí slučku a vráti funkciu na zrušenie. Začiatok je čas prvej snímky,
 * lebo ten môže byť starší než `performance.now()`.
 */
export function runFrames(
  draw: (frame: number) => void,
  onFrame: (now: number) => void,
  onDone: (times: number[]) => void
) {
  const times: number[] = []
  let handle = requestAnimationFrame(function tick(now) {
    const previous = times.at(-1) ?? now
    times.push(now)
    onFrame(now)
    if (now - times[0] >= RUN_MS || now - previous > STALL_MS) return onDone(times)
    draw(times.length)
    handle = requestAnimationFrame(tick)
  })
  return () => cancelAnimationFrame(handle)
}

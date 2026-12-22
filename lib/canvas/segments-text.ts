/** Slovný súpis úsekov cesty. */

import type { Segment } from "./types"

const plural = (n: number, one: string, few: string, many: string) =>
  `${n} ${n === 1 ? one : n >= 2 && n <= 4 ? few : many}`

/** `2 úsečky, 1 oblúk`; prázdna cesta je `prázdna`. */
export function segmentsText(segments: readonly Segment[]): string {
  const arcs = segments.filter((s) => s.kind === "arc").length
  const lines = segments.length - arcs
  const parts = [
    lines ? plural(lines, "úsečka", "úsečky", "úsečiek") : "",
    arcs ? plural(arcs, "oblúk", "oblúky", "oblúkov") : "",
  ].filter(Boolean)
  return parts.join(", ") || "prázdna"
}

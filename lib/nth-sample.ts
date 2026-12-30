/**
 * Ukážkové súrodenecké prvky pre „Vyskúšaj nth-child“: ktoré z nich vyberie
 * `p:nth-child(…)`, `p:nth-of-type(…)` alebo `p:nth-last-child(…)` so zadaným vzorcom.
 * Značky sú zmiešané (`p` a `h4`), aby sa `nth-child` a `nth-of-type` videli rozdielne.
 */

import { matchesIndex, orderOf, type NthFormula } from "@/lib/nth"

/** Pseudotriedy, ktoré ihrisko ponúka. */
export type PlaygroundKind = "nth-child" | "nth-of-type" | "nth-last-child"

/** Značky súrodencov v ukážke (poradie je poradie v dokumente). */
export const SAMPLE_TAGS = ["p", "h4", "p", "p", "h4", "p", "h4", "p"] as const

/** Riadok ukážky: poradia podľa všetkých druhov a či ho vybral selektor `p:…`. */
export interface SampleRow {
  tag: string
  /** Poradie medzi všetkými súrodencami (`nth-child`). */
  child: number
  /** Poradie medzi súrodencami rovnakej značky (`nth-of-type`). */
  ofType: number
  /** Poradie od konca (`nth-last-child`). */
  fromEnd: number
  matched: boolean
  /** Poradie vzorcu vyhovuje, ale prvok nie je `p`. */
  wrongTag: boolean
}

/** Číslo použité pre daný druh pseudotriedy. */
export function orderFor(
  row: Pick<SampleRow, "child" | "ofType" | "fromEnd">,
  kind: PlaygroundKind
): number {
  if (kind === "nth-of-type") return row.ofType
  return kind === "nth-last-child" ? row.fromEnd : row.child
}

/** Vyhodnotí selektor `p:<kind>(<formula>)` nad `SAMPLE_TAGS`. */
export function sampleRows(
  kind: PlaygroundKind,
  formula: NthFormula,
  tags: readonly string[] = SAMPLE_TAGS
): SampleRow[] {
  const seen = new Map<string, number>()
  const total = new Map<string, number>()
  tags.forEach((t) => total.set(t, (total.get(t) ?? 0) + 1))
  return tags.map((tag, i) => {
    const ofType = (seen.get(tag) ?? 0) + 1
    seen.set(tag, ofType)
    const row = {
      tag,
      child: i + 1,
      ofType,
      fromEnd: orderOf(i + 1, tags.length, true),
    }
    const hit = matchesIndex(orderFor(row, kind), formula)
    // Pri `nth-of-type` má `h4` vlastné číslovanie, zhoda poradia by nič neznamenala.
    const wrongTag = hit && tag !== "p" && kind !== "nth-of-type"
    return { ...row, matched: hit && tag === "p", wrongTag }
  })
}
